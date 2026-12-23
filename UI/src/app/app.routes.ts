import { Routes } from '@angular/router';
import { Game } from './game';
import { Host } from './host';

export const routes: Routes = [
  { path: '', component: Game, title: 'Bingo Club' },
  { path: 'host', component: Host, title: 'Host mode · Bingo Club' },
  { path: '**', redirectTo: '' },
];
