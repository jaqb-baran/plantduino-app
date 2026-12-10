import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Plant } from '../models/plantduino.models';

@Injectable({ providedIn: 'root' })
export class PlantService {
  private readonly http = inject(HttpClient);

  list(): Observable<Plant[]> {
    return this.http.get<Plant[]>(`${environment.apiUrl}/plant`);
  }
}
