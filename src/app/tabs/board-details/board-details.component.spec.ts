import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BoardDetailsComponent } from './board-details.component';
import { BoardDetailsModule } from './board-details.module';

describe('BoardDetailsComponent', () => {
  let fixture: ComponentFixture<BoardDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BoardDetailsModule] }).compileComponents();
    fixture = TestBed.createComponent(BoardDetailsComponent);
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
