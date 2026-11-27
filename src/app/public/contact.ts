import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../core/i18n.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-contact-page',
  imports: [FormsModule, IconComponent],
  templateUrl: './contact.html',
})
export class ContactPage {
  protected readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  readonly submitted = signal(false);
  readonly subjects = ['contact.subjectReservation', 'contact.subjectEvent', 'contact.subjectShop', 'contact.subjectOther'];

  form = { name: '', email: '', phone: '', subject: 'contact.subjectReservation', message: '', terms: false };

  submit(): void {
    if (!this.form.name.trim() || !this.form.email.includes('@') || !this.form.message.trim() || !this.form.terms) {
      this.toast.show(this.i18n.t('checkout.required'), 'error');
      return;
    }
    this.submitted.set(true);
    this.toast.show(this.i18n.t('contact.sent'));
    this.form = { name: '', email: '', phone: '', subject: 'contact.subjectReservation', message: '', terms: false };
  }
}
