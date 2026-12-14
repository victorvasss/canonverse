import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { SearchService } from './services/search.service';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  protected readonly searchService = inject(SearchService);

  /** Typing in the header search goes back to the franchise overview, where the results show. */
  protected onSearch(event: Event): void {
    this.searchService.query.set((event.target as HTMLInputElement).value);
    if (this.router.url !== '/') {
      void this.router.navigateByUrl('/');
    }
  }
}
