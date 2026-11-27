import { Component, inject, signal } from '@angular/core';
import { I18nService } from '../core/i18n.service';
import { AppNotification } from '../core/models';
import { StoreService } from '../core/store.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-admin-notifications',
  imports: [IconComponent],
  templateUrl: './notifications.html',
})
export class AdminNotificationsPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);

  readonly filter = signal<'all' | 'unread'>('all');

  list(): AppNotification[] {
    const all = this.store.notifications();
    return this.filter() === 'unread' ? all.filter((n) => !n.read) : all;
  }

  iconFor(kind: AppNotification['kind']): string {
    return { reservation: 'calendar', stock: 'box', event: 'image', system: 'info' }[kind];
  }

  toneFor(kind: AppNotification['kind']): string {
    return {
      reservation: 'bg-forest/10 text-forest',
      stock: 'bg-cider/15 text-cider-dark',
      event: 'bg-forest/10 text-forest',
      system: 'bg-ink/5 text-muted',
    }[kind];
  }

  relativeTime(at: string): string {
    const diffMs = Date.now() - new Date(at).getTime();
    const minutes = Math.max(1, Math.round(diffMs / 60000));
    if (minutes < 60) {
      return this.i18n.lang() === 'eu' ? `orain dela ${minutes} min` : `hace ${minutes} min`;
    }
    const hours = Math.round(minutes / 60);
    if (hours < 24) {
      return this.i18n.lang() === 'eu' ? `orain dela ${hours} h` : `hace ${hours} h`;
    }
    const days = Math.round(hours / 24);
    return this.i18n.lang() === 'eu' ? `orain dela ${days} egun` : `hace ${days} días`;
  }
}
