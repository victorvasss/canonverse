import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FranchiseCard } from '../franchise-card/franchise-card';
import { FranchiseService } from '../services/franchise.service';
import { SearchService } from '../services/search.service';

@Component({
  selector: 'app-franchise-overview',
  imports: [FranchiseCard, RouterLink],
  templateUrl: './franchise-overview.html',
  styleUrl: './franchise-overview.css',
})
export class FranchiseOverview {
  protected readonly franchiseService = inject(FranchiseService);
  private readonly searchService = inject(SearchService);

  /** Franchises whose title contains the text of the header search box. */
  protected readonly filtered = computed(() => {
    const query = this.searchService.query().trim().toLowerCase();
    return this.franchiseService
      .franchises()
      .filter((franchise) => franchise.title.toLowerCase().includes(query));
  });
}
