import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { I18nService } from '../core/i18n.service';
import { Product } from '../core/models';
import { StoreService } from '../core/store.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-shop-page',
  imports: [RouterLink, IconComponent],
  templateUrl: './shop.html',
})
export class ShopPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
  protected readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly filter = signal<'all' | 'sidra' | 'packs' | 'otros'>('all');
  readonly filters = [
    { id: 'all', key: 'shop.filterAll' },
    { id: 'sidra', key: 'shop.filterCider' },
    { id: 'packs', key: 'shop.filterPacks' },
    { id: 'otros', key: 'shop.filterOther' },
  ] as const;

  readonly products = computed(() => {
    const f = this.filter();
    return f === 'all' ? this.store.products() : this.store.products().filter((p) => p.category === f);
  });

  add(product: Product): void {
    const ok = this.cart.add(product);
    this.toast.show(ok ? this.i18n.t('shop.added') : this.i18n.t('common.outOfStock'), ok ? 'success' : 'error');
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'img/fallback.svg';
  }
}
