import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../core/i18n.service';
import { StoreService } from '../core/store.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-events-page',
  imports: [FormsModule, IconComponent],
  templateUrl: './events.html',
})
export class EventsPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
  private readonly toast = inject(ToastService);

  readonly sent = signal(false);
  readonly selectedSpace = signal('');
  readonly eventTypes = [
    'events.typeCorporate',
    'events.typeWedding',
    'events.typeBirthday',
    'events.typeFamily',
    'events.typeOther',
  ];

  form = {
    name: '',
    company: '',
    email: '',
    phone: '',
    date: '',
    people: 20,
    type: 'events.typeCorporate',
    message: '',
  };

  readonly gallery = [
    { src: 'img/interior.jpg', caption: { eu: 'Upeltegia, mahai luzeekin', es: 'La bodega, con mesas largas' } },
    { src: 'img/tables.jpg', caption: { eu: 'Talde-bazkariak', es: 'Comidas de grupo' } },
    { src: 'img/cellar.jpg', caption: { eu: 'Sagardo-dolare zaharra', es: 'El lagar antiguo' } },
    { src: 'img/tortilla.jpg', caption: { eu: 'Gure sukaldea', es: 'Nuestra cocina' } },
    { src: 'img/pour.jpg', caption: { eu: 'Txotx unea', es: 'El momento del txotx' } },
    { src: 'img/hero.jpg', caption: { eu: 'Sagardotegia kanpotik', es: 'La sidrería por fuera' } },
  ];

  chooseSpace(name: string): void {
    this.selectedSpace.set(name);
    this.form.message = `${this.i18n.lang() === 'eu' ? 'Espazioa' : 'Espacio'}: ${name}`;
    document.getElementById('evento-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  submit(): void {
    if (!this.form.name.trim() || !this.form.email.includes('@') || !this.form.phone.trim()) {
      this.toast.show(this.i18n.t('checkout.required'), 'error');
      return;
    }
    this.sent.set(true);
    this.toast.show(this.i18n.t('events.sent'));
    this.form = { name: '', company: '', email: '', phone: '', date: '', people: 20, type: 'events.typeCorporate', message: '' };
    this.selectedSpace.set('');
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'img/fallback.svg';
  }
}
