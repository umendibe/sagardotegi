import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../core/i18n.service';
import { Reservation, ReservationStatus } from '../core/models';
import { SLOT_TIMES, StoreService } from '../core/store.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';
import { ModalComponent } from '../shared/modal';

type Filter = 'all' | 'pending' | 'confirmed' | 'denied';
type ModalKind = 'detail' | 'accept' | 'deny' | 'change' | null;

@Component({
  selector: 'app-admin-reservations',
  imports: [FormsModule, IconComponent, ModalComponent],
  templateUrl: './reservations.html',
})
export class AdminReservationsPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
  private readonly toast = inject(ToastService);

  readonly filter = signal<Filter>('all');
  readonly search = signal('');
  readonly selected = signal<Reservation | null>(null);
  readonly modal = signal<ModalKind>(null);
  readonly denyReason = signal('');
  readonly changeDraft = signal({ date: '', time: '', people: 2 });
  readonly slotTimes = SLOT_TIMES;

  readonly filters: { id: Filter; key: string }[] = [
    { id: 'all', key: 'admin.filterAll' },
    { id: 'pending', key: 'admin.filterPending' },
    { id: 'confirmed', key: 'admin.filterConfirmed' },
    { id: 'denied', key: 'admin.filterDenied' },
  ];

  readonly counts = computed(() => {
    const all = this.store.reservations();
    return {
      all: all.length,
      pending: all.filter((r) => r.status === 'pending').length,
      confirmed: all.filter((r) => r.status === 'confirmed').length,
      denied: all.filter((r) => r.status === 'denied').length,
    } as Record<Filter, number>;
  });

  readonly reservations = computed(() => {
    const f = this.filter();
    const q = this.search().trim().toLowerCase();
    return this.store.reservations().filter((r) => {
      const byStatus = f === 'all' || r.status === f;
      const bySearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q);
      return byStatus && bySearch;
    });
  });

  openDetail(reservation: Reservation): void {
    this.selected.set(reservation);
    this.modal.set('detail');
  }

  openAccept(reservation: Reservation): void {
    this.selected.set(reservation);
    this.modal.set('accept');
  }

  openDeny(reservation: Reservation): void {
    this.selected.set(reservation);
    this.denyReason.set('');
    this.modal.set('deny');
  }

  openChange(reservation: Reservation): void {
    this.selected.set(reservation);
    this.changeDraft.set({ date: reservation.date, time: reservation.time, people: reservation.people });
    this.modal.set('change');
  }

  closeModal(): void {
    this.modal.set(null);
    this.selected.set(null);
  }

  confirmAccept(): void {
    const res = this.selected();
    if (!res) return;
    this.store.setReservationStatus(res.id, 'confirmed');
    this.toast.show(this.i18n.t('admin.confirmedToast'));
    this.closeModal();
  }

  confirmDeny(): void {
    const res = this.selected();
    if (!res) return;
    this.store.updateReservation(res.id, {
      status: 'denied',
      notes: this.denyReason().trim() ? this.denyReason().trim() : res.notes,
    });
    this.toast.show(this.i18n.t('admin.deniedToast'));
    this.closeModal();
  }

  confirmChange(): void {
    const res = this.selected();
    const draft = this.changeDraft();
    if (!res) return;
    this.store.updateReservation(res.id, {
      date: draft.date,
      time: draft.time,
      people: Number(draft.people),
      deposit: Number(draft.people) * 10,
    });
    this.toast.show(this.i18n.t('admin.updatedToast'));
    this.closeModal();
  }

  statusLabel(status: ReservationStatus): string {
    return this.i18n.t('status.' + status);
  }

  statusClass(status: ReservationStatus): string {
    return status === 'confirmed' ? 'badge-forest' : status === 'pending' ? 'badge-cider' : 'badge-brick';
  }

  channelLabel(channel: string): string {
    return this.i18n.t('channel.' + channel);
  }

  initials(name: string): string {
    return name
      .split(' ')
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();
  }

  isClosed(date: string): boolean {
    return !!date && !this.store.isOpenDay(date);
  }
}
