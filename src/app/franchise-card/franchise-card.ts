import { Component, input } from '@angular/core';
import { Franchise } from '../models';

@Component({
  selector: 'app-franchise-card',
  imports: [],
  templateUrl: './franchise-card.html',
  styleUrl: './franchise-card.css',
})
export class FranchiseCard {
  franchise = input.required<Franchise>();
}
