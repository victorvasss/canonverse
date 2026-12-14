import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MediaItem } from '../models';
import { MediaItemView } from './media-item';

const item: MediaItem = {
  id: 'a-new-hope',
  title: 'A New Hope',
  type: 'movie',
  year: 1977,
  era: 'Original Trilogy',
  release_date: '1977-05-25',
  chronology_order: 4,
  inUniverseDate: '0 BBY',
};

describe('MediaItemView', () => {
  let fixture: ComponentFixture<MediaItemView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MediaItemView] }).compileComponents();
    fixture = TestBed.createComponent(MediaItemView);
    fixture.componentRef.setInput('item', item);
  });

  it('shows a list row with the in-universe date, title and year', () => {
    fixture.componentRef.setInput('mode', 'list');
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('0 BBY');
    expect(text).toContain('A New Hope');
    expect(text).toContain('1977');
  });

  it('shows a poster card in card mode', () => {
    fixture.componentRef.setInput('mode', 'card');
    fixture.componentRef.setInput('item', { ...item, posterPath: 'https://example.com/p.jpg' });
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.media-card img')).toBeTruthy();
    expect(element.querySelector('.timeline-item')).toBeNull();
  });
});
