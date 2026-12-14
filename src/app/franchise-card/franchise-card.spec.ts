import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FranchiseCard } from './franchise-card';

describe('FranchiseCard', () => {
  let fixture: ComponentFixture<FranchiseCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FranchiseCard] }).compileComponents();
    fixture = TestBed.createComponent(FranchiseCard);
  });

  it('shows the poster when the franchise has one', () => {
    fixture.componentRef.setInput('franchise', {
      id: 'star-wars',
      title: 'Star Wars',
      posterURL: 'https://example.com/poster.jpg',
      categories: {},
    });
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.card-image')).toBeTruthy();
    expect(element.querySelector('.franchise-card')?.getAttribute('aria-label')).toBe('Star Wars');
  });

  it('shows the title when there is no poster', () => {
    fixture.componentRef.setInput('franchise', { id: 'cosmere', title: 'Cosmere', categories: {} });
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.card-image')).toBeNull();
    expect(element.querySelector('.card-fallback')?.textContent).toContain('Cosmere');
  });
});
