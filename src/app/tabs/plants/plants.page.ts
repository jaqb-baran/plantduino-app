import { ChangeDetectorRef, Component, inject, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { Plant } from '../../models/plantduino.models';
import { PlantService } from '../../services/plant.service';

@Component({
  selector: 'app-plants',
  templateUrl: 'plants.page.html',
  styleUrls: ['plants.page.scss'],
  standalone: false,
})
export class PlantsPage implements OnDestroy {
  plants: Plant[] = [];
  selectedPlant: Plant | null = null;
  addPlantOpen = false;
  loading = false;
  error = false;
  private request?: Subscription;
  private readonly plantService = inject(PlantService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  ionViewWillEnter(): void {
    this.loadPlants();
  }

  loadPlants(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = false;
    this.changeDetector.markForCheck();
    this.request = this.plantService.list().subscribe({
      next: plants => {
        this.plants = plants;
        this.loading = false;
        this.changeDetector.detectChanges();
      },
      error: () => {
        this.error = true;
        this.loading = false;
        this.changeDetector.detectChanges();
      },
    });
  }

  onPlantCreated(): void {
    this.addPlantOpen = false;
    this.loadPlants();
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }
}
