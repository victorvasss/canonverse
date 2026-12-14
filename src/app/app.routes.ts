import { Routes } from '@angular/router';
import { FranchiseOverview } from './franchise-overview/franchise-overview';
import { TrackerPage } from './tracker-page/tracker-page';

export const routes: Routes = [
  { path: '', component: FranchiseOverview },
  { path: 'franchise/:id', component: TrackerPage },
  { path: '**', redirectTo: '' },
];
