import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Franchise } from './models';
import { FranchiseService } from './services/franchise.service';

// A fake service with fixed data, so the test does not talk to Firebase.
const fakeFranchiseService = {
  franchises: signal<Franchise[]>([
    { id: 'star-wars', title: 'Star Wars', categories: {} },
    { id: 'cosmere', title: 'Cosmere', categories: {} },
  ]),
  loading: signal(false),
  error: signal<string | null>(null),
};

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: FranchiseService, useValue: fakeFranchiseService }],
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

  it('should list the franchises from the service', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const items = (fixture.nativeElement as HTMLElement).querySelectorAll('.franchise-list li');
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('Star Wars');
  });
});
