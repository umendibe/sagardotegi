import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { I18nService } from '../core/i18n.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './public-layout.html',
})
export class PublicLayoutComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);
  protected readonly mobileOpen = signal(false);

  readonly nav = [
    { key: 'nav.home', path: '/' },
    { key: 'nav.reservations', path: '/reservas' },
    { key: 'nav.menus', path: '/menus' },
    { key: 'nav.shop', path: '/tienda' },
    { key: 'nav.events', path: '/eventos' },
    { key: 'nav.history', path: '/historia' },
    { key: 'nav.contact', path: '/contacto' },
  ];

  toggleMobile(): void {
    this.mobileOpen.update((open) => !open);
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }

  setLang(lang: 'eu' | 'es'): void {
    this.i18n.setLang(lang);
  }

  logout(): void {
    this.auth.logout();
    this.closeMobile();
  }
}
