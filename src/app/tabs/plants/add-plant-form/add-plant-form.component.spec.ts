import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterModule } from '@angular/router';
import { PlantsPageModule } from '../plants.module';
import { AddPlantFormComponent } from './add-plant-form.component';

const boards = [
  { id: 1, deviceKey: 'board-a', sensors: [
    { id: 10, sensorKey: 'soil', sensorType: 'SOIL_MOISTURE', latestReading: null },
    { id: 11, sensorKey: 'air', sensorType: 'TEMPERATURE', latestReading: null },
  ] },
  { id: 2, deviceKey: 'board-b', sensors: [] },
];

describe('AddPlantFormComponent', () => {
  let fixture: ComponentFixture<AddPlantFormComponent>;
  let component: AddPlantFormComponent;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlantsPageModule, RouterModule.forRoot([])],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(AddPlantFormComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/device').flush(boards);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('requires a name and shows an error message', () => {
    // when
    component.submit();
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('Plant name is required.');
    http.expectNone('/api/plant');

    // when
    component.form.controls.name.setValue('   ');

    // then
    expect(component.form.controls.name.invalid).toBe(true);
  });

  it('shows the sensor select only after a board is picked', () => {
    // when
    component.addSlot();
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.querySelectorAll('ion-select').length).toBe(1);

    // when
    component.selectBoard(component.slots[0], 1);
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.querySelectorAll('ion-select').length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('ion-select-option').length).toBe(boards.length + boards[0].sensors.length);
  });

  it('requires a sensor in every slot and allows removing slots', () => {
    // given
    component.form.controls.name.setValue('Fern');
    component.addSlot();
    component.selectBoard(component.slots[0], 1);

    // when
    component.submit();
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('Select a sensor.');
    http.expectNone('/api/plant');

    // when
    component.removeSlot(0);

    // then
    expect(component.form.valid).toBe(true);
    expect(component.slots.length).toBe(0);
  });

  it('offers only sensors of the picked board that are not used in other slots', () => {
    // given
    component.addSlot();
    component.addSlot();
    const [firstSlot, secondSlot] = component.slots;
    component.selectBoard(firstSlot, 1);
    component.selectBoard(secondSlot, 1);
    firstSlot.sensorControl.setValue(10);

    // then
    expect(component.sensorsFor(secondSlot).map(sensor => sensor.id)).toEqual([11]);

    // when
    component.selectBoard(firstSlot, 2);

    // then
    expect(firstSlot.sensorControl.value).toBeNull();
    expect(component.sensorsFor(firstSlot)).toEqual([]);
  });

  it('creates the plant and maps the selected sensors', () => {
    // given
    let createdId: number | undefined;
    component.created.subscribe(plant => (createdId = plant.id));
    component.form.controls.name.setValue(' Fern ');
    component.addSlot();
    component.selectBoard(component.slots[0], 1);
    component.slots[0].sensorControl.setValue(10);

    // when
    component.submit();

    // then
    const create = http.expectOne('/api/plant');
    expect(create.request.body).toEqual({ plantName: 'Fern' });
    create.flush({ id: 5, name: 'Fern', sensors: [] });
    http.expectOne('/api/plant/5/map-sensor/10').flush(null);
    expect(createdId).toBe(5);
  });

  it('shows an error when saving fails', () => {
    // given
    component.form.controls.name.setValue('Fern');

    // when
    component.submit();
    http.expectOne('/api/plant').flush('error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('Could not save the plant');
  });
});
