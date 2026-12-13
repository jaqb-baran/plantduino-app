import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { PlantsPage } from './plants.page';
import { AddPlantFormComponent } from './add-plant-form/add-plant-form.component';
import { PlantTelemetryComponent } from './plant-telemetry/plant-telemetry.component';
import { PlantDetailsModule } from './plant-details/plant-details.module';
import { SensorTypeLabelPipe } from '../../pipes/sensor-type-label.pipe';

import { PlantsPageRoutingModule } from './plants-routing.module';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    ReactiveFormsModule,
    PlantDetailsModule,
    PlantsPageRoutingModule,
    SensorTypeLabelPipe
  ],
  declarations: [PlantsPage, AddPlantFormComponent, PlantTelemetryComponent]
})
export class PlantsPageModule {}
