import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';
import { BoardDetailsComponent } from './board-details.component';
import { SensorTypeLabelPipe } from '../../pipes/sensor-type-label.pipe';

@NgModule({
  imports: [CommonModule, IonicModule, SensorTypeLabelPipe],
  declarations: [BoardDetailsComponent],
  exports: [BoardDetailsComponent],
})
export class BoardDetailsModule {}
