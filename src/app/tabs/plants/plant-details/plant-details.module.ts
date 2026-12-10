import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';
import { PlantDetailsComponent } from './plant-details.component';
import { SensorTypeLabelPipe } from '../../../pipes/sensor-type-label.pipe';

@NgModule({
  imports: [CommonModule, IonicModule, SensorTypeLabelPipe],
  declarations: [PlantDetailsComponent],
  exports: [PlantDetailsComponent],
})
export class PlantDetailsModule {}
