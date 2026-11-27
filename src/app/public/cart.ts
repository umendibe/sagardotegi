import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { I18nService } from '../core/i18n.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-cart-page',
  imports: [RouterLink, IconComponent],
  templateUrl: './cart.html',
})
export class CartPage {
  protected readonly i18n = inject(I18nService);
  protected readonly cart = inject(CartService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  setQty(productId: string, qty: number): void {
    this.cart.setQty(productId, qty);
  }

  remove(productId: string): void {
    this.cart.remove(productId);
  }

  demoLogin(): void {
    this.auth.demoCustomer();
    this.toast.show(this.i18n.t('cart.demoLogin'));
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'img/fallback.svg';
  }
}
