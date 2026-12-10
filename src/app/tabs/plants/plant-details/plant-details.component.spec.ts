import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlantDetailsComponent } from './plant-details.component';
import { PlantDetailsModule } from './plant-details.module';

describe('PlantDetailsComponent', () => {
  let fixture: ComponentFixture<PlantDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PlantDetailsModule] }).compileComponents();
    fixture = TestBed.createComponent(PlantDetailsComponent);
  });

  it('shows the plant name, id and its sensors', () => {
    // given
    fixture.componentInstance.plant = {
      id: 1,
      name: 'Fern',
      sensors: [
        { id: 1, sensorKey: 'soil', sensorType: 'MOISTURE', latestReading: { value: 42, recordedAt: '2026-01-01T00:00:00Z' } },
        { id: 2, sensorKey: 'air', sensorType: 'TEMPERATURE', latestReading: null },
      ],
    };

    // when
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('Fern');
    expect(fixture.nativeElement.textContent).toContain('Plant ID: 1');
    expect(fixture.nativeElement.textContent).toContain('MOISTURE');
    expect(fixture.nativeElement.textContent).toContain('42');
    expect(fixture.nativeElement.textContent).toContain('No readings yet');
  });

  it('shows when there are no sensors assigned', () => {
    // given
    fixture.componentInstance.plant = { id: 2, name: 'Cactus', sensors: [] };

    // when
    fixture.detectChanges();

    // then
    expect(fixture.nativeElement.textContent).toContain('No sensors assigned');
  });

  it('emits closed when the close button is clicked', () => {
    // given
    fixture.componentInstance.plant = { id: 3, name: 'Basil', sensors: [] };
    let closed = false;
    fixture.componentInstance.closed.subscribe(() => (closed = true));
    fixture.detectChanges();

    // when
    const button: HTMLElement = fixture.nativeElement.querySelector('ion-button');
    button.click();

    // then
    expect(closed).toBe(true);
  });
});
