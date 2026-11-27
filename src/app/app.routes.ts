import { Routes } from '@angular/router';
import { adminGuard } from './core/admin.guard';
import { AdminLayoutComponent } from './admin/admin-layout';
import { AdminDashboardPage } from './admin/dashboard';
import { AdminReservationsPage } from './admin/reservations';
import { AdminProductsPage } from './admin/products';
import { AdminMenusPage } from './admin/menus';
import { AdminEventsPage } from './admin/events';
import { AdminNotificationsPage } from './admin/notifications';
import { PublicLayoutComponent } from './public/public-layout';
import { HomePage } from './public/home';
import { ReservationsPage } from './public/reservations';
import { MenusPage } from './public/menus';
import { ShopPage } from './public/shop';
import { CartPage } from './public/cart';
import { CheckoutPage } from './public/checkout';
import { EventsPage } from './public/events';
import { HistoryPage } from './public/history';
import { ContactPage } from './public/contact';
import { LoginPage } from './public/login';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      { path: '', component: HomePage, title: 'Sagardotegia Astigarraga · Astigarragako sagardotegia' },
      { path: 'reservas', component: ReservationsPage, title: 'Erreserbak · Sagardotegia Astigarraga' },
      { path: 'menus', component: MenusPage, title: 'Menuak eta prezioak · Sagardotegia Astigarraga' },
      { path: 'tienda', component: ShopPage, title: 'Sagardo denda · Sagardotegia Astigarraga' },
      { path: 'saskia', component: CartPage, title: 'Saskia · Sagardotegia Astigarraga' },
      { path: 'ordainketa', component: CheckoutPage, title: 'Ordainketa · Sagardotegia Astigarraga' },
      { path: 'eventos', component: EventsPage, title: 'Ekitaldiak eta espazioak · Sagardotegia Astigarraga' },
      { path: 'historia', component: HistoryPage, title: 'Gure historia · Sagardotegia Astigarraga' },
      { path: 'contacto', component: ContactPage, title: 'Kontaktua · Sagardotegia Astigarraga' },
      { path: 'login', component: LoginPage, title: 'Saioa hasi · Sagardotegia Astigarraga' },
    ],
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', component: AdminDashboardPage, title: 'Administrazioa · Sagardotegia Astigarraga' },
      { path: 'reservas', component: AdminReservationsPage, title: 'Erreserbak · Administrazioa' },
      { path: 'productos', component: AdminProductsPage, title: 'Produktuak · Administrazioa' },
      { path: 'menus', component: AdminMenusPage, title: 'Menuak · Administrazioa' },
      { path: 'eventos', component: AdminEventsPage, title: 'Ekitaldiak · Administrazioa' },
      { path: 'notificaciones', component: AdminNotificationsPage, title: 'Jakinarazpenak · Administrazioa' },
    ],
  },
  { path: '**', redirectTo: '' },
];
