import { Component, Input } from '@angular/core';
import { Sensor } from '../../../models/plantduino.models';

@Component({
  selector: 'app-plant-details',
  templateUrl: './plant-details.component.html',
  standalone: false,
})
export class PlantDetailsComponent {
  @Input({ required: true }) sensors!: Sensor[];
}
