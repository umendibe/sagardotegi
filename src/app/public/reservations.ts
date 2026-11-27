import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { I18nService } from '../core/i18n.service';
import { MenuOption, Reservation } from '../core/models';
import { StoreService } from '../core/store.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-reservations-page',
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './reservations.html',
})
export class ReservationsPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  readonly step = signal(1);
  readonly date = signal(this.nextOpenDate());
  readonly time = signal('13:30');
  readonly people = signal(8);
  readonly language = signal('eu');
  readonly menuId = signal(this.route.snapshot.queryParamMap.get('menu') ?? 'sagardotegi');
  readonly confirmed = signal<Reservation | null>(null);
  readonly error = signal('');

  contact = { name: '', email: '', phone: '', notes: '' };
  acceptedTerms = false;

  readonly today = new Date().toISOString().slice(0, 10);
  readonly languages = [
    { code: 'eu', label: 'Euskara' },
    { code: 'es', label: 'Castellano' },
    { code: 'fr', label: 'Français' },
    { code: 'en', label: 'English' },
  ];

  readonly slots = computed(() => this.store.slotsFor(this.date()));
  readonly openDay = computed(() => (this.date() ? this.store.isOpenDay(this.date()) : false));
  readonly selectedSlot = computed(() => this.slots().find((s) => s.time === this.time()));
  readonly remaining = computed(() => {
    const slot = this.selectedSlot();
    return slot ? slot.capacity - slot.booked : 0;
  });
  readonly menu = computed<MenuOption | undefined>(() => this.store.menuById(this.menuId()));
  readonly totalPrice = computed(() => (this.menu()?.price ?? 0) * this.people());
  readonly deposit = computed(() => this.people() * 10);
  readonly rest = computed(() => Math.max(0, this.totalPrice() - this.deposit()));

  constructor() {
    const user = this.auth.user();
    if (user) {
      this.contact.name = user.name;
      this.contact.email = user.email;
    }
  }

  setDate(value: string): void {
    this.date.set(value);
    this.error.set('');
    if (!this.store.isOpenDay(value)) {
      this.time.set('');
      return;
    }
    const slot = this.selectedSlot();
    if (!slot || slot.capacity - slot.booked < this.people()) {
      const free = this.slots().find((s) => s.capacity - s.booked >= this.people());
      this.time.set(free?.time ?? '');
    }
  }

  setPeople(value: number): void {
    this.people.set(Math.min(40, Math.max(1, value)));
    const slot = this.selectedSlot();
    if (slot && slot.capacity - slot.booked < this.people()) {
      this.time.set('');
    }
  }

  pickTime(time: string, left: number): void {
    if (left < this.people()) return;
    this.time.set(time);
    this.error.set('');
  }

  selectMenu(id: string): void {
    this.menuId.set(id);
  }

  next(): void {
    this.error.set('');
    if (this.step() === 1) {
      if (!this.openDay()) return;
      if (!this.time()) {
        this.error.set(this.i18n.t('res.noSlot'));
        return;
      }
      if (this.people() > this.remaining()) {
        this.error.set(this.i18n.t('res.noSlot'));
        return;
      }
      this.step.set(2);
      return;
    }
    if (this.step() === 2) {
      this.step.set(3);
      return;
    }
  }

  back(): void {
    this.error.set('');
    this.step.update((s) => Math.max(1, s - 1));
  }

  submit(): void {
    this.error.set('');
    if (!this.auth.isLoggedIn()) {
      this.error.set(this.i18n.t('res.loginRequired'));
      return;
    }
    if (!this.contact.name.trim() || !this.contact.email.includes('@') || !this.contact.phone.trim()) {
      this.error.set(this.i18n.t('res.fieldsError'));
      return;
    }
    if (!this.acceptedTerms) {
      this.error.set(
        this.i18n.lang() === 'eu'
          ? 'Pribatutasun-politika onartu behar duzu erreserbatzeko.'
          : 'Debes aceptar la política de privacidad para reservar.'
      );
      return;
    }

    const reservation = this.store.createReservation({
      name: this.contact.name.trim(),
      email: this.contact.email.trim(),
      phone: this.contact.phone.trim(),
      date: this.date(),
      time: this.time(),
      people: this.people(),
      menuId: this.menuId(),
      notes: this.contact.notes.trim(),
      channel: 'web',
      lang: this.language(),
    });

    this.confirmed.set(reservation);
    this.step.set(4);
    this.toast.show(this.i18n.t('res.confirmTitle'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  reset(): void {
    this.confirmed.set(null);
    this.step.set(1);
    this.error.set('');
    this.acceptedTerms = false;
    this.contact.notes = '';
    this.date.set(this.nextOpenDate());
    this.people.set(8);
  }

  demoLogin(): void {
    this.auth.demoCustomer();
    if (!this.contact.name) this.contact.name = this.auth.user()?.name ?? '';
    if (!this.contact.email) this.contact.email = this.auth.user()?.email ?? '';
    this.toast.show(this.i18n.t('res.demoLogin'));
  }

  private nextOpenDate(): string {
    const date = new Date();
    for (let i = 0; i < 14; i++) {
      const candidate = new Date(date.getTime() + i * 86400000);
      const day = candidate.getDay();
      if (day !== 1 && day !== 2) return candidate.toISOString().slice(0, 10);
    }
    return date.toISOString().slice(0, 10);
  }
}
