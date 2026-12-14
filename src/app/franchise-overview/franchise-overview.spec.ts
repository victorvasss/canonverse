import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Franchise } from '../models';
import { FranchiseService } from '../services/franchise.service';
import { SearchService } from '../services/search.service';
import { FranchiseOverview } from './franchise-overview';

const fakeFranchiseService = {
  franchises: signal<Franchise[]>([
    { id: 'star-wars', title: 'Star Wars', categories: {} },
    { id: 'cosmere', title: 'Cosmere', categories: {} },
  ]),
  loading: signal(false),
  error: signal<string | null>(null),
};

describe('FranchiseOverview', () => {
  let fixture: ComponentFixture<FranchiseOverview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FranchiseOverview],
      providers: [
        provideRouter([]),
        { provide: FranchiseService, useValue: fakeFranchiseService },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(FranchiseOverview);
  });

  it('shows one card per franchise', async () => {
    fixture.detectChanges();
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-franchise-card');
    expect(cards.length).toBe(2);
  });

  it('only shows franchises that match the search text', async () => {
    TestBed.inject(SearchService).query.set('star');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('app-franchise-card').length).toBe(1);
    expect(element.textContent).toContain('Star Wars');
  });

  it('says so when nothing matches', async () => {
    TestBed.inject(SearchService).query.set('zzz');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'No franchise matches your search.',
    );
  });
});
