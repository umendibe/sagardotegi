import { Injectable, computed, signal } from '@angular/core';
import { SessionUser } from './models';

const SESSION_KEY = 'sagardotegi.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<SessionUser | null>(this.restore());
  readonly isLoggedIn = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  login(email: string, password: string): boolean {
    const normalized = email.trim().toLowerCase();
    if (normalized === 'admin@sagardotegi.eus' && password === 'admin1234') {
      this.setUser({ id: 'u-admin', name: 'Ane Aranburu', email: normalized, role: 'admin' });
      return true;
    }
    if (normalized === 'bezeroa@demo.eus' && password === 'demo1234') {
      this.setUser({ id: 'u-demo', name: 'Bezero Demo', email: normalized, role: 'customer' });
      return true;
    }
    if (password.length >= 6 && normalized.includes('@')) {
      this.setUser({ id: 'u-' + Date.now(), name: normalized.split('@')[0], email: normalized, role: 'customer' });
      return true;
    }
    return false;
  }

  demoCustomer(): void {
    this.setUser({ id: 'u-demo', name: 'Bezero Demo', email: 'bezeroa@demo.eus', role: 'customer' });
  }

  demoAdmin(): void {
    this.setUser({ id: 'u-admin', name: 'Ane Aranburu', email: 'admin@sagardotegi.eus', role: 'admin' });
  }

  register(name: string, email: string, password: string): boolean {
    if (!name.trim() || !email.includes('@') || password.length < 6) return false;
    this.setUser({ id: 'u-' + Date.now(), name: name.trim(), email: email.trim().toLowerCase(), role: 'customer' });
    return true;
  }

  logout(): void {
    this.user.set(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* demo mode */
    }
  }

  private setUser(user: SessionUser): void {
    this.user.set(user);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } catch {
      /* demo mode */
    }
  }

  private restore(): SessionUser | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as SessionUser) : null;
    } catch {
      return null;
    }
  }
}
