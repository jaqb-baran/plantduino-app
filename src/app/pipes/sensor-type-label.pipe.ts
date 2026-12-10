import { Pipe, PipeTransform } from '@angular/core';

const FRIENDLY_SENSOR_TYPE_LABELS: Record<string, string> = {
  TEMPERATURE: 'Temperature',
  HUMIDITY: 'Humidity',
  SOIL_MOISTURE: 'Soil Moisture',
};

/** Turns an enum-like sensor type (e.g. SOIL_MOISTURE) into a human-friendly label (Soil Moisture). */
@Pipe({ name: 'sensorTypeLabel', standalone: true })
export class SensorTypeLabelPipe implements PipeTransform {
  transform(sensorType: string): string {
    const known = FRIENDLY_SENSOR_TYPE_LABELS[sensorType];
    if (known) {
      return known;
    }
    return sensorType
      .toLowerCase()
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}
