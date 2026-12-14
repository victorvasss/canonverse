import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Franchise } from '../models';
import { FranchiseService } from '../services/franchise.service';
import { TrackerPage } from './tracker-page';

const starWars: Franchise = {
  id: 'star-wars',
  title: 'Star Wars',
  categories: {
    'Original Trilogy': {
      order: 2,
      media: [
        { id: 'anh', title: 'A New Hope', type: 'movie', year: 1977, era: 'Original Trilogy', release_date: '1977-05-25', chronology_order: 4 },
        { id: 'esb', title: 'The Empire Strikes Back', type: 'movie', year: 1980, era: 'Original Trilogy', release_date: '1980-05-21', chronology_order: 5 },
      ],
    },
    'Prequel Trilogy': {
      order: 1,
      media: [
        { id: 'tpm', title: 'The Phantom Menace', type: 'movie', year: 1999, era: 'Prequel Trilogy', release_date: '1999-05-19', chronology_order: 1 },
        { id: 'clone-wars', title: 'The Clone Wars', type: 'tv', year: 2008, era: 'Prequel Trilogy', release_date: '2008-10-03', chronology_order: 2 },
      ],
    },
  },
};

const fakeFranchiseService = {
  franchises: signal<Franchise[]>([starWars]),
  loading: signal(false),
  error: signal<string | null>(null),
};

describe('TrackerPage', () => {
  let fixture: ComponentFixture<TrackerPage>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackerPage],
      providers: [
        provideRouter([]),
        { provide: FranchiseService, useValue: fakeFranchiseService },
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id: 'star-wars' })) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TrackerPage);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  });

  function choose(selectIndex: number, value: string): void {
    const select = element.querySelectorAll('select')[selectIndex] as HTMLSelectElement;
    select.value = value;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  it('shows the franchise title', () => {
    expect(element.querySelector('h1')?.textContent).toContain('Star Wars');
  });

  it('starts with one flat list in release order', () => {
    expect(element.querySelector('.timeline-section h2')?.textContent).toContain('Release Order');
    const titles = [...element.querySelectorAll('.media-title-clickable')].map((e) => e.textContent);
    expect(titles).toEqual([
      'A New Hope',
      'The Empire Strikes Back',
      'The Phantom Menace',
      'The Clone Wars',
    ]);
  });

  it('groups by era, in era order, when sorted by in-universe order', () => {
    choose(1, 'chronology');
    const headings = [...element.querySelectorAll('.timeline-section h2')].map((e) => e.textContent);
    expect(headings).toEqual(['Prequel Trilogy', 'Original Trilogy']);
  });

  it('filters by media type', () => {
    choose(0, 'tv');
    const titles = [...element.querySelectorAll('.media-title-clickable')].map((e) => e.textContent);
    expect(titles).toEqual(['The Clone Wars']);
  });

  it('switches to a grid of cards in card view', () => {
    (element.querySelectorAll('.view-btn')[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(element.querySelectorAll('.media-card').length).toBe(4);
    expect(element.querySelector('.timeline-section')).toBeNull();
  });
});
