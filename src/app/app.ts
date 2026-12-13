import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FranchiseService } from './services/franchise.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly franchiseService = inject(FranchiseService);
}
