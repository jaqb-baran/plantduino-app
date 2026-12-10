import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlantDetailsComponent } from './plant-details.component';
import { PlantDetailsModule } from './plant-details.module';

describe('PlantDetailsComponent', () => {
  let fixture: ComponentFixture<PlantDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PlantDetailsModule] }).compileComponents();
    fixture = TestBed.createComponent(PlantDetailsComponent);
  });

  it('shows sensor details and handles missing readings', () => {
    // given
    fixture.componentInstance.sensors = [
      { id: 1, sensorKey: 'soil', sensorType: 'MOISTURE', latestReading: { value: 42, recordedAt: '2026-01-01T00:00:00Z' } },
      { id: 2, sensorKey: 'air', sensorType: 'TEMPERATURE', latestReading: null },
    ];

    // when
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('MOISTURE');
    expect(fixture.nativeElement.textContent).toContain('soil');
    expect(fixture.nativeElement.textContent).toContain('42');
    expect(fixture.nativeElement.textContent).toContain('No readings yet');
  });

  it('shows when there are no sensors', () => {
    // given
    fixture.componentInstance.sensors = [];

    // when
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('No sensors assigned');
  });
});
