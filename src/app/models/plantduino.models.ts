export interface LatestReading {
  value: number;
  recordedAt: string;
}

export interface Sensor {
  id: number;
  sensorKey: string;
  sensorType: string;
  latestReading: LatestReading | null;
}

export interface Plant {
  id: number;
  name: string;
  sensors: Sensor[];
}

export interface Board {
  id: number;
  deviceKey: string;
  sensors: Sensor[];
}

export interface ChartPoint {
  recordedAt: string;
  value: number | null;
}

export interface PlantChart {
  plantId: number;
  sensorType: string;
  start: string;
  stop: string;
  periodMillis: number;
  points: ChartPoint[];
}
