import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'plants',
        loadChildren: () => import('./plants/plants.module').then(m => m.PlantsPageModule)
      },
      {
        path: 'boards',
        loadChildren: () => import('./boards/boards.module').then(m => m.BoardsPageModule)
      },
      {
        path: '',
        redirectTo: '/tabs/plants',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '',
    redirectTo: '/tabs/plants',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class TabsPageRoutingModule {}
