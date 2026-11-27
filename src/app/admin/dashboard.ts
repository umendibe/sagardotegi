import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { I18nService } from '../core/i18n.service';
import { Reservation } from '../core/models';
import { StoreService } from '../core/store.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, IconComponent],
  templateUrl: './dashboard.html',
})
export class AdminDashboardPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly pending = computed(() => this.store.reservations().filter((r) => r.status === 'pending').slice(0, 5));
  readonly notifications = computed(() => this.store.notifications().slice(0, 4));
  readonly lowStock = computed(() => this.store.lowStock().slice(0, 4));
  readonly todayKey = new Date().toISOString().slice(0, 10);
  readonly todayLabel =
    this.i18n.formatDate(this.todayKey, { weekday: 'long', day: 'numeric', month: 'long' }).charAt(0).toUpperCase() +
    this.i18n.formatDate(this.todayKey, { weekday: 'long', day: 'numeric', month: 'long' }).slice(1);

  readonly kpis = computed(() => [
    {
      label: 'admin.kpiPending',
      value: String(this.store.pendingCount()),
      sub: this.i18n.lang() === 'eu' ? 'Berrikusi behar dira' : 'Requieren revisión',
      icon: 'clock',
      tone: 'bg-cider/15 text-cider-dark',
    },
    {
      label: 'admin.kpiConfirmed',
      value: String(this.store.confirmedCount()),
      sub: this.i18n.lang() === 'eu' ? 'Aurten baieztatuta' : 'Confirmadas este año',
      icon: 'check',
      tone: 'bg-forest/10 text-forest',
    },
    {
      label: 'admin.kpiPeople',
      value: String(this.store.weekendPeople()),
      sub: this.i18n.lang() === 'eu' ? 'Larunbata eta igandea' : 'Sábado y domingo',
      icon: 'users',
      tone: 'bg-forest/10 text-forest',
    },
    {
      label: 'admin.kpiDeposits',
      value: this.i18n.formatMoney(this.store.totalDeposits()),
      sub: this.i18n.lang() === 'eu' ? 'Irabazitako aurrerakinak' : 'Adelantos cobrados',
      icon: 'euro',
      tone: 'bg-cider/15 text-cider-dark',
    },
  ]);

  readonly week = computed(() => {
    const start = new Date();
    const day = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const people = this.store
        .reservations()
        .filter((r) => r.date === key && r.status !== 'denied')
        .reduce((sum, r) => sum + r.people, 0);
      return {
        key,
        label: this.i18n.formatDate(key, { weekday: 'short' }),
        people,
        height: Math.max(4, Math.min(100, Math.round((people / 90) * 100))),
        isToday: key === this.todayKey,
      };
    });
  });

  readonly services = computed(() => {
    const list = this.store.reservations().filter((r) => r.date === this.todayKey && r.status !== 'denied');
    return [
      { key: 'admin.serviceLunch', time: '13:00', people: list.filter((r) => r.time < '17:00').reduce((s, r) => s + r.people, 0) },
      { key: 'admin.serviceDinner', time: '20:30', people: list.filter((r) => r.time >= '17:00').reduce((s, r) => s + r.people, 0) },
    ].map((s) => ({ ...s, pct: Math.min(100, Math.round((s.people / 64) * 100)) }));
  });

  accept(reservation: Reservation): void {
    this.store.setReservationStatus(reservation.id, 'confirmed');
    this.toast.show(this.i18n.t('admin.confirmedToast'));
  }

  deny(reservation: Reservation): void {
    this.store.setReservationStatus(reservation.id, 'denied');
    this.toast.show(this.i18n.t('admin.deniedToast'));
  }
}
