import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';
import { PlantDetailsComponent } from './plant-details.component';

@NgModule({
  imports: [CommonModule, IonicModule],
  declarations: [PlantDetailsComponent],
  exports: [PlantDetailsComponent],
})
export class PlantDetailsModule {}
