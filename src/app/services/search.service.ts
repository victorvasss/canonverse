import { Injectable, signal } from '@angular/core';

/** Holds the text of the search box in the header, so the franchise overview can filter by it. */
@Injectable({ providedIn: 'root' })
export class SearchService {
  readonly query = signal('');
}
