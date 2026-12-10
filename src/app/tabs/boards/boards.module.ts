import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BoardsPage } from './boards.page';
import { BoardDetailsModule } from '../board-details/board-details.module';
import { SensorTypeLabelPipe } from '../../pipes/sensor-type-label.pipe';

import { BoardsPageRoutingModule } from './boards-routing.module';

@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    BoardDetailsModule,
    BoardsPageRoutingModule,
    SensorTypeLabelPipe
  ],
  declarations: [BoardsPage]
})
export class BoardsPageModule {}
