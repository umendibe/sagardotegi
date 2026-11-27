import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../core/i18n.service';
import { IconComponent } from '../shared/icon';

@Component({
  selector: 'app-history-page',
  imports: [RouterLink, IconComponent],
  templateUrl: './history.html',
})
export class HistoryPage {
  protected readonly i18n = inject(I18nService);

  readonly milestones = [
    { year: '1928', title: 'history.t1928', text: 'history.t1928d' },
    { year: '1965', title: 'history.t1965', text: 'history.t1965d' },
    { year: '1998', title: 'history.t1998', text: 'history.t1998d' },
    { year: '2015', title: 'history.t2015', text: 'history.t2015d' },
  ];

  readonly photos = [
    { src: 'img/history.jpg', caption: { eu: 'Sagardotegia, 1928', es: 'La sidrería, 1928' }, tall: true },
    { src: 'img/cellar.jpg', caption: { eu: 'Dolarea, mende erdia', es: 'El lagar, mediados de siglo' }, tall: false },
    { src: 'img/pour.jpg', caption: { eu: 'Txotxaren hasiera', es: 'Los inicios del txotx' }, tall: false },
    { src: 'img/interior.jpg', caption: { eu: 'Upeltegia gaur egun', es: 'La bodega hoy' }, tall: false },
  ];

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'img/fallback.svg';
  }
}
