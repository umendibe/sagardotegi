import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { I18nService } from '../core/i18n.service';
import { Order } from '../core/models';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-checkout-page',
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './checkout.html',
})
export class CheckoutPage {
  protected readonly i18n = inject(I18nService);
  protected readonly cart = inject(CartService);
  protected readonly auth = inject(AuthService);

  readonly order = signal<Order | null>(null);
  readonly error = signal('');
  readonly payment = signal<'card' | 'transfer'>('card');

  customer = {
    name: this.auth.user()?.name ?? '',
    email: this.auth.user()?.email ?? '',
    phone: '',
    address: '',
    city: 'Astigarraga',
    zip: '',
    notes: '',
  };
  card = { number: '', expiry: '', cvc: '' };
  readonly bars = [2, 1, 3, 1, 2, 4, 1, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4];

  submit(): void {
    this.error.set('');
    const c = this.customer;
    if (!c.name.trim() || !c.email.includes('@') || !c.phone.trim() || !c.address.trim() || !c.city.trim() || !c.zip.trim()) {
      this.error.set(this.i18n.t('checkout.required'));
      return;
    }
    if (this.payment() === 'card' && (!this.card.number.trim() || !this.card.expiry.trim() || !this.card.cvc.trim())) {
      this.error.set(this.i18n.t('checkout.required'));
      return;
    }
    this.order.set(this.cart.checkout(c, this.payment()));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
