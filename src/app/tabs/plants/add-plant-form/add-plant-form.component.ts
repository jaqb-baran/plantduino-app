import { ChangeDetectorRef, Component, EventEmitter, inject, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Board, Plant, Sensor } from '../../../models/plantduino.models';
import { BoardService } from '../../../services/board.service';
import { PlantService } from '../../../services/plant.service';

export const PLANT_NAME_MAX_LENGTH = 255;

/** One row of the sensor list. The board only narrows the choice, so just the sensor is a form control. */
export interface SensorSlot {
  board: Board | null;
  sensorControl: FormControl<number | null>;
}

@Component({
  selector: 'app-add-plant-form',
  templateUrl: 'add-plant-form.component.html',
  styleUrls: ['add-plant-form.component.scss'],
  standalone: false,
})
export class AddPlantFormComponent implements OnInit, OnDestroy {
  @Output() created = new EventEmitter<Plant>();

  readonly nameMaxLength = PLANT_NAME_MAX_LENGTH;
  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(PLANT_NAME_MAX_LENGTH), notBlank],
    }),
    sensorIds: new FormArray<FormControl<number | null>>([]),
  });

  boards: Board[] = [];
  slots: SensorSlot[] = [];
  boardsLoading = false;
  boardsError = false;
  saving = false;
  saveError = false;

  private readonly boardService = inject(BoardService);
  private readonly plantService = inject(PlantService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly subscriptions = new Subscription();

  ngOnInit(): void {
    this.loadBoards();
  }

  loadBoards(): void {
    this.boardsLoading = true;
    this.boardsError = false;
    this.subscriptions.add(
      this.boardService.list().subscribe({
        next: boards => {
          this.boards = boards;
          this.boardsLoading = false;
          this.changeDetector.detectChanges();
        },
        error: () => {
          this.boardsError = true;
          this.boardsLoading = false;
          this.changeDetector.detectChanges();
        },
      }),
    );
  }

  addSlot(): void {
    const sensorControl = new FormControl<number | null>(null, Validators.required);
    this.slots.push({ board: null, sensorControl });
    this.form.controls.sensorIds.push(sensorControl);
    this.changeDetector.markForCheck();
  }

  removeSlot(slotIndex: number): void {
    this.slots.splice(slotIndex, 1);
    this.form.controls.sensorIds.removeAt(slotIndex);
    this.changeDetector.markForCheck();
  }

  selectBoard(slot: SensorSlot, boardId: number | null): void {
    const board = this.boards.find(candidate => candidate.id === boardId) ?? null;
    if (board !== slot.board) {
      slot.board = board;
      slot.sensorControl.reset(null);
      this.changeDetector.markForCheck();
    }
  }

  /** Sensors of the slot's board that are not already picked in another slot. */
  sensorsFor(slot: SensorSlot): Sensor[] {
    if (!slot.board) {
      return [];
    }
    const pickedElsewhere = new Set(
      this.slots.filter(other => other !== slot).map(other => other.sensorControl.value),
    );
    return slot.board.sensors.filter(sensor => !pickedElsewhere.has(sensor.id));
  }

  showError(control: AbstractControl, errorKey: string): boolean {
    return control.hasError(errorKey) && (control.touched || control.dirty);
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving) {
      return;
    }
    this.saving = true;
    this.saveError = false;
    const sensorIds = this.form.controls.sensorIds.value as number[];
    this.subscriptions.add(
      this.plantService.create(this.form.controls.name.value.trim(), sensorIds).subscribe({
        next: plant => {
          this.saving = false;
          this.changeDetector.detectChanges();
          this.created.emit(plant);
        },
        error: () => {
          this.saving = false;
          this.saveError = true;
          this.changeDetector.detectChanges();
        },
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}

function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.length > 0 && control.value.trim().length === 0 ? { required: true } : null;
}
