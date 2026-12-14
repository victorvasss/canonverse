import { Component, computed, input } from '@angular/core';
import { MediaItem, MediaType } from '../models';

const TYPE_ICON: Record<MediaType, string> = {
  movie: 'fa-clapperboard movie-icon',
  tv: 'fa-tv tv-icon',
  game: 'fa-gamepad game-icon',
  book: 'fa-book book-icon',
};

const TYPE_LABEL: Record<MediaType, string> = {
  movie: 'Movie',
  tv: 'TV show',
  game: 'Game',
  book: 'Book',
};

/** One film, show, game or book, shown either as a list row or as a poster card. */
@Component({
  selector: 'app-media-item',
  imports: [],
  templateUrl: './media-item.html',
  styleUrl: './media-item.css',
})
export class MediaItemView {
  item = input.required<MediaItem>();
  mode = input<'list' | 'card'>('list');

  protected readonly iconClass = computed(() => TYPE_ICON[this.item().type] ?? 'fa-circle-question');
  protected readonly typeLabel = computed(() => TYPE_LABEL[this.item().type] ?? this.item().type);
}
