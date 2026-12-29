import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import './App.css'
import {
  CONTACT_EMAIL,
  ContactValidationError,
  buildMailtoHref,
  extractContactFields,
  sanitizePolishPhoneInput,
  submitContactForm,
} from './contactForm'

type IconName =
  | 'arrow'
  | 'bolt'
  | 'building'
  | 'camera'
  | 'check'
  | 'chevron'
  | 'clock'
  | 'file-check'
  | 'gauge'
  | 'home'
  | 'mail'
  | 'map-pin'
  | 'menu'
  | 'network'
  | 'panel'
  | 'phone'
  | 'plus'
  | 'shield'
  | 'smart'
  | 'spark'
  | 'star'
  | 'users'
  | 'wrench'
  | 'x'

function Icon({ name, size = 20, fill = 'none' }: { name: IconName; size?: number; fill?: string }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    bolt: <path d="m13 2-9 12h7l-1 8 9-12h-7z" />,
    building: (
      <>
        <path d="M4 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
        <path d="M2 21h20M8 7h1M13 7h1M8 11h1M13 11h1M8 15h1M13 15h1" />
      </>
    ),
    camera: (
      <>
        <path d="m15 10 5-3v10l-5-3" />
        <rect x="3" y="6" width="12" height="12" rx="2" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    'file-check': (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="m9 15 2 2 4-4" />
      </>
    ),
    gauge: (
      <>
        <path d="M12 14 15.5 10.5" />
        <path d="M3.34 19a10 10 0 1 1 17.32 0" />
        <circle cx="12" cy="14" r="1.5" />
      </>
    ),
    home: (
      <>
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
        <path d="M9 21v-6h6v6" />
      </>
    ),
    mail: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-10 6L2 7" />
      </>
    ),
    'map-pin': (
      <>
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    network: (
      <>
        <rect x="9" y="3" width="6" height="5" rx="1" />
        <rect x="3" y="16" width="6" height="5" rx="1" />
        <rect x="15" y="16" width="6" height="5" rx="1" />
        <path d="M12 8v4M6 16v-4h12v4" />
      </>
    ),
    panel: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2" />
      </>
    ),
    phone: (
      <path d="M6.6 2.8 9 3.5a2 2 0 0 1 1.4 2.3l-.5 2a2 2 0 0 1-1.6 1.5l-.8.1a14 14 0 0 0 6.1 6.1l.1-.8a2 2 0 0 1 1.5-1.6l2-.5a2 2 0 0 1 2.3 1.4l.7 2.4a2 2 0 0 1-1.5 2.5C10.7 21 3 13.3 2.1 4.3A2 2 0 0 1 4.6 2.8z" />
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    shield: (
      <>
        <path d="M12 3 20 6v5c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6z" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    smart: (
      <>
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <path d="M10 5h4M10 18h4" />
        <circle cx="12" cy="15" r="1" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3-1.4 5.6L5 10l5.6 1.4L12 17l1.4-5.6L19 10l-5.6-1.4z" />
        <path d="m19 17-.5 2.5L16 20l2.5.5L19 23l.5-2.5L22 20l-2.5-.5z" />
      </>
    ),
    star: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    wrench: (
      <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18a2.1 2.1 0 1 0 3 3l5.3-5.3a5 5 0 0 0 6.4-6.4l-3.2 3.2-3-3z" />
    ),
    x: <path d="m6 6 12 12M18 6 6 18" />,
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

type ServiceCategory = 'all' | 'dom' | 'teletechnika' | 'przemysl'

interface ServiceItem {
  id: string
  category: Exclude<ServiceCategory, 'all'>
  categoryLabel: string
  icon: IconName
  title: string
  shortDesc: string
  fullDesc: string
  scope: string[]
  image: string
}

const services: ServiceItem[] = [
  {
    id: 'instalacje-domowe',
    category: 'dom',
    categoryLabel: 'Dom i Mieszkanie',
    icon: 'home',
    title: 'Instalacje elektryczne domowe',
    shortDesc:
      'Kompleksowe wykonawstwo nowych instalacji od stanu surowego, modernizacje w mieszkaniach oraz biały montaż osprzętu i oświetlenia.',
    fullDesc:
      'Realizujemy kompletne instalacje elektryczne w nowo budowanych domach jednorodzinnych, mieszkaniach deweloperskich oraz budynkach remontowanych. Doradzamy ergonomiczne rozmieszczenie punktów, dobieramy odpowiednie przekroje przewodów i wykonujemy estetyczny biały montaż.',
    scope: [
      'Układanie okablowania w nowych domach i mieszkaniach',
      'Wymiana starych instalacji aluminiowych na miedziane',
      'Biały montaż: gniazda, łączniki, oprawy LED i oświetlenie ogrodowe',
      'Podłączanie płyt indukcyjnych i sprzętu AGD z podbiciem karty gwarancyjnej',
    ],
    image: '/images/realizacja-dom.jpg',
  },
  {
    id: 'rozdzielnice',
    category: 'dom',
    categoryLabel: 'Zasilanie i Zabezpieczenia',
    icon: 'panel',
    title: 'Prefabrykacja i modernizacja rozdzielnic',
    shortDesc:
      'Projektowanie, sznurowanie i wymiana rozdzielnic elektrycznych nN z przejrzystym podziałem obwodów oraz ochroną przeciwprzepięciową.',
    fullDesc:
      'Rozdzielnica to serce każdej bezpiecznej instalacji. Prefabrykujemy i modernizujemy rozdzielnice niskiego napięcia na markowej aparaturze modułowej, dbając o rezerwę miejsca, właściwą selektywność zabezpieczeń oraz trwałe, czytelne oznaczenie każdego obwodu.',
    scope: [
      'Prefabrykacja rozdzielnic domowych, budowlanych i przemysłowych',
      'Montaż wyłączników różnicowoprądowych (RCD) i nadprądowych',
      'Ochronniki przeciwprzepięciowe (SPD typu T1+T2) oraz kontrola faz',
      'Wymiana przestarzałych tablic bezpiecznikowych i uporządkowanie okablowania',
    ],
    image: '/images/hero-rozdzielnica.jpg',
  },
  {
    id: 'pomiary-sep',
    category: 'przemysl',
    categoryLabel: 'Pomiary i Odbiory',
    icon: 'gauge',
    title: 'Pomiary i przeglądy elektryczne SEP',
    shortDesc:
      'Certyfikowane badania i pomiary instalacji elektrycznych do odbiorów budynków, nadzorów budowlanych oraz okresowych kontroli 5-letnich.',
    fullDesc:
      'Wykonujemy pełny zakres pomiarów odbiorczych oraz okresowych certyfikowanymi miernikami instalacyjnymi. Po zakończeniu badań sporządzamy czytelne protokoły pomiarowe wymagane przez Prawo Budowlane, zakłady energetyczne oraz towarzystwa ubezpieczeniowe.',
    scope: [
      'Pomiary odbiorcze nowych instalacji do zakończenia budowy',
      'Obowiązkowe 5-letnie i roczne przeglądy stanu technicznego instalacji',
      'Badanie impedancji pętli zwarcia, rezystancji izolacji oraz wyłączników RCD',
      'Pomiary rezystancji uziemień i ciągłości przewodów ochronnych',
    ],
    image: '/images/realizacja-pomiary.jpg',
  },
  {
    id: 'smart-home',
    category: 'teletechnika',
    categoryLabel: 'Automatyka Budynkowa',
    icon: 'smart',
    title: 'Inteligentny dom (Smart Home)',
    shortDesc:
      'Nowoczesna automatyka budynkowa — wygodne sterowanie oświetleniem, ogrzewaniem, roletami i bramami z poziomu smartfona.',
    fullDesc:
      'Wdrażamy przewodowe oraz bezprzewodowe systemy automatyki domowej dopasowane do budżetu i etapu inwestycji. Tworzymy harmonogramy i sceny świetlne, które zwiększają codzienny komfort domowników, poprawiają bezpieczeństwo i realnie obniżają zużycie energii.',
    scope: [
      'Zdalne i automatyczne sterowanie oświetleniem oraz scenami LED',
      'Integracja sterowania roletami zewnętrznymi, żaluzjami i bramą wjazdową',
      'Strefowa regulacja ogrzewania podłogowego i grzejnikowego',
      'Symulacja obecności domowników i powiadomienia na telefon',
    ],
    image: '/images/realizacja-dom.jpg',
  },
  {
    id: 'niskopradowe',
    category: 'teletechnika',
    categoryLabel: 'Teletechnika i Zabezpieczenia',
    icon: 'camera',
    title: 'Systemy niskoprądowe, alarmy i monitoring',
    shortDesc:
      'Kompleksowy montaż systemów alarmowych SSWiN, monitoringu CCTV IP, wideodomofonów oraz sieci komputerowych LAN / Wi-Fi.',
    fullDesc:
      'Zabezpieczamy domy, biura i obiekty usługowe kompleksowo — wykonując zarówno instalację silnoprądową, jak i całą infrastrukturę teletechniczną podczas jednego etapu prac, bez konieczności angażowania kilku osobnych ekip.',
    scope: [
      'Systemy sygnalizacji włamania i napadu (alarmy SSWiN z aplikacją)',
      'Monitoring wizyjny CCTV IP wysokiej rozdzielczości z podglądem online',
      'Montaż i konfiguracja nowoczesnych domofonów oraz wideodomofonów',
      'Sieci strukturalne LAN, punkty dostępowe Wi-Fi oraz szafy RACK',
    ],
    image: '/images/realizacja-teletechnika.jpg',
  },
  {
    id: 'przylacza-odgromowe',
    category: 'przemysl',
    categoryLabel: 'Zasilanie i Ochrona',
    icon: 'bolt',
    title: 'Przyłącza elektryczne i instalacje odgromowe',
    shortDesc:
      'Wewnętrzne linie zasilające (WLZ), zasilanie placu budowy, uziemienia fundamentowe i otokowe oraz kompletne piorunochrony.',
    fullDesc:
      'Realizujemy prace związane z doprowadzeniem zasilania do budynku oraz ochroną obiektu przed skutkami wyładowań atmosferycznych. Dobieramy trwałe materiały odgromowe i potwierdzamy skuteczność ochrony protokołem pomiaru uziemienia.',
    scope: [
      'Układanie kabli zasilających WLZ i montaż rozdzielnic budowlanych (erbetek)',
      'Wykonawstwo uziomów fundamentowych, szpilkowych i otokowych',
      'Montaż instalacji odgromowych (piorunochronów) na dachach skośnych i płaskich',
      'Przygotowanie instalacji pod agregaty prądotwórcze i zasilanie awaryjne',
    ],
    image: '/images/realizacja-przemysl.jpg',
  },
  {
    id: 'kompensacja-mocy-biernej',
    category: 'przemysl',
    categoryLabel: 'Optymalizacja kosztów',
    icon: 'gauge',
    title: 'Kompensacja mocy biernej',
    shortDesc:
      'Analiza faktur za energię, dobór oraz montaż układów kompensacji mocy biernej (baterie kondensatorów, dławiki, kompensatory SVG).',
    fullDesc:
      'Pomagamy firmom, zakładom usługowym oraz prosumentom z fotowoltaiką trwale wyeliminować wysokie opłaty za ponadnormatywny pobór energii biernej indukcyjnej i pojemnościowej. Przeprowadzamy pomiary analizatorem jakości zasilania, dobieramy optymalne urządzenie i montujemy układ pod klucz.',
    scope: [
      'Analiza faktur za energię elektryczną oraz pomiary parametrów sieci',
      'Dobór i montaż baterii kondensatorów, dławików oraz kompensatorów SVG',
      'Eliminacja kar za energię bierną indukcyjną i pojemnościową (m.in. przy PV)',
      'Przeglądy okresowe, serwis i rozbudowa istniejących układów kompensacji',
    ],
    image: '/images/realizacja-przemysl.jpg',
  },
  {
    id: 'instalacje-firmy',
    category: 'przemysl',
    categoryLabel: 'Biznes i Przemysł',
    icon: 'building',
    title: 'Instalacje dla firm, biur i przemysłu',
    shortDesc:
      'Wykonawstwo i modernizacja instalacji w lokalach usługowych, biurach, warsztatach i halach — trasy kablowe, obwody 400V i oświetlenie.',
    fullDesc:
      'Obsługujemy przedsiębiorstwa, inwestorów komercyjnych i wspólnoty mieszkaniowe. Budujemy uporządkowane trasy kablowe, podłączamy maszyny oraz urządzenia trójfazowe 400V i modernizujemy oświetlenie na energooszczędne systemy LED.',
    scope: [
      'Instalacje elektryczne w biurach, sklepach, gabinetach i lokalach usługowych',
      'Budowa tras kablowych i zasilanie maszyn oraz urządzeń 400V',
      'Modernizacja oświetlenia podstawowego, stanowiskowego i awaryjnego EW',
      'Stała obsługa konserwacyjna i serwisowa dla firm oraz wspólnot',
    ],
    image: '/images/realizacja-przemysl.jpg',
  },
]

type ProjectFilter = 'all' | 'domy' | 'rozdzielnice' | 'teletechnika'

interface ProjectItem {
  id: string
  category: Exclude<ProjectFilter, 'all'>
  categoryTag: string
  location: string
  title: string
  summary: string
  details: string[]
  image: string
}

const projects: ProjectItem[] = [
  {
    id: 'proj-rozdzielnica-bb',
    category: 'rozdzielnice',
    categoryTag: 'Rozdzielnice i Pomiary',
    location: 'Bielsko-Biała',
    title: 'Prefabrykacja rozdzielnicy głównej 72M w nowym domu jednorodzinnym',
    summary:
      'Kompletne sznurowanie rozdzielnicy z podziałem na strefy RCD, ogranicznikiem przepięć T1+T2, kontrolą obecności faz oraz pomiarami odbiorczymi.',
    details: [
      'Podział instalacji na niezależne sekcje różnicowoprądowe',
      'Zabezpieczenie przeciwprzepięciowe SPD klasy T1+T2',
      'Pełne oznaczenie aparatury i schemat jednokreskowy',
      'Protokół pomiarów odbiorczych SEP do nadzoru budowlanego',
    ],
    image: '/images/hero-rozdzielnica.jpg',
  },
  {
    id: 'proj-dom-jaworze',
    category: 'domy',
    categoryTag: 'Dom i Smart Home',
    location: 'Jaworze k. Bielska-Białej',
    title: 'Kompleksowa instalacja elektryczna, LED i sterowanie Smart Home',
    summary:
      'Pełne okablowanie budynku 185 m², oświetlenie liniowe schodów i sufitów podwieszanych oraz integracja sterowania roletami i ogrzewaniem.',
    details: [
      'Ponad 140 punktów elektrycznych i oświetleniowych',
      'Sterowanie strefami LED oraz roletami z aplikacji mobilnej',
      'Biały montaż szklanego osprzętu dotykowego',
      'Przygotowanie zasilania pod pompę ciepła i rekuperację',
    ],
    image: '/images/realizacja-dom.jpg',
  },
  {
    id: 'proj-teletechnika-bb',
    category: 'teletechnika',
    categoryTag: 'Teletechnika i Bezpieczeństwo',
    location: 'Bielsko-Biała',
    title: 'Szafa RACK, sieć strukturalna LAN oraz monitoring CCTV IP',
    summary:
      'Uporządkowana infrastruktura niskoprądowa: szafa teletechniczna 19", punkty dostępowe Wi-Fi, system alarmowy SSWiN oraz kamery zewnętrzne PoE.',
    details: [
      'Okablowanie strukturalne CAT6 z krosowaniem w szafie RACK',
      'System kamer IP z rejestratorem NVR i podglądem na telefonie',
      'Centrala alarmowa z czujkami ruchu i kontaktronami okiennymi',
      'Zasilanie awaryjne UPS dla kluczowych urządzeń sieciowych',
    ],
    image: '/images/realizacja-teletechnika.jpg',
  },
  {
    id: 'proj-pomiary-czechowice',
    category: 'rozdzielnice',
    categoryTag: 'Modernizacja i Pomiary SEP',
    location: 'Czechowice-Dziedzice',
    title: 'Wymiana starej tablicy bezpiecznikowej i 5-letni przegląd instalacji',
    summary:
      'Zastąpienie wyeksploatowanej tablicy topikowej nowoczesną rozdzielnicą modułową wraz z pełnymi pomiarami ochronnymi budynku.',
    details: [
      'Demontaż starej tablicy i uporządkowanie przewodów zasilających',
      'Montaż nowoczesnych zabezpieczeń nadprądowych i RCD',
      'Badanie rezystancji izolacji oraz impedancji pętli zwarcia',
      'Wystawienie kompletnego protokołu dla właściciela i ubezpieczyciela',
    ],
    image: '/images/realizacja-pomiary.jpg',
  },
  {
    id: 'proj-hala-powiat',
    category: 'teletechnika',
    categoryTag: 'Kompensacja i Przemysł',
    location: 'Powiat bielski',
    title: 'Kompensacja mocy biernej, trasy kablowe i zasilanie 400V w obiekcie firmowym',
    summary:
      'Dobór i montaż układu kompensacji mocy biernej eliminującego opłaty na fakturze za prąd oraz rozbudowa zasilania 400V i oświetlenia LED w hali.',
    details: [
      'Analiza faktur za energię i pomiary analizatorem jakości zasilania',
      'Montaż i uruchomienie układu kompensacji mocy biernej',
      'Ocynkowane trasy kablowe oraz obwody trójfazowe 400V pod maszyny',
      'Energooszczędne oświetlenie LED i pomiary ochrony przeciwporażeniowej',
    ],
    image: '/images/realizacja-przemysl.jpg',
  },
  {
    id: 'proj-modernizacja-mieszkanie',
    category: 'domy',
    categoryTag: 'Remont Generalny',
    location: 'Bielsko-Biała',
    title: 'Wymiana instalacji aluminiowej na miedzianą w mieszkaniu 68 m²',
    summary:
      'Kompletna wymiana okablowania z wydzieleniem dedykowanych obwodów pod płytę indukcyjną, piekarnik, zmywarkę i klimatyzację.',
    details: [
      'Nowe okablowanie miedziane 3- i 5-żyłowe prowadzone bezpuszkowo',
      'Zasilanie trójfazowe pod płytę indukcyjną z podbiciem gwarancji',
      'Nowa podtynkowa rozdzielnica mieszkaniowa i okablowanie RTV/LAN',
      'Pomiary powykonawcze i dokumentacja fotograficzna tras przewodów',
    ],
    image: '/images/realizacja-dom.jpg',
  },
]

const processSteps = [
  {
    step: '01',
    title: 'Kontakt i konsultacja',
    desc: 'Rozmawiamy o Twoich potrzebach, analizujemy projekt budowlany lub omawiamy problem telefonicznie.',
  },
  {
    step: '02',
    title: 'Oględziny i darmowa wycena',
    desc: 'Spotykamy się na miejscu inwestycji, doradzamy optymalne rozwiązania i przedstawiamy jasny, uczciwy kosztorys.',
  },
  {
    step: '03',
    title: 'Dobór materiałów i realizacja',
    desc: 'Pracujemy na sprawdzonym osprzęcie i kablach certyfikowanych producentów, dbając o estetykę oraz porządek.',
  },
  {
    step: '04',
    title: 'Uruchomienie i pomiary SEP',
    desc: 'Konfigurujemy zamontowane urządzenia i sprawdzamy każdy obwód profesjonalnymi miernikami instalacyjnymi.',
  },
  {
    step: '05',
    title: 'Protokół, odbiór i gwarancja',
    desc: 'Przekazujemy dokumentację techniczną, protokoły pomiarowe oraz pełną gwarancję i wsparcie serwisowe.',
  },
]

const reviewsData = [
  {
    name: 'n. szcz',
    initial: 'N',
    date: '3 miesiące temu',
    source: 'Google Maps',
    stars: 5,
    text: 'Bardzo dobry fachowiec. Bardzo kompetentny w tym co robi. Dokładnie wszystko tłumaczy co będzie wykonywane krok po kroku. Jestem bardzo zadowolona z Pana usług i będę polecać.',
    tags: ['Atrakcyjna cena', 'Montaż', 'Instalacja oświetlenia', 'Gniazdka i przełączniki'],
  },
  {
    name: 'Queetro',
    initial: 'Q',
    date: '4 miesiące temu',
    source: 'Google Maps',
    stars: 5,
    text: 'Szybko fachowo i bez naciągania. Gość tłumaczy co robi i jakie są konsekwencje jeżeli temat się oleje. Polecam',
    tags: ['Szybki czas reakcji', 'Fachowe doradztwo', 'Bez naciągania', 'Uczciwa wycena'],
  },
]

const faqs = [
  {
    q: 'Jak wygląda wycena instalacji elektrycznej i dlaczego nie podajecie sztywnego cennika?',
    a: 'Każdy budynek, mieszkanie czy lokal użytkowy ma inną specyfikę, układ ścian oraz zapotrzebowanie na obwody i automatykę. Zamiast sztywnych widełek, które bywają mylące, oferujemy bezpłatną konsultację i oględziny — po rozmowie przedstawiamy konkretny, przejrzysty kosztorys bez ukrytych dopłat.',
  },
  {
    q: 'Czy posiadacie uprawnienia SEP i wystawiacie protokoły do odbioru budynku?',
    a: 'Tak. Posiadamy aktualne świadectwa kwalifikacyjne SEP (Eksploatacja oraz Dozór). Wykonujemy pomiary odbiorcze i okresowe 5-letnie oraz wystawiamy oficjalne protokoły wymagane przez Nadzór Budowlany, dostawców energii (np. Tauron) oraz firmy ubezpieczeniowe.',
  },
  {
    q: 'Czy podczas jednej realizacji wykonacie zarówno elektrykę, jak i alarm, kamery oraz sieć LAN?',
    a: 'Tak — obsługujemy inwestycje kompleksowo „od A do Z”. W ramach jednego zlecenia układamy instalację silnoprądową, składamy rozdzielnicę, a także wykonujemy okablowanie i montaż monitoringu CCTV, systemu alarmowego SSWiN, sieci LAN/Wi-Fi, wideodomofonu oraz automatyki Smart Home.',
  },
  {
    q: 'Na jakim obszarze realizujecie zlecenia?',
    a: 'Siedziba firmy KD-ELECTRO znajduje się w Bielsku-Białej (ul. Młyńska 49 lok. 5). Realizujemy zlecenia na terenie całego Bielska-Białej, powiatu bielskiego (m.in. Czechowice-Dziedzice, Jaworze, Szczyrk, Jasienica, Kozy, Wilkowice) oraz w miastach ościennych jak Żywiec, Skoczów, Cieszyn, Pszczyna i na terenie województwa śląskiego.',
  },
  {
    q: 'Czym jest kompensacja mocy biernej i kiedy warto ją wykonać?',
    a: 'Kompensacja mocy biernej polega na montażu odpowiednio dobranej baterii kondensatorów, dławików lub nowoczesnego kompensatora SVG, aby zlikwidować opłaty za ponadnormatywny pobór energii biernej (indukcyjnej lub pojemnościowej). W firmach, lokalach usługowych oraz przy instalacjach fotowoltaicznych inwestycja ta zazwyczaj zwraca się w ciągu kilku–kilkunastu miesięcy dzięki niższym rachunkom za prąd.',
  },
  {
    q: 'Czy podłączacie płyty indukcyjne z wpisem do karty gwarancyjnej producenta?',
    a: 'Oczywiście. Sprawdzamy stan obwodu zasilającego, prawidłowo podłączamy płytę indukcyjną (230V lub 400V) i potwierdzamy montaż pieczątką wraz z numerem uprawnień SEP, co jest wymagane do zachowania gwarancji producenta sprzętu AGD.',
  },
]

const servicedCities = [
  'Bielsko-Biała',
  'Czechowice-Dziedzice',
  'Jaworze',
  'Szczyrk',
  'Wilkowice',
  'Bystra',
  'Jasienica',
  'Kozy',
  'Żywiec',
  'Skoczów',
  'Cieszyn',
  'Pszczyna',
]

const CURRENT_YEAR = new Date().getFullYear()

function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [serviceFilter, setServiceFilter] = useState<ServiceCategory>('all')
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all')
  const [activeServiceModal, setActiveServiceModal] = useState<ServiceItem | null>(null)
  const [activeProjectModal, setActiveProjectModal] = useState<ProjectItem | null>(null)
  const [selectedFormService, setSelectedFormService] = useState('')
  const [phoneValue, setPhoneValue] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [formSent, setFormSent] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fallbackMailto, setFallbackMailto] = useState<string>(
    `mailto:${CONTACT_EMAIL}?subject=Zapytanie%20o%20wycen%C4%99%20KD-ELECTRO`
  )
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const submittingRef = useRef(false)

  useEffect(() => {
    const anyModalOpen = Boolean(activeServiceModal || activeProjectModal || privacyOpen)
    if (!anyModalOpen && !mobileOpen) {
      return
    }

    if (anyModalOpen) {
      document.body.style.overflow = 'hidden'
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveServiceModal(null)
        setActiveProjectModal(null)
        setPrivacyOpen(false)
        setMobileOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeServiceModal, activeProjectModal, privacyOpen, mobileOpen])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
          }
        }),
      { threshold: 0.08 }
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [serviceFilter, projectFilter])

  const filteredServices = useMemo(
    () => (serviceFilter === 'all' ? services : services.filter((s) => s.category === serviceFilter)),
    [serviceFilter]
  )

  const filteredProjects = useMemo(
    () => (projectFilter === 'all' ? projects : projects.filter((p) => p.category === projectFilter)),
    [projectFilter]
  )

  const handleAskForService = (serviceTitle: string) => {
    setSelectedFormService(serviceTitle)
    setActiveServiceModal(null)
    const contactEl = document.getElementById('kontakt')
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    // Synchronous lock prevents duplicate requests on rapid double-click or Enter spam
    if (submittingRef.current) {
      return
    }

    const form = event.currentTarget
    const fields = extractContactFields(new FormData(form))

    if (fields.honey && fields.honey.trim() !== '') {
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)
    setFormError(null)
    setFallbackMailto(buildMailtoHref(fields, CONTACT_EMAIL))

    try {
      await submitContactForm(fields, CONTACT_EMAIL)
      setFormSent(true)
      form.reset()
      setPhoneValue('')
      setSelectedFormService('')
    } catch (error) {
      if (error instanceof ContactValidationError) {
        setFormError(error.message)
      } else {
        setFormError(
          `Nie udało się wysłać zgłoszenia automatycznie. Zadzwoń pod +48 502 424 435 lub wyślij wiadomość bezpośrednio na ${CONTACT_EMAIL}.`
        )
      }
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className="site-shell">
      {/* Top Corporate Bar */}
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-bar-left">
            <a
              href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7"
              target="_blank"
              rel="noopener noreferrer"
              className="top-bar-item"
            >
              <Icon name="map-pin" size={14} />
              <span>ul. Młyńska 49 lok. 5, 43-300 Bielsko-Biała</span>
            </a>
            <span className="top-bar-sep" />
            <span className="top-bar-item">
              <Icon name="clock" size={14} />
              <span>Pon–Pt: 07:00–16:00</span>
            </span>
            <span className="top-bar-emergency">
              <i className="pulse-dot-sm" /> Uprawnienia SEP E+D
            </span>
          </div>
          <div className="top-bar-right">
            <a
              href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7"
              target="_blank"
              rel="noopener noreferrer"
              className="top-bar-rating"
            >
              <span className="top-stars">★★★★★</span>
              <span>5.0 Google Maps</span>
            </a>
            <span className="top-bar-sep" />
            <a href={`mailto:${CONTACT_EMAIL}`} className="top-bar-item">
              <Icon name="mail" size={14} />
              <span>{CONTACT_EMAIL}</span>
            </a>
            <span className="top-bar-sep" />
            <a href="tel:+48502424435" className="top-bar-phone">
              <Icon name="phone" size={14} />
              <span>+48 502 424 435</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="site-header">
        <nav className="nav container" aria-label="Główna nawigacja">
          <a className="brand" href="#top" aria-label="KD-ELECTRO Krystian Dudek - strona główna">
            <span className="brand-mark">
              <img src="/favicon.svg" alt="KD-ELECTRO logo" width="28" height="28" />
            </span>
            <span className="brand-text">
              <strong>
                KD-<span>ELECTRO</span>
              </strong>
              <small>Krystian Dudek • Usługi Elektryczne</small>
            </span>
          </a>

          <button
            className="menu-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Zamknij menu' : 'Otwórz menu'}
            aria-expanded={mobileOpen}
          >
            <Icon name={mobileOpen ? 'x' : 'menu'} size={24} />
          </button>

          <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
            <a href="#o-nas" onClick={() => setMobileOpen(false)}>
              O firmie
            </a>
            <a href="#oferta" onClick={() => setMobileOpen(false)}>
              Oferta
            </a>
            <a href="#realizacje" onClick={() => setMobileOpen(false)}>
              Realizacje
            </a>
            <a href="#wspolpraca" onClick={() => setMobileOpen(false)}>
              Współpraca
            </a>
            <a href="#opinie" onClick={() => setMobileOpen(false)}>
              Opinie
            </a>
            <a href="#faq" onClick={() => setMobileOpen(false)}>
              FAQ
            </a>
            <a href="#kontakt" onClick={() => setMobileOpen(false)}>
              Kontakt
            </a>
            <div className="nav-cta-group">
              <a className="nav-call" href="tel:+48502424435">
                <Icon name="phone" size={15} /> 502 424 435
              </a>
              <a
                className="button button-primary nav-quote-btn"
                href="#kontakt"
                onClick={() => setMobileOpen(false)}
              >
                Darmowa wycena
              </a>
            </div>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-bg-grid" />
          <div className="hero-glow glow-one" />
          <div className="hero-glow glow-two" />

          <div className="container hero-layout">
            <div className="hero-copy reveal is-visible">
              <div className="hero-domains">
                <span>Instalacje elektryczne</span>
                <i>•</i>
                <span>Kompensacja mocy biernej</span>
                <i>•</i>
                <span>Pomiary SEP</span>
                <i>•</i>
                <span>Smart Home i teletechnika</span>
              </div>

              <h1>
                Kompleksowe instalacje elektryczne <em>od A do Z.</em>
              </h1>

              <p className="hero-lede">
                Szukasz zaufanego elektryka w <strong>Bielsku (Bielsko-Biała) lub na Śląsku</strong>?
                Projektujemy, wykonujemy i modernizujemy instalacje silno- oraz niskoprądowe dla domów
                jednorodzinnych, mieszkań i firm — od rozdzielnicy po kompensację mocy biernej i pomiary SEP.
              </p>

              <div className="hero-actions">
                <a className="button button-primary" href="#kontakt">
                  Zamów bezpłatną wycenę <Icon name="arrow" size={17} />
                </a>
                <a className="button button-ghost" href="#oferta">
                  Poznaj pełną ofertę <Icon name="chevron" size={16} />
                </a>
              </div>

              <div className="hero-quick-bar">
                <a href="tel:+48502424435" className="hero-direct-call">
                  <span className="call-icon-wrap">
                    <Icon name="phone" size={18} />
                  </span>
                  <div>
                    <small>Szybki kontakt i bezpłatne wyceny</small>
                    <strong>+48 502 424 435</strong>
                  </div>
                </a>
                <div className="hero-trust-badges">
                  <span>
                    <Icon name="shield" size={17} /> Uprawnienia SEP E+D
                  </span>
                  <span>
                    <Icon name="file-check" size={17} /> Protokoły odbiorcze
                  </span>
                  <span>
                    <Icon name="check" size={17} /> Gwarancja jakości
                  </span>
                </div>
              </div>
            </div>

            <div className="hero-media reveal reveal-delay is-visible">
              <div className="hero-photo-frame">
                <img
                  src="/images/hero-rozdzielnica.jpg"
                  alt="Nowoczesna rozdzielnica elektryczna wykonana przez KD-ELECTRO Bielsko-Biała"
                />
                <div className="hero-photo-overlay" />
                <div className="hero-badge-top">
                  <img src="/favicon.svg" alt="" width="20" height="20" />
                  <span>KD-ELECTRO • BIELSKO-BIAŁA</span>
                </div>
                <a
                  href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-badge-bottom"
                >
                  <div className="hero-rating-score">5.0</div>
                  <div>
                    <div className="hero-rating-stars">★★★★★</div>
                    <small>100% pozytywnych opinii w Google Maps</small>
                  </div>
                  <Icon name="arrow" size={16} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Key Pillars Strip */}
        <section className="pillars-strip" aria-label="Atuty firmy KD-ELECTRO">
          <div className="container pillars-grid">
            <div className="pillar-item">
              <span className="pillar-icon">
                <Icon name="bolt" size={22} />
              </span>
              <div>
                <strong>Obsługa inwestycji od A do Z</strong>
                <p>Elektryka, rozdzielnica, oświetlenie, alarm, monitoring i sieć LAN w rękach jednego wykonawcy.</p>
              </div>
            </div>
            <div className="pillar-item">
              <span className="pillar-icon">
                <Icon name="shield" size={22} />
              </span>
              <div>
                <strong>Uprawnienia SEP i pomiary</strong>
                <p>Prace zgodne z normą PN-HD 60364 oraz kompletne protokoły pomiarowe do odbiorów i ubezpieczeń.</p>
              </div>
            </div>
            <div className="pillar-item">
              <span className="pillar-icon">
                <Icon name="users" size={22} />
              </span>
              <div>
                <strong>Osobisty nadzór i uczciwość</strong>
                <p>Dokładnie tłumaczymy każdy etap prac krok po kroku. Jasna wycena po oględzinach — bez naciągania.</p>
              </div>
            </div>
            <div className="pillar-item">
              <span className="pillar-icon">
                <Icon name="gauge" size={22} />
              </span>
              <div>
                <strong>Kompensacja mocy biernej</strong>
                <p>Audyt faktur, dobór i montaż układów eliminujących opłaty za energię bierną w firmach i przy PV.</p>
              </div>
            </div>
          </div>
        </section>

        {/* About Company Section ("O firmie") */}
        <section className="section about-section" id="o-nas">
          <div className="container about-layout">
            <div className="about-visual reveal">
              <div className="about-main-photo">
                <img
                  src="/images/realizacja-pomiary.jpg"
                  alt="Pomiary i diagnostyka instalacji elektrycznych KD-ELECTRO"
                  loading="lazy"
                />
              </div>
              <div className="about-logo-card">
                <img src="/logo.svg" alt="Pełny logotyp KD-ELECTRO Krystian Dudek" className="about-full-logo" />
                <div className="about-logo-caption">
                  <span>NIP: 5472261437</span>
                  <span>•</span>
                  <span>Bielsko-Biała</span>
                </div>
              </div>
            </div>

            <div className="about-copy reveal reveal-delay">
              <p className="eyebrow">
                O firmie <span>/ Kim jesteśmy</span>
              </p>
              <h2>
                Solidne wykonawstwo, <em>rzetelne doradztwo</em> i bezpieczeństwo na lata.
              </h2>
              <p className="about-lead">
                <strong>KD-ELECTRO Krystian Dudek</strong> to doświadczony elektryk i firma
                elektroinstalacyjna z siedzibą w Bielsku-Białej (Bielsko i cały powiat bielski), stworzona z
                myślą o inwestorach, którzy oczekują technicznej precyzji, terminowości i partnerskiego podejścia.
              </p>
              <p className="about-body">
                Realizujemy zarówno kompleksowe instalacje w nowo powstających domach jednorodzinnych i
                mieszkaniach, jak i modernizacje rozdzielnic, systemy niskoprądowe, pomiary okresowe SEP oraz
                instalacje w obiektach firmowych. Korzystamy wyłącznie ze sprawdzonej aparatury, profesjonalnych
                narzędzi oraz certyfikowanych mierników. Każde rozwiązanie tłumaczymy prostym językiem, wskazując
                najbezpieczniejsze i najbardziej opłacalne opcje.
              </p>

              <div className="sectors-grid">
                <div className="sector-box">
                  <Icon name="home" size={20} />
                  <strong>Domy i mieszkania</strong>
                  <small>Stany surowe, deweloperskie, generalne remonty i Smart Home</small>
                </div>
                <div className="sector-box">
                  <Icon name="building" size={20} />
                  <strong>Firmy i lokale</strong>
                  <small>Biura, sklepy, gabinety, warsztaty, trasy kablowe i obwody 400V</small>
                </div>
                <div className="sector-box">
                  <Icon name="file-check" size={20} />
                  <strong>Odbiory i optymalizacja</strong>
                  <small>Pomiary odbiorcze, przeglądy 5-letnie SEP i kompensacja mocy biernej</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Offer / Services Section ("Nasza Oferta") */}
        <section className="section services-section" id="oferta">
          <div className="container">
            <div className="section-heading reveal">
              <div>
                <p className="eyebrow">
                  Czym się zajmujemy <span>/ Kompleksowa oferta</span>
                </p>
                <h2>
                  Instalacje silno- i niskoprądowe <em>w jednym miejscu.</em>
                </h2>
              </div>
              <p className="heading-copy">
                Od przyłącza i rozdzielnicy głównej, przez inteligentne oświetlenie, alarm i monitoring, aż po
                pomiary odbiorcze SEP z kompletem dokumentów.
              </p>
            </div>

            <div className="filter-tabs reveal" role="tablist" aria-label="Kategorie usług">
              <button
                type="button"
                className={serviceFilter === 'all' ? 'active' : ''}
                onClick={() => setServiceFilter('all')}
              >
                Wszystkie usługi ({services.length})
              </button>
              <button
                type="button"
                className={serviceFilter === 'dom' ? 'active' : ''}
                onClick={() => setServiceFilter('dom')}
              >
                Dom i Rozdzielnice
              </button>
              <button
                type="button"
                className={serviceFilter === 'teletechnika' ? 'active' : ''}
                onClick={() => setServiceFilter('teletechnika')}
              >
                Smart Home, Alarmy i Teletechnika
              </button>
              <button
                type="button"
                className={serviceFilter === 'przemysl' ? 'active' : ''}
                onClick={() => setServiceFilter('przemysl')}
              >
                Pomiary SEP, Kompensacja i Firmy
              </button>
            </div>

            <div className="offer-grid">
              {filteredServices.map((service) => (
                <article className="offer-card reveal is-visible" key={service.id}>
                  <div className="offer-card-top">
                    <span className="offer-icon">
                      <Icon name={service.icon} size={23} />
                    </span>
                    <span className="offer-category">{service.categoryLabel}</span>
                  </div>

                  <h3>{service.title}</h3>
                  <p className="offer-desc">{service.shortDesc}</p>

                  <ul className="offer-scope-list">
                    {service.scope.map((item) => (
                      <li key={item}>
                        <Icon name="check" size={14} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="offer-card-actions">
                    <button
                      type="button"
                      className="offer-details-btn"
                      onClick={() => setActiveServiceModal(service)}
                    >
                      Szczegóły zakresu
                    </button>
                    <button
                      type="button"
                      className="offer-quote-btn"
                      onClick={() => handleAskForService(service.title)}
                    >
                      Wycena <Icon name="arrow" size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Portfolio / Realizacje Section ("Zobacz nasze realizacje") */}
        <section className="section projects-section" id="realizacje">
          <div className="container">
            <div className="section-heading reveal">
              <div>
                <p className="eyebrow">
                  Portfolio prac <span>/ Zobacz nasze realizacje</span>
                </p>
                <h2>
                  Przykładowe realizacje <em>i standard wykonania.</em>
                </h2>
              </div>
              <p className="heading-copy">
                Estetycznie ułożone trasy przewodów, uporządkowane rozdzielnice i dokładne pomiary — zobacz, jak
                realizujemy zlecenia w Bielsku-Białej i regionie.
              </p>
            </div>

            <div className="filter-tabs reveal" role="tablist" aria-label="Kategorie realizacji">
              <button
                type="button"
                className={projectFilter === 'all' ? 'active' : ''}
                onClick={() => setProjectFilter('all')}
              >
                Wszystkie realizacje
              </button>
              <button
                type="button"
                className={projectFilter === 'rozdzielnice' ? 'active' : ''}
                onClick={() => setProjectFilter('rozdzielnice')}
              >
                Rozdzielnice i Pomiary SEP
              </button>
              <button
                type="button"
                className={projectFilter === 'domy' ? 'active' : ''}
                onClick={() => setProjectFilter('domy')}
              >
                Domy, Remonty i Smart Home
              </button>
              <button
                type="button"
                className={projectFilter === 'teletechnika' ? 'active' : ''}
                onClick={() => setProjectFilter('teletechnika')}
              >
                Teletechnika, Alarmy i Firmy
              </button>
            </div>

            <div className="projects-grid">
              {filteredProjects.map((project) => (
                <article
                  className="project-card reveal is-visible"
                  key={project.id}
                  onClick={() => setActiveProjectModal(project)}
                >
                  <div className="project-image-wrap">
                    <img src={project.image} alt={project.title} loading="lazy" />
                    <span className="project-tag">{project.categoryTag}</span>
                    <span className="project-location">
                      <Icon name="map-pin" size={12} /> {project.location}
                    </span>
                  </div>
                  <div className="project-body">
                    <h3>{project.title}</h3>
                    <p>{project.summary}</p>
                    <div className="project-footer">
                      <span>Zakres: {project.details.length} etapy prac</span>
                      <span className="project-more">
                        Zobacz opis <Icon name="arrow" size={14} />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Process & Individual Quote Banner ("Jak pracujemy") */}
        <section className="section process-section" id="wspolpraca">
          <div className="container">
            <div className="section-heading reveal">
              <div>
                <p className="eyebrow">
                  Standard obsługi <span>/ Współpraca krok po kroku</span>
                </p>
                <h2>
                  Od projektu i doradztwa <em>po protokół odbioru.</em>
                </h2>
              </div>
              <p className="heading-copy">
                Każdą inwestycję wyceniamy indywidualnie i prowadzimy w sposób uporządkowany — wiesz dokładnie,
                co, kiedy i za ile zostanie wykonane.
              </p>
            </div>

            <div className="process-grid">
              {processSteps.map((item) => (
                <div className="process-step reveal" key={item.step}>
                  <div className="process-number">{item.step}</div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="cta-banner reveal">
              <div className="cta-banner-copy">
                <span className="cta-eyebrow">
                  <Icon name="spark" size={14} /> Indywidualna, niezobowiązująca wycena
                </span>
                <h3>Budujesz dom, planujesz remont lub potrzebujesz przeglądu elektrycznego?</h3>
                <p>
                  Skontaktuj się bezpośrednio z właścicielem. Doradzimy optymalne rozwiązania techniczne i
                  przygotujemy rzetelną ofertę dopasowaną do Twojej inwestycji.
                </p>
              </div>
              <div className="cta-banner-actions">
                <a href="tel:+48502424435" className="button button-primary">
                  <Icon name="phone" size={16} /> Zadzwoń: +48 502 424 435
                </a>
                <a href="#kontakt" className="button button-ghost">
                  Napisz wiadomość <Icon name="arrow" size={16} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Google Maps Reviews Section */}
        <section className="section reviews-section" id="opinie">
          <div className="container">
            <div className="section-heading reveal">
              <div>
                <p className="eyebrow">
                  Referencje i zaufanie <span>/ Opinie Google Maps</span>
                </p>
                <h2>
                  Co mówią klienci <em>o współpracy z KD-ELECTRO.</em>
                </h2>
              </div>

              <div className="reviews-summary-badge">
                <div className="badge-score">
                  <strong>5.0</strong>
                  <div className="stars" aria-label="Średnia ocena 5.0 na 5">
                    {[...Array(5)].map((_, i) => (
                      <Icon key={i} name="star" size={17} fill="currentColor" />
                    ))}
                  </div>
                </div>
                <div className="badge-meta">
                  <span>Średnia ocen 5.0 / 5 w Google</span>
                  <small>Zweryfikowane opinie klientów z regionu</small>
                </div>
                <a
                  className="button button-ghost review-gmaps-btn"
                  href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="map-pin" size={14} /> Wizytówka Google Maps
                </a>
              </div>
            </div>

            <div className="reviews-grid">
              {reviewsData.map((review, idx) => (
                <article className={`review-card reveal reveal-delay-${idx + 1}`} key={review.name}>
                  <div className="review-card-head">
                    <div className="reviewer-avatar">{review.initial}</div>
                    <div className="reviewer-info">
                      <strong>{review.name}</strong>
                      <small>
                        {review.source} • {review.date}
                      </small>
                    </div>
                    <div className="review-stars" aria-label="Ocena 5 na 5">
                      {[...Array(review.stars)].map((_, i) => (
                        <Icon key={i} name="star" size={15} fill="currentColor" />
                      ))}
                    </div>
                  </div>
                  <p className="review-quote">„{review.text}”</p>
                  <div className="review-tags">
                    {review.tags.map((tag) => (
                      <span key={tag} className="review-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="reviews-footer-note reveal">
              <span className="note-line" />
              <p>
                Korzystałeś już z naszych usług lub chcesz sprawdzić opinie na żywo?{' '}
                <a
                  href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Otwórz profil KD-ELECTRO na Mapach Google <Icon name="arrow" size={14} />
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="section faq-section" id="faq">
          <div className="container faq-layout">
            <div className="faq-intro reveal">
              <p className="eyebrow">
                Baza wiedzy <span>/ FAQ</span>
              </p>
              <h2>
                Najczęściej zadawane <em>pytania.</em>
              </h2>
              <p>
                Masz inne pytanie techniczne lub potrzebujesz pilnej porady elektryka? Zadzwoń bezpośrednio —
                chętnie odpowiemy i doradzimy.
              </p>
              <a href="tel:+48502424435" className="faq-call-box">
                <Icon name="phone" size={19} />
                <div>
                  <small>Konsultacja telefoniczna</small>
                  <strong>+48 502 424 435</strong>
                </div>
              </a>
            </div>

            <div className="faq-list reveal reveal-delay">
              {faqs.map((item, index) => {
                const isOpen = openFaq === index
                return (
                  <div className={`faq-item ${isOpen ? 'open' : ''}`} key={item.q}>
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      aria-expanded={isOpen}
                    >
                      <span>{item.q}</span>
                      <span className="faq-chevron">
                        <Icon name="chevron" size={18} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="faq-answer">
                        <p>{item.a}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Contact & Coverage Area Section */}
        <section className="contact-section" id="kontakt">
          <div className="container contact-layout">
            <div className="contact-copy reveal">
              <p className="eyebrow">
                Skontaktuj się z nami <span>/ Wycena i serwis</span>
              </p>
              <h2>
                Porozmawiajmy <em>o Twojej instalacji.</em>
              </h2>
              <p>
                Zadzwoń bezpośrednio lub opisz krótko zakres prac w formularzu. Odpowiadamy sprawnie i
                przygotowujemy darmową wycenę dla klientów indywidualnych oraz firm.
              </p>

              <div className="contact-cards">
                <a className="contact-info-card highlight" href="tel:+48502424435">
                  <span className="contact-card-icon">
                    <Icon name="phone" size={20} />
                  </span>
                  <div>
                    <small>Telefon bezpośredni (Bielsko-Biała i Śląsk)</small>
                    <strong>+48 502 424 435</strong>
                  </div>
                </a>

                <a className="contact-info-card" href={`mailto:${CONTACT_EMAIL}`}>
                  <span className="contact-card-icon">
                    <Icon name="mail" size={20} />
                  </span>
                  <div>
                    <small>Adres e-mail (projekty i zapytania)</small>
                    <strong>{CONTACT_EMAIL}</strong>
                  </div>
                </a>

                <div className="contact-info-card">
                  <span className="contact-card-icon">
                    <Icon name="map-pin" size={20} />
                  </span>
                  <div>
                    <small>Siedziba firmy</small>
                    <strong>ul. Młyńska 49 lok. 5, 43-300 Bielsko-Biała</strong>
                    <span className="card-sub">
                      KD-ELECTRO Krystian Dudek • NIP: 5472261437 • REGON: 545272430
                    </span>
                  </div>
                </div>

                <div className="contact-info-card">
                  <span className="contact-card-icon">
                    <Icon name="clock" size={20} />
                  </span>
                  <div>
                    <small>Godziny otwarcia biura i prac</small>
                    <strong>Poniedziałek — Piątek: 07:00 — 16:00</strong>
                    <span className="card-sub">Instalacje elektryczne, pomiary SEP i kompensacja mocy biernej</span>
                  </div>
                </div>
              </div>

              <div className="coverage-block">
                <p className="coverage-title">Elektryk Bielsko, Bielsko-Biała i województwo śląskie — obszar działania:</p>
                <div className="cities-pills">
                  {servicedCities.map((city) => (
                    <span key={city}>{city}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="contact-right">
              <form className="contact-form reveal reveal-delay" onSubmit={handleFormSubmit}>
                <input
                  type="text"
                  name="_honey"
                  tabIndex={-1}
                  autoComplete="off"
                  className="form-honeypot"
                  aria-hidden="true"
                />
                {formSent ? (
                  <div className="form-success">
                    <span>
                      <Icon name="check" size={26} />
                    </span>
                    <h3>Zapytanie zostało wysłane!</h3>
                    <p>
                      Dziękujemy za wiadomość — zgłoszenie trafiło na adres{' '}
                      <strong>{CONTACT_EMAIL}</strong>. Skontaktujemy się z Tobą najszybciej jak to możliwe.
                      W pilnych sprawach zadzwoń pod numer <strong>+48 502 424 435</strong>.
                    </p>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        setFormSent(false)
                        setFormError(null)
                      }}
                    >
                      Wyślij kolejne zapytanie <Icon name="arrow" size={15} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="form-header">
                      <h3>Formularz bezpłatnej wyceny</h3>
                      <p>Wypełnij krótkie zgłoszenie — oddzwonimy z konkretami.</p>
                    </div>

                    <div className="form-row">
                      <label>
                        Imię i nazwisko / Firma
                        <input required name="name" type="text" placeholder="Np. Jan Kowalski" />
                      </label>
                      <label>
                        Numer telefonu
                        <div className="phone-input-group">
                          <span className="phone-prefix" aria-hidden="true">
                            +48
                          </span>
                          <input
                            required
                            name="phone"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel-national"
                            maxLength={11}
                            placeholder="500 000 000"
                            value={phoneValue}
                            onChange={(e) => setPhoneValue(sanitizePolishPhoneInput(e.target.value))}
                          />
                        </div>
                      </label>
                    </div>

                    <div className="form-row">
                      <label>
                        Miejscowość inwestycji
                        <input name="city" type="text" placeholder="Np. Bielsko-Biała, Jaworze..." />
                      </label>
                      <label>
                        Rodzaj obiektu
                        <select name="objectType" defaultValue="Dom jednorodzinny">
                          <option>Dom jednorodzinny</option>
                          <option>Mieszkanie</option>
                          <option>Firma / Biuro / Lokal usługowy</option>
                          <option>Hala / Obiekt przemysłowy</option>
                          <option>Wspólnota / Inny obiekt</option>
                        </select>
                      </label>
                    </div>

                    <label>
                      Zakres usług
                      <select
                        name="service"
                        value={selectedFormService}
                        onChange={(e) => setSelectedFormService(e.target.value)}
                      >
                        <option value="">Wybierz interesującą Cię usługę</option>
                        {services.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                        <option value="Kompleksowa obsługa kilku instalacji">
                          Kompleksowa obsługa kilku instalacji (od A do Z)
                        </option>
                        <option value="Inne zapytanie / Konsultacja">Inne zapytanie / Konsultacja</option>
                      </select>
                    </label>

                    <label>
                      Opis zlecenia
                      <textarea
                        name="message"
                        rows={4}
                        placeholder="Napisz krótko, czego dotyczy zlecenie (np. metraż, etap budowy, potrzebny termin lub opis usterki)..."
                      />
                    </label>

                    <label className="form-consent">
                      <input type="checkbox" required />
                      <span>
                        Zapoznałem(-am) się z{' '}
                        <button
                          type="button"
                          className="inline-link-btn"
                          onClick={() => setPrivacyOpen(true)}
                        >
                          Polityką prywatności (RODO)
                        </button>{' '}
                        i wyrażam zgodę na kontakt telefoniczny lub mailowy w celu obsługi tego zapytania
                        (art. 398 PKE).
                      </span>
                    </label>

                    {formError && (
                      <div className="form-error" role="alert">
                        <p>{formError}</p>
                        <a href={fallbackMailto}>Otwórz program pocztowy ({CONTACT_EMAIL})</a>
                      </div>
                    )}

                    <button
                      className="button button-primary submit-button"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Wysyłanie zapytania...' : 'Wyślij zapytanie o wycenę'}{' '}
                      {!isSubmitting && <Icon name="arrow" size={17} />}
                    </button>
                  </>
                )}
              </form>

              <div className="map-card reveal">
                <div className="map-info">
                  <div className="map-badge">
                    <Icon name="map-pin" size={20} />
                  </div>
                  <div>
                    <strong>KD-ELECTRO Krystian Dudek — Google Maps</strong>
                    <p>ul. Młyńska 49 lok. 5, 43-300 Bielsko-Biała</p>
                    <small>Sprawdź trasę dojazdu, godziny pracy oraz zweryfikowane opinie klientów (5.0 ★)</small>
                  </div>
                </div>
                <a
                  className="button button-ghost map-gmaps-link"
                  href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Otwórz wizytówkę w Google Maps <Icon name="arrow" size={16} />
                </a>
                <div className="map-grid" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Corporate Multi-Column Footer */}
      <footer className="footer">
        <div className="container footer-top">
          <div className="footer-brand-col">
            <a className="brand" href="#top">
              <span className="brand-mark">
                <img src="/favicon.svg" alt="KD-ELECTRO" width="26" height="26" />
              </span>
              <span className="brand-text">
                <strong>
                  KD-<span>ELECTRO</span>
                </strong>
                <small>Krystian Dudek</small>
              </span>
            </a>
            <p className="footer-about">
              Kompleksowe usługi elektroinstalacyjne, rozdzielnice, pomiary SEP, Smart Home, systemy alarmowe i
              teletechniczne dla domów oraz firm w Bielsku-Białej i na Śląsku.
            </p>
            <div className="footer-registry">
              <span>NIP: 5472261437</span>
              <span>•</span>
              <span>REGON: 545272430</span>
            </div>
          </div>

          <div className="footer-col">
            <p className="footer-col-title">Główne usługi</p>
            <div className="footer-links">
              {services
                .filter((s) =>
                  [
                    'instalacje-domowe',
                    'rozdzielnice',
                    'pomiary-sep',
                    'kompensacja-mocy-biernej',
                    'smart-home',
                    'niskopradowe',
                  ].includes(s.id)
                )
                .map((s) => (
                  <a
                    key={s.id}
                    href="#kontakt"
                    onClick={(e) => {
                      e.preventDefault()
                      handleAskForService(s.title)
                    }}
                  >
                    {s.title}
                  </a>
                ))}
            </div>
          </div>

          <div className="footer-col">
            <p className="footer-col-title">Szybki dostęp</p>
            <div className="footer-links">
              <a href="#o-nas">O firmie</a>
              <a href="#oferta">Pełna oferta</a>
              <a href="#realizacje">Nasze realizacje</a>
              <a href="#wspolpraca">Etapy współpracy</a>
              <a href="#opinie">Opinie klientów (5.0 ★)</a>
              <a href="#faq">Pytania i odpowiedzi</a>
              <a
                href="#"
                onClick={(event) => {
                  event.preventDefault()
                  setPrivacyOpen(true)
                }}
              >
                RODO i polityka prywatności
              </a>
            </div>
          </div>

          <div className="footer-col footer-contact-col">
            <p className="footer-col-title">Dane kontaktowe</p>
            <p>
              <strong>KD-ELECTRO Krystian Dudek</strong>
              <br />
              ul. Młyńska 49 lok. 5
              <br />
              43-300 Bielsko-Biała
            </p>
            <p className="footer-contact-direct">
              Tel:{' '}
              <a href="tel:+48502424435">
                <strong>+48 502 424 435</strong>
              </a>
              <br />
              E-mail: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              <br />
              Biuro: Pon–Pt, 07:00–16:00
              <br />
              <span className="footer-emergency">Kompensacja mocy biernej • Pomiary SEP</span>
            </p>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>
            © {CURRENT_YEAR} KD-ELECTRO Krystian Dudek. Wszelkie prawa zastrzeżone. Informacje na stronie nie
            stanowią oferty handlowej w rozumieniu art. 66 § 1 KC.
          </span>
          <a
            href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-gmaps"
          >
            Bielsko-Biała i województwo śląskie • Google Maps 5.0 ★
          </a>
        </div>
      </footer>

      {/* Mobile Floating Quick Call Button */}
      <a href="tel:+48502424435" className="mobile-call-fab" aria-label="Zadzwoń do KD-ELECTRO: 502 424 435">
        <Icon name="phone" size={18} />
        <span>Zadzwoń: 502 424 435</span>
      </a>

      {/* Service Detail Modal */}
      {activeServiceModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setActiveServiceModal(null)}
        >
          <div
            className="detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setActiveServiceModal(null)}
              aria-label="Zamknij"
            >
              <Icon name="x" />
            </button>
            <div className="detail-modal-image">
              <img src={activeServiceModal.image} alt={activeServiceModal.title} />
              <span className="detail-modal-badge">{activeServiceModal.categoryLabel}</span>
            </div>
            <div className="detail-modal-content">
              <h2 id="service-modal-title">{activeServiceModal.title}</h2>
              <p>{activeServiceModal.fullDesc}</p>
              <h4>Zakres wykonywanych prac:</h4>
              <ul className="detail-modal-list">
                {activeServiceModal.scope.map((item) => (
                  <li key={item}>
                    <Icon name="check" size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="detail-modal-actions">
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => handleAskForService(activeServiceModal.title)}
                >
                  Zapytaj o wycenę tej usługi <Icon name="arrow" size={16} />
                </button>
                <a href="tel:+48502424435" className="button button-ghost">
                  <Icon name="phone" size={16} /> +48 502 424 435
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Project / Realizacja Detail Modal */}
      {activeProjectModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setActiveProjectModal(null)}
        >
          <div
            className="detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setActiveProjectModal(null)}
              aria-label="Zamknij"
            >
              <Icon name="x" />
            </button>
            <div className="detail-modal-image">
              <img src={activeProjectModal.image} alt={activeProjectModal.title} />
              <span className="detail-modal-badge">
                {activeProjectModal.categoryTag} • {activeProjectModal.location}
              </span>
            </div>
            <div className="detail-modal-content">
              <h2 id="project-modal-title">{activeProjectModal.title}</h2>
              <p>{activeProjectModal.summary}</p>
              <h4>Zrealizowany zakres techniczny:</h4>
              <ul className="detail-modal-list">
                {activeProjectModal.details.map((item) => (
                  <li key={item}>
                    <Icon name="check" size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="detail-modal-actions">
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => {
                    setActiveProjectModal(null)
                    handleAskForService('Kompleksowa obsługa kilku instalacji')
                  }}
                >
                  Zleć podobną realizację <Icon name="arrow" size={16} />
                </button>
                <button
                  type="button"
                  className="button button-ghost"
                  onClick={() => setActiveProjectModal(null)}
                >
                  Zamknij podgląd
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Privacy / RODO Modal */}
      {privacyOpen && (
        <div className="modal-backdrop" role="presentation" onClick={() => setPrivacyOpen(false)}>
          <div
            className="privacy-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setPrivacyOpen(false)} aria-label="Zamknij">
              <Icon name="x" />
            </button>
            <p className="eyebrow">Informacje prawne • art. 13 RODO & PKE</p>
            <h2 id="privacy-title">RODO i polityka prywatności</h2>
            <p>
              <strong>1. Administrator danych:</strong> <strong>KD-ELECTRO Krystian Dudek</strong>, ul.
              Młyńska 49 lok. 5, 43-300 Bielsko-Biała (NIP: 5472261437, REGON: 545272430). Kontakt: tel.{' '}
              <strong>+48 502 424 435</strong>, e-mail: <strong>{CONTACT_EMAIL}</strong>.
            </p>
            <p>
              <strong>2. Cel, podstawa i dobrowolność:</strong> Dane podane w formularzu lub rozmowie
              telefonicznej (imię/firma, numer telefonu, miejscowość, opis zlecenia) przetwarzane są w celu
              przygotowania wyceny, odpowiedzi na zapytanie oraz zawarcia lub wykonania umowy (art. 6 ust. 1
              lit. b i f RODO), a kontakt zwrotny odbywa się na podstawie zgody (art. 398 PKE). Podanie danych
              jest dobrowolne, lecz niezbędne do odpowiedzi na zapytanie.
            </p>
            <p>
              <strong>3. Odbiorcy danych i okres przechowywania:</strong> Dane nie są sprzedawane ani
              udostępniane w celach marketingowych. W zakresie technicznym mogą być przetwarzane wyłącznie
              przez dostawcę hostingu, poczty e-mail oraz usługę obsługi wysyłki formularza (FormSubmit) w
              celu doręczenia wiadomości do Administratora. Dane przechowujemy przez czas obsługi zapytania lub
              realizacji zlecenia oraz okres wymagany przepisami prawa.
            </p>
            <p>
              <strong>4. Twoje prawa:</strong> Masz prawo dostępu do danych, ich sprostowania, usunięcia,
              ograniczenia przetwarzania, przenoszenia, wniesienia sprzeciwu, cofnięcia zgody w dowolnym
              momencie oraz wniesienia skargi do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193
              Warszawa).
            </p>
            <p>
              <strong>5. Cookies i narzędzia zewnętrzne:</strong> Serwis nie wykorzystuje reklamowych,
              analitycznych ani śledzących plików cookies, dlatego nie wyświetla banera zgody na cookies.
              Strona ładuje jedynie kroje pism Google Fonts oraz zawiera odnośniki do wizytówki w Google Maps.
            </p>
            <div className="privacy-modal-actions">
              <button className="button button-primary" onClick={() => setPrivacyOpen(false)}>
                Rozumiem, zamknij
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
