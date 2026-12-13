import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Board } from '../models/plantduino.models';

@Injectable({ providedIn: 'root' })
export class BoardService {
  private readonly http = inject(HttpClient);

  list(): Observable<Board[]> {
    // The API omits empty sensor lists.
    return this.http
      .get<Board[]>(`${environment.apiUrl}/device`)
      .pipe(map(boards => boards.map(board => ({ ...board, sensors: board.sensors ?? [] }))));
  }
}
