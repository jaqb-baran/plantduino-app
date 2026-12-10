import { Component, Input } from '@angular/core';
import { Sensor } from '../../models/plantduino.models';

@Component({
  selector: 'app-board-details',
  templateUrl: './board-details.component.html',
  standalone: false,
})
export class BoardDetailsComponent {
  @Input({ required: true }) sensors!: Sensor[];
}
