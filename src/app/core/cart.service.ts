import { Injectable, computed, signal } from '@angular/core';
import { CartLine, Order, Product } from './models';
import { StoreService } from './store.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly lines = signal<CartLine[]>([]);

  readonly detailed = computed(() => {
    return this.lines()
      .map((line) => ({ line, product: this.store.productById(line.productId) }))
      .filter((entry): entry is { line: CartLine; product: Product } => !!entry.product);
  });

  readonly count = computed(() => this.lines().reduce((sum, line) => sum + line.qty, 0));
  readonly subtotal = computed(() =>
    this.detailed().reduce((sum, entry) => sum + entry.product.price * entry.line.qty, 0)
  );
  readonly shipping = computed(() => (this.subtotal() === 0 || this.subtotal() >= 60 ? 0 : 5.5));
  readonly total = computed(() => this.subtotal() + this.shipping());
  readonly lastOrder = signal<Order | null>(null);

  constructor(private store: StoreService) {}

  qtyOf(productId: string): number {
    return this.lines().find((l) => l.productId === productId)?.qty ?? 0;
  }

  add(product: Product, qty = 1): boolean {
    const inCart = this.qtyOf(product.id);
    if (product.stock <= inCart) return false;
    this.lines.update((lines) => {
      const existing = lines.find((l) => l.productId === product.id);
      if (existing) {
        return lines.map((l) => (l.productId === product.id ? { ...l, qty: Math.min(l.qty + qty, product.stock) } : l));
      }
      return [...lines, { productId: product.id, qty: Math.min(qty, product.stock) }];
    });
    return true;
  }

  setQty(productId: string, qty: number): void {
    const product = this.store.productById(productId);
    if (!product) return;
    if (qty <= 0) {
      this.remove(productId);
      return;
    }
    this.lines.update((lines) =>
      lines.map((l) => (l.productId === productId ? { ...l, qty: Math.min(qty, product.stock) } : l))
    );
  }

  remove(productId: string): void {
    this.lines.update((lines) => lines.filter((l) => l.productId !== productId));
  }

  clear(): void {
    this.lines.set([]);
  }

  checkout(customer: Order['customer'], payment: Order['payment']): Order {
    const order: Order = {
      id: 'ES-' + Math.floor(100000 + Math.random() * 900000),
      lines: this.detailed().map((entry) => ({ product: entry.product, qty: entry.line.qty })),
      subtotal: this.subtotal(),
      shipping: this.shipping(),
      total: this.total(),
      customer,
      tracking: 'ES' + Math.floor(100000000 + Math.random() * 900000000),
      createdAt: new Date().toISOString(),
      payment,
    };
    this.lastOrder.set(order);
    order.lines.forEach((entry) => {
      const product = this.store.productById(entry.product.id);
      if (product) {
        this.store.updateProduct({ ...product, stock: Math.max(0, product.stock - entry.qty) });
      }
    });
    this.clear();
    return order;
  }
}
