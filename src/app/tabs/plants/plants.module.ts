import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlantsPage } from './plants.page';
import { PlantDetailsModule } from './plant-details/plant-details.module';

import { PlantsPageRoutingModule } from './plants-routing.module';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    PlantDetailsModule,
    PlantsPageRoutingModule
  ],
  declarations: [PlantsPage]
})
export class PlantsPageModule {}
