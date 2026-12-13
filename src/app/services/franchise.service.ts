import { Injectable, signal } from '@angular/core';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Franchise } from '../models';

@Injectable({ providedIn: 'root' })
export class FranchiseService {
  // Private writable signals: only this service changes them.
  private readonly franchisesState = signal<Franchise[]>([]);
  private readonly loadingState = signal(true);
  private readonly errorState = signal<string | null>(null);

  // Public read-only versions for components.
  readonly franchises = this.franchisesState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();

  constructor() {
    void this.load();
  }

  /** Reads all franchises from the Firestore collection "franchises". */
  async load(): Promise<void> {
    this.loadingState.set(true);
    this.errorState.set(null);
    try {
      const snapshot = await getDocs(collection(db, 'franchises'));
      const franchises = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Franchise, 'id'>),
      }));
      this.franchisesState.set(franchises);
    } catch (err) {
      console.error('Could not load franchises', err);
      this.errorState.set('Could not load franchises.');
    } finally {
      this.loadingState.set(false);
    }
  }

  /** Finds one franchise by its id, e.g. "star-wars". */
  getFranchise(id: string): Franchise | undefined {
    return this.franchisesState().find((franchise) => franchise.id === id);
  }
}
