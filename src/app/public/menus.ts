import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../core/i18n.service';
import { StoreService } from '../core/store.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-menus-page',
  imports: [RouterLink, IconComponent],
  templateUrl: './menus.html',
})
export class MenusPage {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(StoreService);
}
