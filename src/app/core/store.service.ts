import { Injectable, computed, signal } from '@angular/core';
import {
  AppNotification,
  BookingSlot,
  EventSpace,
  Localized,
  MenuOption,
  Product,
  Reservation,
  ReservationStatus,
} from './models';

export const SLOT_TIMES = ['13:00', '13:30', '14:00', '20:30', '21:00', '21:30'];
export const SLOT_CAPACITY = 64;

const loc = (eu: string, es: string): Localized => ({ eu, es });

const MENUS: MenuOption[] = [
  {
    id: 'sagardotegi',
    name: loc('Sagardotegi menua', 'Menú sidrería'),
    description: loc(
      'Gure klasikoena. Txotxetik mahaira, sagardotegi batean espero duzun guztia.',
      'El de siempre. Del txotx a la mesa, todo lo que esperas de una sidrería.'
    ),
    price: 44,
    category: 'grupo',
    minPeople: 8,
    featured: true,
    badge: loc('Ezagunena', 'El más popular'),
    audience: [loc('Taldeak', 'Grupos'), loc('Familiak', 'Familias'), loc('Enpresak', 'Empresas')],
    items: [
      loc('Txistorra sagardoan', 'Chorizo a la sidra'),
      loc('Bakailao-tortilla', 'Tortilla de bacalao'),
      loc('Piper berdeak bakailaoarekin', 'Bacalao con pimientos verdes'),
      loc('Txuleta parrilan', 'Chuletón a la parrilla'),
      loc('Idiazabal gazta, membrilloa eta intxaurrak', 'Queso Idiazabal con membrillo y nueces'),
      loc('Sagardo naturala, mugarik gabe', 'Sidra natural ilimitada'),
    ],
  },
  {
    id: 'upeltegi',
    name: loc('Upellegiko menua', 'Menú de bodega'),
    description: loc(
      'Ospakizun eta enpresa-bazkarietarako menu zabalagoa, gure upeltegian zerbitzatua.',
      'Un menú más amplio para celebraciones y comidas de empresa, servido en nuestra bodega.'
    ),
    price: 56,
    category: 'premium',
    minPeople: 10,
    featured: true,
    badge: loc('Ospakizunetarako', 'Para celebraciones'),
    audience: [loc('Enpresak', 'Empresas'), loc('Ezkontzak', 'Bodas'), loc('Ospakizunak', 'Celebraciones')],
    items: [
      loc('Marmitakoa', 'Marmitako'),
      loc('Txangurro-kroketak', 'Croquetas de txangurro'),
      loc('Bakailaoa piperrekin', 'Bacalao con pimientos'),
      loc('Txuleta eta piperminak', 'Chuletón y pimientos del piquillo'),
      loc('Idiazabal gazta eta intxaur-tarta', 'Queso Idiazabal y tarta de nueces'),
      loc('Sagardo naturala eta aparduna', 'Sidra natural y espumosa'),
    ],
  },
  {
    id: 'haurrak',
    name: loc('Haurren menua', 'Menú infantil'),
    description: loc(
      'Txikiek ere gozatzeko menu osoa, 12 urtetik beherakoentzat.',
      'Un menú completo para que los más pequeños también disfruten. Menores de 12 años.'
    ),
    price: 19,
    category: 'infantil',
    minPeople: 1,
    featured: true,
    badge: loc('12 urtetik behera', 'Menores de 12'),
    audience: [loc('Familiak', 'Familias'), loc('Taldeak', 'Grupos')],
    items: [
      loc('Etxeko kroketak', 'Croquetas caseras'),
      loc('Oilasko-filet erreboildua patata purearekin', 'Filete de pollo empanado con puré de patata'),
      loc('Izozkia edo etxeko jogurta', 'Helado o yogur casero'),
      loc('Ura edo sagar zukua', 'Agua o zumo de manzana'),
    ],
  },
  {
    id: 'begetarianoa',
    name: loc('Menu begetarianoa', 'Menú vegetariano'),
    description: loc(
      'Gure baratze eta inguruko produktuetan oinarritutako menu osoa, sagardorik gabe ere.',
      'Un menú completo basado en nuestra huerta y productores cercanos, también sin sidra.'
    ),
    price: 39,
    category: 'vegetariano',
    minPeople: 1,
    featured: true,
    badge: loc('Landare-jatorria', 'De origen vegetal'),
    audience: [loc('Begetarianoak', 'Vegetarianos'), loc('Taldeak', 'Grupos')],
    items: [
      loc('Barazki-pistoia eta ogi txigortua', 'Pisto de verduras con pan tostado'),
      loc('Patata-tortilla', 'Tortilla de patata'),
      loc('Perretxiko erregosiak', 'Setas salteadas'),
      loc('Idiazabal gazta, membrilloa eta intxaurrak', 'Queso Idiazabal con membrillo y nueces'),
      loc('Sagar-tarta', 'Tarta de manzana'),
      loc('Sagardo naturala edo sagar zukua', 'Sidra natural o zumo de manzana'),
    ],
  },
];

const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: loc('Sagardo naturala · 75 cl', 'Sidra natural · 75 cl'),
    description: loc('Gure upeltegiko sagardo naturala, botila klasikoan.', 'La sidra natural de nuestra bodega, en botella clásica.'),
    price: 8.5,
    stock: 48,
    image: 'img/product-bottle.svg',
    category: 'sidra',
    volume: '75 cl',
  },
  {
    id: 'p2',
    name: loc('Sagardo naturala · 1 L', 'Sidra natural · 1 L'),
    description: loc('Litrozko botila, mahai luzeetarako aproposa.', 'Botella de un litro, perfecta para mesas largas.'),
    price: 12,
    stock: 26,
    image: 'img/product-bottle-1l.svg',
    category: 'sidra',
    volume: '1 L',
  },
  {
    id: 'p3',
    name: loc('Sagardo aparduna · 75 cl', 'Sidra espumosa · 75 cl'),
    description: loc('Burrunba fina duen sagardoa, aperitiborako.', 'Sidra de burbuja fina, ideal para el aperitivo.'),
    price: 9.9,
    stock: 14,
    image: 'img/product-sparkling.svg',
    category: 'sidra',
    volume: '75 cl',
  },
  {
    id: 'p4',
    name: loc('Upellegiko pack-a', 'Pack de bodega'),
    description: loc('3 botila sagardo + 2 edalontzi, opari-kutxan.', '3 botellas de sidra + 2 vasos en caja de regalo.'),
    price: 32,
    stock: 8,
    image: 'img/product-pack.svg',
    category: 'packs',
  },
  {
    id: 'p5',
    name: loc('Sagar zukua · 1 L', 'Zumo de manzana · 1 L'),
    description: loc('Etxeko sagarrez egindako zukua, gehigarririk gabe.', 'Zumo de nuestras manzanas, sin aditivos.'),
    price: 5.5,
    stock: 0,
    image: 'img/product-juice.svg',
    category: 'otros',
    volume: '1 L',
  },
  {
    id: 'p6',
    name: loc('Sagardo ozpina · 50 cl', 'Vinagre de sidra · 50 cl'),
    description: loc('Ozpina epela, entsaladetarako eta gisatuetarako.', 'Vinagre suave para ensaladas y guisos.'),
    price: 6.75,
    stock: 3,
    image: 'img/product-vinegar.svg',
    category: 'otros',
    volume: '50 cl',
  },
  {
    id: 'p7',
    name: loc('Sei botilako kutxa', 'Caja de seis botellas'),
    description: loc('Sagardo naturalaren sei botila, etxeko hornidurarako.', 'Seis botellas de sidra natural para casa.'),
    price: 49,
    stock: 22,
    image: 'img/product-crate.svg',
    category: 'packs',
  },
];

const RESERVATIONS: Reservation[] = [
  {
    id: 'r0a',
    code: 'ST-2026-1041',
    name: 'Laura Mendizabal',
    email: 'laura.mendizabal@example.com',
    phone: '+34 619 33 44 55',
    date: '2026-11-27',
    time: '13:00',
    people: 10,
    menuId: 'sagardotegi',
    status: 'confirmed',
    createdAt: '2026-11-20T10:15:00',
    deposit: 100,
    notes: 'Taldea: Donostiako mendi elkartea.',
    channel: 'phone',
    table: 'M03',
  },
  {
    id: 'r0b',
    code: 'ST-2026-1040',
    name: 'Iker Etxaniz',
    email: 'iker.etxaniz@example.com',
    phone: '+34 607 88 99 00',
    date: '2026-11-27',
    time: '21:00',
    people: 14,
    menuId: 'upeltegi',
    status: 'confirmed',
    createdAt: '2026-11-18T17:40:00',
    deposit: 140,
    notes: 'Urtebetetzea: 40 urte.',
    channel: 'web',
    table: 'M09',
  },
  {
    id: 'r1',
    code: 'ST-2026-1051',
    name: 'Amaia Etxeberria',
    email: 'amaia.etxeberria@example.com',
    phone: '+34 688 12 34 56',
    date: '2026-11-28',
    time: '13:30',
    people: 12,
    menuId: 'sagardotegi',
    status: 'pending',
    createdAt: '2026-11-27T09:12:00',
    deposit: 120,
    notes: '2 begetariano eta glutenik gabeko bat.',
    channel: 'web',
    table: 'M12',
  },
  {
    id: 'r2',
    code: 'ST-2026-1050',
    name: 'Julen Otaegi',
    email: 'julen.otaegi@example.com',
    phone: '+34 622 45 78 90',
    date: '2026-11-28',
    time: '21:00',
    people: 8,
    menuId: 'upeltegi',
    status: 'pending',
    createdAt: '2026-11-27T08:40:00',
    deposit: 80,
    notes: 'Lagunarteko afaria, urtebetetze bat ospatzeko.',
    channel: 'web',
  },
  {
    id: 'r3',
    code: 'ST-2026-1049',
    name: 'Miren Zelaieta',
    email: 'miren.zelaieta@example.com',
    phone: '+34 611 23 45 67',
    date: '2026-11-29',
    time: '13:00',
    people: 6,
    menuId: 'sagardotegi',
    status: 'confirmed',
    createdAt: '2026-11-26T18:05:00',
    deposit: 60,
    channel: 'web',
    table: 'M04',
  },
  {
    id: 'r4',
    code: 'ST-2026-1048',
    name: 'Jon Arrieta · Euskaltel',
    email: 'jon.arrieta@example.com',
    phone: '+34 699 87 65 43',
    date: '2026-12-04',
    time: '20:30',
    people: 24,
    menuId: 'upeltegi',
    status: 'confirmed',
    createdAt: '2026-11-24T11:30:00',
    deposit: 240,
    notes: 'Enpresa-afaria. Faktura behar dugu: Euskaltel S.A. B12345678.',
    channel: 'email',
    table: 'UPELTEGIA',
  },
  {
    id: 'r5',
    code: 'ST-2026-1047',
    name: 'Sophie Martin',
    email: 'sophie.martin@example.com',
    phone: '+33 6 12 34 56 78',
    date: '2026-12-05',
    time: '13:30',
    people: 4,
    menuId: 'sagardotegi',
    status: 'pending',
    createdAt: '2026-11-25T16:20:00',
    deposit: 40,
    notes: 'Turistes français, allergie aux fruits à coque.',
    channel: 'web',
  },
  {
    id: 'r6',
    code: 'ST-2026-1046',
    name: 'Irati Larrañaga',
    email: 'irati.larranaga@example.com',
    phone: '+34 634 56 78 90',
    date: '2026-12-06',
    time: '21:00',
    people: 15,
    menuId: 'sagardotegi',
    status: 'pending',
    createdAt: '2026-11-25T10:02:00',
    deposit: 150,
    notes: 'Haur batzuk etorriko dira, haurrentzako menu bat behar dute.',
    channel: 'phone',
  },
  {
    id: 'r7',
    code: 'ST-2026-1045',
    name: 'Tomas Agirre',
    email: 'tomas.agirre@example.com',
    phone: '+34 677 11 22 33',
    date: '2026-11-21',
    time: '13:00',
    people: 10,
    menuId: 'sagardotegi',
    status: 'confirmed',
    createdAt: '2026-11-15T09:00:00',
    deposit: 100,
    channel: 'web',
    table: 'M08',
  },
  {
    id: 'r8',
    code: 'ST-2026-1044',
    name: 'Nerea Goikoetxea',
    email: 'nerea.goikoetxea@example.com',
    phone: '+34 655 44 33 22',
    date: '2026-12-12',
    time: '20:30',
    people: 6,
    menuId: 'begetarianoa',
    status: 'denied',
    createdAt: '2026-11-23T21:15:00',
    deposit: 60,
    notes: 'Data hori beteta zegoen; bezeroak beste egun bat aukeratu zuen.',
    channel: 'web',
  },
  {
    id: 'r9',
    code: 'ST-2026-1043',
    name: 'David López',
    email: 'david.lopez@example.com',
    phone: '+34 610 98 76 54',
    date: '2026-12-13',
    time: '13:30',
    people: 20,
    menuId: 'upeltegi',
    status: 'confirmed',
    createdAt: '2026-11-22T12:45:00',
    deposit: 200,
    notes: 'Familia bilera handia.',
    channel: 'phone',
    table: 'M14+M15',
  },
  {
    id: 'r10',
    code: 'ST-2026-1042',
    name: 'Ane Urkiola',
    email: 'ane.urkiola@example.com',
    phone: '+34 603 21 43 65',
    date: '2026-12-19',
    time: '21:00',
    people: 9,
    menuId: 'sagardotegi',
    status: 'pending',
    createdAt: '2026-11-21T19:30:00',
    deposit: 90,
    channel: 'web',
  },
];

const EVENT_SPACES: EventSpace[] = [
  {
    id: 'upeltegia',
    name: loc('Upeltegia', 'La bodega'),
    description: loc(
      'Gure upel historikoen artean kokatutako espazioa, mahai luzeekin. Bazkari korporatibo, ezkontza eta ospakizun handietarako.',
      'Un espacio entre nuestras barricas históricas, con mesas largas. Para comidas corporativas, bodas y grandes celebraciones.'
    ),
    capacity: 120,
    priceFrom: 56,
    image: 'img/cellar.jpg',
    features: [
      loc('120 lagun arte', 'Hasta 120 personas'),
      loc('Soinu-ekipoa eta proiektorea', 'Equipo de sonido y proyector'),
      loc('Menu pertsonalizagarria', 'Menú personalizable'),
      loc('Sarrera independentea', 'Entrada independiente'),
    ],
  },
  {
    id: 'sagardoetxea',
    name: loc('Sagardoetxea', 'La sidrería'),
    description: loc(
      'Sagardotegiaren bihotza. Txotxarekin batera bazkaltzeko edo afaltzeko espazioa, talde ertainentzat.',
      'El corazón de la sidrería. Espacio para comer o cenar junto al txotx, para grupos medianos.'
    ),
    capacity: 60,
    priceFrom: 44,
    image: 'img/tables.jpg',
    features: [
      loc('60 lagun arte', 'Hasta 60 personas'),
      loc('Txotx zuzena', 'Txotx directo'),
      loc('Talde-menuak', 'Menús de grupo'),
      loc('Haurrentzako espazioa', 'Espacio para niños'),
    ],
  },
  {
    id: 'terraza',
    name: loc('Txotx gunea', 'Zona txotx'),
    description: loc(
      'Upel handien ondoan kokatutako txotx gunea, giro informal eta familiarrekoa. Aperitiboak, sagardo-koktelak eta ekitaldi txikiak.',
      'La zona del txotx junto a las barricas, de ambiente informal y familiar. Aperitivos, cócteles de sidra y eventos pequeños.'
    ),
    capacity: 40,
    priceFrom: 38,
    image: 'img/hero.jpg',
    features: [
      loc('40 lagun arte', 'Hasta 40 personas'),
      loc('Txotx zuzena upelatik', 'Txotx directo desde la barrica'),
      loc('Sagardo-koktelak', 'Cócteles de sidra'),
      loc('Musika ekipamendua', 'Equipo de música'),
    ],
  },
];

const NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    kind: 'reservation',
    title: loc('Erreserba berria · Amaia Etxeberria', 'Nueva reserva · Amaia Etxeberria'),
    message: loc(
      '12 pertsona, azaroak 28, 13:30. Sagardotegi menua. Aurrerakina: 120 €.',
      '12 personas, 28 de noviembre, 13:30. Menú sidrería. Adelanto: 120 €.'
    ),
    at: '2026-11-27T09:12:00',
    read: false,
  },
  {
    id: 'n2',
    kind: 'reservation',
    title: loc('Erreserba berria · Julen Otaegi', 'Nueva reserva · Julen Otaegi'),
    message: loc(
      '8 pertsona, azaroak 28, 21:00. Upellegiko menua. Aurrerakina: 80 €.',
      '8 personas, 28 de noviembre, 21:00. Menú de bodega. Adelanto: 80 €.'
    ),
    at: '2026-11-27T08:40:00',
    read: false,
  },
  {
    id: 'n3',
    kind: 'stock',
    title: loc('Stock baxua · Sagardo ozpina', 'Stock bajo · Vinagre de sidra'),
    message: loc('3 unitate baino ez dira geratzen. Berritzea gomendatzen da.', 'Solo quedan 3 unidades. Recomendamos reponer.'),
    at: '2026-11-27T07:55:00',
    read: false,
  },
  {
    id: 'n4',
    kind: 'event',
    title: loc('Ekitaldi-eskaera · Ezkontza', 'Solicitud de evento · Boda'),
    message: loc(
      'Marta eta Iñigo: 80 lagun, 2027ko ekainaren 12a, upeltegia.',
      'Marta e Iñigo: 80 personas, 12 de junio de 2027, la bodega.'
    ),
    at: '2026-11-26T17:20:00',
    read: true,
  },
  {
    id: 'n5',
    kind: 'system',
    title: loc('Asteburuko okupazioa % 84', 'Ocupación del fin de semana al 84 %'),
    message: loc('Larunbat gaueko bigarren zerbitzua ia beteta dago.', 'El segundo servicio del sábado está casi completo.'),
    at: '2026-11-26T08:00:00',
    read: true,
  },
];

@Injectable({ providedIn: 'root' })
export class StoreService {
  readonly menus = signal<MenuOption[]>(MENUS);
  readonly products = signal<Product[]>(PRODUCTS);
  readonly reservations = signal<Reservation[]>(RESERVATIONS);
  readonly spaces = signal<EventSpace[]>(EVENT_SPACES);
  readonly notifications = signal<AppNotification[]>(NOTIFICATIONS);

  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.read).length);
  readonly pendingCount = computed(() => this.reservations().filter((r) => r.status === 'pending').length);
  readonly confirmedCount = computed(() => this.reservations().filter((r) => r.status === 'confirmed').length);
  readonly lowStock = computed(() => this.products().filter((p) => p.stock <= 8));
  readonly totalDeposits = computed(() =>
    this.reservations()
      .filter((r) => r.status !== 'denied')
      .reduce((sum, r) => sum + r.deposit, 0)
  );
  readonly weekendPeople = computed(() =>
    this.reservations()
      .filter((r) => r.status !== 'denied' && ['2026-11-28', '2026-11-29'].includes(r.date))
      .reduce((sum, r) => sum + r.people, 0)
  );

  menuById(id: string): MenuOption | undefined {
    return this.menus().find((m) => m.id === id);
  }

  productById(id: string): Product | undefined {
    return this.products().find((p) => p.id === id);
  }

  /** Simulated availability: deterministic per date + slot so the demo feels real. */
  slotsFor(date: string): BookingSlot[] {
    const capacity = SLOT_CAPACITY;
    return SLOT_TIMES.map((time) => {
      let booked = this.seed(date + time) % (capacity + 1);
      if (this.seed(date) % 7 === 0) {
        // Some weekends one of the dinner services is fully booked.
        if (time === '21:00') booked = capacity;
      }
      return { time, label: time, capacity, booked };
    });
  }

  slotAvailability(date: string, time: string): BookingSlot | undefined {
    return this.slotsFor(date).find((s) => s.time === time);
  }

  isOpenDay(date: string): boolean {
    const day = new Date(date + 'T12:00:00').getDay();
    return day !== 1 && day !== 2;
  }

  createReservation(input: Omit<Reservation, 'id' | 'code' | 'createdAt' | 'status' | 'deposit'> & { deposit?: number }): Reservation {
    const next =
      Math.max(
        1051,
        ...this.reservations().map((r) => Number(r.code.split('-').pop() ?? 0))
      ) + 1;
    const reservation: Reservation = {
      ...input,
      id: 'r' + Date.now(),
      code: `ST-2026-${next}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      deposit: input.deposit ?? input.people * 10,
    };
    this.reservations.update((list) => [reservation, ...list]);
    const menu = this.menuById(reservation.menuId);
    this.notifications.update((list) => [
      {
        id: 'n' + Date.now(),
        kind: 'reservation',
        title: { eu: `Erreserba berria · ${reservation.name}`, es: `Nueva reserva · ${reservation.name}` },
        message: {
          eu: `${reservation.people} pertsona, ${reservation.date}, ${reservation.time}. ${
            menu ? menu.name.eu : ''
          }. Aurrerakina: ${reservation.deposit} €.`,
          es: `${reservation.people} personas, ${reservation.date}, ${reservation.time}. ${
            menu ? menu.name.es : ''
          }. Adelanto: ${reservation.deposit} €.`,
        },
        at: new Date().toISOString(),
        read: false,
      },
      ...list,
    ]);
    return reservation;
  }

  setReservationStatus(id: string, status: ReservationStatus): void {
    this.reservations.update((list) => list.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  updateReservation(id: string, patch: Partial<Reservation>): void {
    this.reservations.update((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  updateProduct(product: Product): void {
    this.products.update((list) => list.map((p) => (p.id === product.id ? product : p)));
  }

  addProduct(product: Product): void {
    this.products.update((list) => [product, ...list]);
  }

  deleteProduct(id: string): void {
    this.products.update((list) => list.filter((p) => p.id !== id));
  }

  addMenu(menu: MenuOption): void {
    this.menus.update((list) => [menu, ...list]);
  }

  updateMenu(menu: MenuOption): void {
    this.menus.update((list) => list.map((m) => (m.id === menu.id ? menu : m)));
  }

  deleteMenu(id: string): void {
    this.menus.update((list) => list.filter((m) => m.id !== id));
  }

  addSpace(space: EventSpace): void {
    this.spaces.update((list) => [space, ...list]);
  }

  updateSpace(space: EventSpace): void {
    this.spaces.update((list) => list.map((s) => (s.id === space.id ? space : s)));
  }

  deleteSpace(id: string): void {
    this.spaces.update((list) => list.filter((s) => s.id !== id));
  }

  markRead(id: string): void {
    this.notifications.update((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  markAllRead(): void {
    this.notifications.update((list) => list.map((n) => ({ ...n, read: true })));
  }

  private seed(value: string): number {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash);
  }
}

