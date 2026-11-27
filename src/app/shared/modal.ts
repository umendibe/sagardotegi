import { Component, HostListener, input, output } from '@angular/core';
import { IconComponent } from './icon';

@Component({
  selector: 'app-modal',
  imports: [IconComponent],
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-50 flex items-end justify-center bg-forest/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
        role="dialog"
        aria-modal="true"
        (click)="close.emit()"
      >
        <div
          class="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-cream shadow-lift sm:rounded-3xl"
          [class]="widthClass()"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-start justify-between gap-4 border-b border-forest/10 px-6 py-5">
            <div>
              <h2 class="text-xl font-semibold text-forest">{{ title() }}</h2>
              @if (subtitle()) {
                <p class="mt-1 text-sm text-muted">{{ subtitle() }}</p>
              }
            </div>
            <button
              type="button"
              class="rounded-full p-2 text-muted transition hover:bg-forest/5 hover:text-forest"
              (click)="close.emit()"
              aria-label="Cerrar"
            >
              <app-icon name="x" class="h-5 w-5" />
            </button>
          </div>
          <div class="px-6 py-5">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
})
export class ModalComponent {
  readonly open = input(false);
  readonly title = input('');
  readonly subtitle = input('');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly close = output<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) this.close.emit();
  }

  widthClass(): string {
    return { sm: 'sm:max-w-md', md: 'sm:max-w-xl', lg: 'sm:max-w-3xl' }[this.size()];
  }
}
