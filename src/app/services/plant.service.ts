import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Plant } from '../models/plantduino.models';

@Injectable({ providedIn: 'root' })
export class PlantService {
  private readonly http = inject(HttpClient);

  list(): Observable<Plant[]> {
    return this.http
      .get<Plant[]>(`${environment.apiUrl}/plant`)
      .pipe(map(plants => plants.map(plant => ({ ...plant, sensors: plant.sensors ?? [] }))));
  }

  /** Creates a plant and then maps the given sensors to it. */
  create(name: string, sensorIds: number[]): Observable<Plant> {
    return this.http.post<Plant>(`${environment.apiUrl}/plant`, { plantName: name }).pipe(
      map(plant => ({ ...plant, sensors: plant.sensors ?? [] })),
      switchMap(plant =>
        sensorIds.length
          ? forkJoin(sensorIds.map(sensorId => this.mapSensor(plant.id, sensorId))).pipe(map(() => plant))
          : of(plant),
      ),
    );
  }

  delete(plantId: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/plant/${plantId}`);
  }

  mapSensor(plantId: number, sensorId: number): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/plant/${plantId}/map-sensor/${sensorId}`, null);
  }
}
