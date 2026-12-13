import {
  AfterViewInit, ChangeDetectorRef, Component, ElementRef, inject, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild,
} from '@angular/core';
import {
  CategoryScale, Chart, Filler, LinearScale, LineController, LineElement, PointElement, Tooltip,
} from 'chart.js';
import { Subscription } from 'rxjs';
import { Plant, PlantChart } from '../../../models/plantduino.models';
import { PlantService } from '../../../services/plant.service';
import { SensorTypeLabelPipe } from '../../../pipes/sensor-type-label.pipe';

Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Filler, Tooltip);

export interface TimeWindow {
  label: string;
  durationMillis: number;
}

const HOUR_MILLIS = 60 * 60 * 1000;
const MAX_READINGS = 200;
const MAX_AXIS_LABELS = 12;

export const TIME_WINDOWS: TimeWindow[] = [
  { label: 'Last hour', durationMillis: HOUR_MILLIS },
  { label: 'Last 6 hours', durationMillis: 6 * HOUR_MILLIS },
  { label: 'Last 24 hours', durationMillis: 24 * HOUR_MILLIS },
  { label: 'Last 7 days', durationMillis: 7 * 24 * HOUR_MILLIS },
  { label: 'Last 30 days', durationMillis: 30 * 24 * HOUR_MILLIS },
];

@Component({
  selector: 'app-plant-telemetry',
  templateUrl: 'plant-telemetry.component.html',
  styleUrls: ['plant-telemetry.component.scss'],
  standalone: false,
})
export class PlantTelemetryComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) plant!: Plant;
  @ViewChild('chartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  readonly timeWindows = TIME_WINDOWS;
  sensorTypes: string[] = [];
  selectedSensorType: string | null = null;
  selectedWindow: TimeWindow = TIME_WINDOWS[2];
  loading = false;
  error = false;
  empty = false;

  private chart?: Chart;
  private request?: Subscription;
  private readonly plantService = inject(PlantService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly sensorTypeLabel = new SensorTypeLabelPipe();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['plant']) {
      this.sensorTypes = [...new Set(this.plant.sensors.map(sensor => sensor.sensorType))];
      this.selectedSensorType = this.sensorTypes[0] ?? null;
    }
  }

  ngAfterViewInit(): void {
    this.load();
  }

  onSensorTypeChange(sensorType: string): void {
    this.selectedSensorType = sensorType;
    this.load();
  }

  onWindowChange(durationMillis: number): void {
    this.selectedWindow = this.timeWindows.find(window => window.durationMillis === durationMillis) ?? this.selectedWindow;
    this.load();
  }

  load(): void {
    this.request?.unsubscribe();
    if (!this.selectedSensorType) {
      return;
    }
    const stopMillis = Date.now();
    const startMillis = stopMillis - this.selectedWindow.durationMillis;
    this.loading = true;
    this.error = false;
    this.changeDetector.detectChanges();
    this.request = this.plantService
      .chart(this.plant.id, this.selectedSensorType, startMillis, stopMillis, MAX_READINGS)
      .subscribe({
        next: chart => {
          this.loading = false;
          this.empty = chart.points.every(point => point.value === null);
          this.changeDetector.detectChanges();
          this.render(chart);
        },
        error: () => {
          this.loading = false;
          this.error = true;
          this.changeDetector.detectChanges();
        },
      });
  }

  private render(chart: PlantChart): void {
    const canvas = this.chartCanvas?.nativeElement;
    if (!canvas) {
      return;
    }
    this.chart?.destroy();
    const spansDays = this.selectedWindow.durationMillis > 24 * HOUR_MILLIS;
    const tickLabels = this.tickLabels(chart, spansDays);
    const labels = chart.points.map(point => new Date(point.recordedAt).toLocaleString([], {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    }));
    const primaryColor = getComputedStyle(canvas).getPropertyValue('--ion-color-primary').trim() || '#3880ff';
    this.chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: this.sensorTypeLabel.transform(chart.sensorType),
          data: chart.points.map(point => point.value),
          borderColor: primaryColor,
          backgroundColor: `${primaryColor}22`,
          fill: true,
          tension: 0.25,
          pointRadius: 2,
          spanGaps: true,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { color: context => tickLabels.has(context.index) ? 'rgba(0, 0, 0, 0.1)' : 'transparent' },
            ticks: {
              autoSkip: false,
              maxRotation: 0,
              callback: (_value, index) => tickLabels.get(index) ?? '',
            },
          },
        },
      },
    });
  }

  // Labels only the first reading of each new hour (or day for long windows), thinned to fit the axis.
  private tickLabels(chart: PlantChart, spansDays: boolean): Map<number, string> {
    const boundaries: { index: number; label: string }[] = [];
    let previousKey = '';
    chart.points.forEach((point, index) => {
      const date = new Date(point.recordedAt);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const hour = String(date.getHours()).padStart(2, '0');
      const key = spansDays ? `${month}.${day}` : `${month}.${day} ${hour}`;
      if (key !== previousKey) {
        boundaries.push({ index, label: spansDays ? `${day}.${month}` : `${hour}:00` });
        previousKey = key;
      }
    });
    const step = Math.ceil(boundaries.length / MAX_AXIS_LABELS);
    return new Map(boundaries.filter((_, position) => position % step === 0).map(({ index, label }) => [index, label]));
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
    this.chart?.destroy();
  }
}
