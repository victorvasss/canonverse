import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { Franchise } from './models';
import { FranchiseService } from './services/franchise.service';
import { SearchService } from './services/search.service';

// A fake service with fixed data, so the test does not talk to Firebase.
const fakeFranchiseService = {
  franchises: signal<Franchise[]>([]),
  loading: signal(false),
  error: signal<string | null>(null),
};

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        { provide: FranchiseService, useValue: fakeFranchiseService },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the app title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('CanonVerse');
  });

  it('should pass the header search text on to the search service', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      '#global-search-input',
    ) as HTMLInputElement;
    input.value = 'star';
    input.dispatchEvent(new Event('input'));
    expect(TestBed.inject(SearchService).query()).toBe('star');
  });
});
