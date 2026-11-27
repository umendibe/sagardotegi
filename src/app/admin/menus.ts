import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../core/i18n.service';
import { MenuOption } from '../core/models';
import { StoreService } from '../core/store.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';
import { ModalComponent } from '../shared/modal';

@Component({
  selector: 'app-admin-menus',
  imports: [FormsModule, IconComponent, ModalComponent],
  templateUrl: './menus.html',
})
export class AdminMenusPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
  private readonly toast = inject(ToastService);

  readonly modal = signal<'form' | 'delete' | null>(null);
  readonly editing = signal<MenuOption | null>(null);
  readonly draft = signal<MenuOption>(this.blank());
  readonly itemsEu = signal('');
  readonly itemsEs = signal('');
  readonly categories = [
    { id: 'grupo', label: 'Taldea / Grupo' },
    { id: 'premium', label: 'Premium' },
    { id: 'infantil', label: 'Haurrak / Infantil' },
    { id: 'vegetariano', label: 'Begetariano / Vegetariano' },
  ];

  create(): void {
    this.editing.set(null);
    this.draft.set(this.blank());
    this.itemsEu.set('');
    this.itemsEs.set('');
    this.modal.set('form');
  }

  edit(menu: MenuOption): void {
    this.editing.set(menu);
    this.draft.set(structuredClone(menu));
    this.itemsEu.set(menu.items.map((item) => item.eu).join('\n'));
    this.itemsEs.set(menu.items.map((item) => item.es).join('\n'));
    this.modal.set('form');
  }

  askDelete(menu: MenuOption): void {
    this.editing.set(menu);
    this.modal.set('delete');
  }

  save(): void {
    const draft = this.draft();
    if (!draft.name.eu.trim() || !draft.name.es.trim() || draft.price <= 0) {
      this.toast.show(this.i18n.t('checkout.required'), 'error');
      return;
    }
    const eu = this.itemsEu().split('\n').map((s) => s.trim()).filter(Boolean);
    const es = this.itemsEs().split('\n').map((s) => s.trim()).filter(Boolean);
    const items = eu.map((line, index) => ({ eu: line, es: es[index] || line }));

    if (this.editing()) {
      this.store.updateMenu({ ...draft, price: Number(draft.price), minPeople: Number(draft.minPeople), items });
      this.toast.show(this.i18n.t('admin.saved'));
    } else {
      this.store.addMenu({
        ...draft,
        id: 'menu-' + Date.now(),
        price: Number(draft.price),
        minPeople: Number(draft.minPeople),
        category: draft.category,
        items,
        audience: [{ eu: 'Taldeak', es: 'Grupos' }],
      });
      this.toast.show(this.i18n.t('admin.saved'));
    }
    this.modal.set(null);
  }

  confirmDelete(): void {
    const menu = this.editing();
    if (!menu) return;
    this.store.deleteMenu(menu.id);
    this.toast.show(this.i18n.t('admin.deleted'));
    this.modal.set(null);
  }

  patch(patch: Partial<MenuOption>): void {
    this.draft.set({ ...this.draft(), ...patch });
  }

  private blank(): MenuOption {
    return {
      id: '',
      name: { eu: '', es: '' },
      description: { eu: '', es: '' },
      price: 0,
      items: [],
      category: 'grupo',
      audience: [],
      minPeople: 2,
    };
  }
}
