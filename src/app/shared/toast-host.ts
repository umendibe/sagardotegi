import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';
import { IconComponent } from './icon';

@Component({
  selector: 'app-toast-host',
  imports: [IconComponent],
  template: `
    <div class="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end">
      @for (toast of toasts.toasts(); track toast.id) {
        <div
          class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lift"
          [class]="
            toast.type === 'success'
              ? 'border-forest/15 bg-forest text-cream'
              : toast.type === 'error'
                ? 'border-brick/20 bg-white text-brick'
                : 'border-forest/10 bg-white text-forest'
          "
          role="status"
        >
          <app-icon
            [name]="toast.type === 'success' ? 'check' : toast.type === 'error' ? 'alert' : 'info'"
            class="mt-0.5 h-4 w-4"
          />
          <p class="flex-1 leading-snug">{{ toast.message }}</p>
          <button type="button" class="opacity-60 transition hover:opacity-100" (click)="toasts.dismiss(toast.id)" aria-label="Cerrar">
            <app-icon name="x" class="h-4 w-4" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastHostComponent {
  protected readonly toasts = inject(ToastService);
}
