import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Plant } from '../../../models/plantduino.models';

@Component({
  selector: 'app-plant-details',
  templateUrl: './plant-details.component.html',
  standalone: false,
})
export class PlantDetailsComponent {
  @Input({ required: true }) plant!: Plant;
  @Output() closed = new EventEmitter<void>();
}
