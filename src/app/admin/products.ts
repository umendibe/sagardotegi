import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../core/i18n.service';
import { Product } from '../core/models';
import { StoreService } from '../core/store.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';
import { ModalComponent } from '../shared/modal';

@Component({
  selector: 'app-admin-products',
  imports: [FormsModule, IconComponent, ModalComponent],
  templateUrl: './products.html',
})
export class AdminProductsPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
  private readonly toast = inject(ToastService);

  readonly search = signal('');
  readonly category = signal('all');
  readonly modal = signal<'form' | 'delete' | null>(null);
  readonly editing = signal<Product | null>(null);
  readonly draft = signal<Product>(this.blank());
  readonly categories = ['sidra', 'packs', 'otros'];

  readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const cat = this.category();
    return this.store.products().filter((p) => {
      const byCat = cat === 'all' || p.category === cat;
      const bySearch = !q || p.name.eu.toLowerCase().includes(q) || p.name.es.toLowerCase().includes(q);
      return byCat && bySearch;
    });
  });

  readonly totalStock = computed(() => this.store.products().reduce((sum, p) => sum + p.stock, 0));

  create(): void {
    this.editing.set(null);
    this.draft.set(this.blank());
    this.modal.set('form');
  }

  edit(product: Product): void {
    this.editing.set(product);
    this.draft.set(structuredClone(product));
    this.modal.set('form');
  }

  askDelete(product: Product): void {
    this.editing.set(product);
    this.modal.set('delete');
  }

  save(): void {
    const draft = this.draft();
    if (!draft.name.eu.trim() || !draft.name.es.trim() || draft.price <= 0) {
      this.toast.show(this.i18n.t('checkout.required'), 'error');
      return;
    }
    if (this.editing()) {
      this.store.updateProduct({ ...draft, price: Number(draft.price), stock: Number(draft.stock) });
      this.toast.show(this.i18n.t('admin.saved'));
    } else {
      this.store.addProduct({
        ...draft,
        id: 'p' + Date.now(),
        price: Number(draft.price),
        stock: Number(draft.stock),
        image: draft.image || 'img/product-bottle.svg',
      });
      this.toast.show(this.i18n.t('admin.createdProduct'));
    }
    this.modal.set(null);
  }

  confirmDelete(): void {
    const product = this.editing();
    if (!product) return;
    this.store.deleteProduct(product.id);
    this.toast.show(this.i18n.t('admin.deleted'));
    this.modal.set(null);
  }

  adjust(product: Product, delta: number): void {
    this.store.updateProduct({ ...product, stock: Math.max(0, product.stock + delta) });
  }

  patch(patch: Partial<Product>): void {
    this.draft.set({ ...this.draft(), ...patch });
  }

  stockClass(stock: number): string {
    return stock === 0 ? 'badge-brick' : stock <= 8 ? 'badge-cider' : 'badge-forest';
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'img/fallback.svg';
  }

  private blank(): Product {
    return {
      id: '',
      name: { eu: '', es: '' },
      description: { eu: '', es: '' },
      price: 0,
      stock: 0,
      image: 'img/product-bottle.svg',
      category: 'sidra',
      volume: '75 cl',
    };
  }
}
