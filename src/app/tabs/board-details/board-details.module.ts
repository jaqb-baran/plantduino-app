import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';
import { BoardDetailsComponent } from './board-details.component';

@NgModule({
  imports: [CommonModule, IonicModule],
  declarations: [BoardDetailsComponent],
  exports: [BoardDetailsComponent],
})
export class BoardDetailsModule {}
