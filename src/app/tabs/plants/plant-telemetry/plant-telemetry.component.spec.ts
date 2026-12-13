import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterModule } from '@angular/router';
import { Plant } from '../../../models/plantduino.models';
import { PlantsPageModule } from '../plants.module';
import { PlantTelemetryComponent, TIME_WINDOWS } from './plant-telemetry.component';

const plant: Plant = {
  id: 7,
  name: 'Monstera',
  sensors: [
    { id: 1, sensorKey: 'air', sensorType: 'TEMPERATURE', latestReading: null },
    { id: 2, sensorKey: 'soil', sensorType: 'SOIL_MOISTURE', latestReading: null },
    { id: 3, sensorKey: 'air-2', sensorType: 'TEMPERATURE', latestReading: null },
  ],
} as Plant;

const chartResponse = (value: number | null) => ({
  plantId: 7,
  sensorType: 'TEMPERATURE',
  start: 0,
  stop: 1,
  periodMillis: 1,
  points: [{ recordedAt: 1000, value }],
});

describe('PlantTelemetryComponent', () => {
  let fixture: ComponentFixture<PlantTelemetryComponent>;
  let component: PlantTelemetryComponent;
  let http: HttpTestingController;

  const createComponent = (testPlant: Plant) => {
    fixture = TestBed.createComponent(PlantTelemetryComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('plant', testPlant);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlantsPageModule, RouterModule.forRoot([])],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('defaults to the first available sensor type and the 24 hour window', () => {
    // when
    createComponent(plant);

    // then
    const request = http.expectOne(req => req.url === '/api/plant/7/chart');
    expect(component.sensorTypes).toEqual(['TEMPERATURE', 'SOIL_MOISTURE']);
    expect(request.request.params.get('sensorType')).toBe('TEMPERATURE');
    expect(Number(request.request.params.get('stop')) - Number(request.request.params.get('start')))
      .toBe(TIME_WINDOWS[2].durationMillis);
    request.flush(chartResponse(21));
    expect(component.empty).toBe(false);
  });

  it('reloads when the reading type or time window changes', () => {
    // given
    createComponent(plant);
    http.expectOne(req => req.url === '/api/plant/7/chart').flush(chartResponse(21));

    // when
    component.onWindowChange(TIME_WINDOWS[3].durationMillis);

    // then
    const request = http.expectOne(req => req.url === '/api/plant/7/chart');
    expect(Number(request.request.params.get('stop')) - Number(request.request.params.get('start')))
      .toBe(TIME_WINDOWS[3].durationMillis);
    request.flush(chartResponse(20));
  });

  it('flags empty data and request failures', () => {
    // given
    createComponent(plant);
    http.expectOne(req => req.url === '/api/plant/7/chart').flush(chartResponse(null));
    expect(component.empty).toBe(true);

    // when
    component.onSensorTypeChange('SOIL_MOISTURE');
    const request = http.expectOne(req => req.url === '/api/plant/7/chart');
    expect(request.request.params.get('sensorType')).toBe('SOIL_MOISTURE');
    request.flush('boom', { status: 500, statusText: 'Server Error' });

    // then
    expect(component.error).toBe(true);
  });

  it('does not request data for a plant without sensors', () => {
    // when
    createComponent({ ...plant, sensors: [] });

    // then
    expect(component.selectedSensorType).toBeNull();
    http.expectNone(req => req.url === '/api/plant/7/chart');
  });
});
