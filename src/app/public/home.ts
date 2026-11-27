import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { I18nService } from '../core/i18n.service';
import { Product } from '../core/models';
import { StoreService } from '../core/store.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-home',
  imports: [RouterLink, IconComponent],
  templateUrl: './home.html',
})
export class HomePage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
  protected readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly featuredMenus = computed(() => this.store.menus().slice(0, 3));
  readonly shopPreview = computed(() => this.store.products().filter((p) => p.stock > 0).slice(0, 4));

  readonly howSteps = [
    { n: '01', icon: 'calendar', title: 'home.how1', sub: 'home.how1sub' },
    { n: '02', icon: 'utensils', title: 'home.how2', sub: 'home.how2sub' },
    { n: '03', icon: 'card', title: 'home.how3', sub: 'home.how3sub' },
  ];

  add(product: Product): void {
    const ok = this.cart.add(product);
    this.toast.show(ok ? this.i18n.t('shop.added') : this.i18n.t('common.outOfStock'), ok ? 'success' : 'error');
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'img/fallback.svg';
  }
}
