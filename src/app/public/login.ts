import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { I18nService } from '../core/i18n.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-login-page',
  imports: [FormsModule, RouterLink, IconComponent],
  templateUrl: './login.html',
})
export class LoginPage {
  protected readonly i18n = inject(I18nService);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  readonly mode = signal<'login' | 'register'>('login');
  readonly error = signal('');
  readonly reveal = signal(false);
  protected readonly wantsAdmin = this.route.snapshot.queryParamMap.get('admin') === '1';

  form = { name: '', email: '', password: '', terms: false };

  switchMode(mode: 'login' | 'register'): void {
    this.mode.set(mode);
    this.error.set('');
  }

  submit(): void {
    this.error.set('');
    if (this.mode() === 'register') {
      if (!this.form.terms || !this.auth.register(this.form.name, this.form.email, this.form.password)) {
        this.error.set(this.i18n.t('login.registerError'));
        return;
      }
      this.toast.show(this.i18n.t('admin.hello') + ', ' + this.form.name);
      this.goAfterLogin();
      return;
    }
    if (!this.auth.login(this.form.email, this.form.password)) {
      this.error.set(this.i18n.t('login.error'));
      return;
    }
    this.goAfterLogin();
  }

  quick(role: 'customer' | 'admin'): void {
    if (role === 'admin') this.auth.demoAdmin();
    else this.auth.demoCustomer();
    this.goAfterLogin(role === 'admin');
  }

  private goAfterLogin(asAdmin = false): void {
    const redirect = this.route.snapshot.queryParamMap.get('redirect');
    if (redirect && !(redirect.startsWith('/admin') && !this.auth.isAdmin())) {
      this.router.navigateByUrl(redirect);
      return;
    }
    if (this.auth.isAdmin() || asAdmin) {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/']);
    }
  }
}
