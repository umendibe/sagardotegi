import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { I18nService } from '../core/i18n.service';
import { StoreService } from '../core/store.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './admin-layout.html',
})
export class AdminLayoutComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly auth = inject(AuthService);
  protected readonly store = inject(StoreService);
  private readonly router = inject(Router);

  readonly sidebarOpen = signal(false);

  readonly nav = [
    { path: '/admin', label: 'admin.dashboard', icon: 'dashboard', exact: true, badge: '' },
    { path: '/admin/reservas', label: 'admin.reservations', icon: 'calendar', exact: false, badge: 'pending' },
    { path: '/admin/productos', label: 'admin.products', icon: 'bag', exact: false, badge: '' },
    { path: '/admin/menus', label: 'admin.menus', icon: 'utensils', exact: false, badge: '' },
    { path: '/admin/eventos', label: 'admin.events', icon: 'image', exact: false, badge: '' },
    { path: '/admin/notificaciones', label: 'admin.notifications', icon: 'bell', exact: false, badge: 'unread' },
  ];

  close(): void {
    this.sidebarOpen.set(false);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }

  badgeCount(kind: string): number {
    if (kind === 'pending') return this.store.pendingCount();
    if (kind === 'unread') return this.store.unreadCount();
    return 0;
  }
}
