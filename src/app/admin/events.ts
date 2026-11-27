import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../core/i18n.service';
import { EventSpace } from '../core/models';
import { StoreService } from '../core/store.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';
import { ModalComponent } from '../shared/modal';

@Component({
  selector: 'app-admin-events',
  imports: [FormsModule, IconComponent, ModalComponent],
  templateUrl: './events.html',
})
export class AdminEventsPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
  private readonly toast = inject(ToastService);

  readonly modal = signal<'form' | 'delete' | null>(null);
  readonly editing = signal<EventSpace | null>(null);
  readonly draft = signal<EventSpace>(this.blank());

  create(): void {
    this.editing.set(null);
    this.draft.set(this.blank());
    this.modal.set('form');
  }

  edit(space: EventSpace): void {
    this.editing.set(space);
    this.draft.set(structuredClone(space));
    this.modal.set('form');
  }

  askDelete(space: EventSpace): void {
    this.editing.set(space);
    this.modal.set('delete');
  }

  save(): void {
    const draft = this.draft();
    if (!draft.name.eu.trim() || !draft.name.es.trim() || draft.capacity <= 0) {
      this.toast.show(this.i18n.t('checkout.required'), 'error');
      return;
    }
    if (this.editing()) {
      this.store.updateSpace({ ...draft, capacity: Number(draft.capacity), priceFrom: Number(draft.priceFrom) });
      this.toast.show(this.i18n.t('admin.saved'));
    } else {
      this.store.addSpace({
        ...draft,
        id: 'space-' + Date.now(),
        capacity: Number(draft.capacity),
        priceFrom: Number(draft.priceFrom),
      });
      this.toast.show(this.i18n.t('admin.saved'));
    }
    this.modal.set(null);
  }

  confirmDelete(): void {
    const space = this.editing();
    if (!space) return;
    this.store.deleteSpace(space.id);
    this.toast.show(this.i18n.t('admin.deleted'));
    this.modal.set(null);
  }

  patch(patch: Partial<EventSpace>): void {
    this.draft.set({ ...this.draft(), ...patch });
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'img/fallback.svg';
  }

  private blank(): EventSpace {
    return {
      id: '',
      name: { eu: '', es: '' },
      description: { eu: '', es: '' },
      capacity: 40,
      priceFrom: 44,
      image: 'img/interior.jpg',
      features: [],
    };
  }
}
