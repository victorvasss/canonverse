import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { MediaItemView } from '../media-item/media-item';
import { MediaItem, MediaType } from '../models';
import { FranchiseService } from '../services/franchise.service';

type SortMethod = 'chronology' | 'release' | 'release-mixed';
type ViewMode = 'list' | 'card';

/** A media item together with the position of its era. */
interface TrackedItem extends MediaItem {
  eraOrder: number;
}

/** A heading with its items; heading is null for one flat list. */
interface ItemGroup {
  heading: string | null;
  items: TrackedItem[];
}

const titleCompare = (a: MediaItem, b: MediaItem): number => a.title.localeCompare(b.title);
const releaseKey = (m: MediaItem): string => m.release_date || String(m.year ?? '');
const chronologyKey = (m: MediaItem): number => m.chronology_order ?? 1e9;

/** Collects items under a heading (keyOf), orders the headings (orderOf) and sorts inside each one. */
function buildGroups(
  items: TrackedItem[],
  keyOf: (item: TrackedItem) => string,
  orderOf: (item: TrackedItem) => number,
  compare: (a: TrackedItem, b: TrackedItem) => number,
): ItemGroup[] {
  const byHeading = new Map<string, { order: number; items: TrackedItem[] }>();
  for (const item of items) {
    const heading = keyOf(item);
    const group = byHeading.get(heading) ?? { order: orderOf(item), items: [] };
    group.items.push(item);
    byHeading.set(heading, group);
  }
  return [...byHeading.entries()]
    .sort(([nameA, a], [nameB, b]) => a.order - b.order || nameA.localeCompare(nameB))
    .map(([heading, group]) => ({ heading, items: group.items.sort(compare) }));
}

@Component({
  selector: 'app-tracker-page',
  imports: [RouterLink, MediaItemView],
  templateUrl: './tracker-page.html',
  styleUrl: './tracker-page.css',
})
export class TrackerPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly franchiseService = inject(FranchiseService);

  protected readonly typeFilter = signal<MediaType | ''>('');
  protected readonly sortMethod = signal<SortMethod>('release');
  protected readonly viewMode = signal<ViewMode>('list');

  private readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id'))), {
    initialValue: null,
  });

  protected readonly franchise = computed(() =>
    this.franchiseService.franchises().find((f) => f.id === this.id()),
  );

  /** Every item of the franchise, each knowing which era it belongs to. */
  protected readonly allItems = computed<TrackedItem[]>(() => {
    const franchise = this.franchise();
    if (!franchise) {
      return [];
    }
    return Object.entries(franchise.categories).flatMap(([eraName, era]) =>
      era.media.map((item) => ({ ...item, era: item.era || eraName, eraOrder: era.order ?? 9999 })),
    );
  });

  protected readonly visibleItems = computed(() => {
    const type = this.typeFilter();
    return this.allItems().filter((item) => !type || item.type === type);
  });

  /** Only franchises with release groups offer the extra mixed release order. */
  protected readonly hasReleaseGroups = computed(
    () => (this.franchise()?.releaseGroupOrder?.length ?? 0) > 0,
  );

  protected readonly flatHeading = computed(() =>
    this.sortMethod() === 'chronology' ? 'In-Universe Order' : 'Release Order',
  );

  /**
   * List view groups items under headings:
   * - release order + franchise has releaseGroupOrder: by release group (e.g. Alien, Predator, Crossovers);
   *   'release-mixed' skips the groups and shows one list by release date;
   * - release order + eraGrouping 'release' (MCU): by era, which are release phases;
   * - in-universe order (all other franchises): by era;
   * Everything else, and the whole card view, is one flat list.
   */
  protected readonly groups = computed<ItemGroup[]>(() => {
    const franchise = this.franchise();
    const releaseGroups = franchise?.eraGrouping === 'release';
    const lines = franchise?.releaseGroupOrder ?? [];
    const sort = this.sortMethod();
    const items = this.visibleItems();
    const listView = this.viewMode() === 'list';

    if (listView && sort === 'release' && lines.length > 0) {
      const position = (name: string): number => {
        const index = lines.indexOf(name);
        return index < 0 ? lines.length : index;
      };
      return buildGroups(
        items,
        (item) => item.releaseGroup ?? 'Other',
        (item) => position(item.releaseGroup ?? 'Other'),
        (a, b) => releaseKey(a).localeCompare(releaseKey(b)) || titleCompare(a, b),
      );
    }

    if (listView && (releaseGroups ? sort === 'release' : sort === 'chronology')) {
      return buildGroups(
        items,
        (item) => item.era,
        (item) => item.eraOrder,
        (a, b) =>
          releaseGroups
            ? releaseKey(a).localeCompare(releaseKey(b)) || titleCompare(a, b)
            : chronologyKey(a) - chronologyKey(b) || titleCompare(a, b),
      );
    }

    const sorted = [...items].sort((a, b) =>
      sort === 'chronology'
        ? (releaseGroups ? 0 : a.eraOrder - b.eraOrder) ||
          chronologyKey(a) - chronologyKey(b) ||
          titleCompare(a, b)
        : releaseKey(a).localeCompare(releaseKey(b)) || titleCompare(a, b),
    );
    return [{ heading: null, items: sorted }];
  });

  protected onTypeChange(event: Event): void {
    this.typeFilter.set((event.target as HTMLSelectElement).value as MediaType | '');
  }

  protected onSortChange(event: Event): void {
    this.sortMethod.set((event.target as HTMLSelectElement).value as SortMethod);
  }
}
