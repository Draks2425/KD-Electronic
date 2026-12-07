import { useEffect, useMemo, useState, type ReactNode } from 'react'
import './App.css'

type IconName = 'arrow' | 'bolt' | 'building' | 'check' | 'chevron' | 'clock' | 'home' | 'map-pin' | 'menu' | 'panel' | 'phone' | 'shield' | 'spark' | 'smart' | 'star' | 'wrench' | 'x'

function Icon({ name, size = 20, fill = 'none' }: { name: IconName; size?: number; fill?: string }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    bolt: <path d="m13 2-9 12h7l-1 8 9-12h-7z" />,
    building: <><path d="M4 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" /><path d="M2 21h20M8 7h1M13 7h1M8 11h1M13 11h1M8 15h1M13 15h1" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M9 21v-6h6v6" /></>,
    'map-pin': <><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    panel: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2" /></>,
    phone: <path d="M6.6 2.8 9 3.5a2 2 0 0 1 1.4 2.3l-.5 2a2 2 0 0 1-1.6 1.5l-.8.1a14 14 0 0 0 6.1 6.1l.1-.8a2 2 0 0 1 1.5-1.6l2-.5a2 2 0 0 1 2.3 1.4l.7 2.4a2 2 0 0 1-1.5 2.5C10.7 21 3 13.3 2.1 4.3A2 2 0 0 1 4.6 2.8z" />,
    shield: <><path d="M12 3 20 6v5c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6z" /><path d="m8 12 2.5 2.5L16 9" /></>,
    spark: <><path d="m12 3-1.4 5.6L5 10l5.6 1.4L12 17l1.4-5.6L19 10l-5.6-1.4z" /><path d="m19 17-.5 2.5L16 20l2.5.5L19 23l.5-2.5L22 20l-2.5-.5z" /></>,
    smart: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M10 5h4M10 18h4" /><circle cx="12" cy="15" r="1" /></>,
    star: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
    wrench: <><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18a2.1 2.1 0 1 0 3 3l5.3-5.3a5 5 0 0 0 6.4-6.4l-3.2 3.2-3-3z" /></>,
    x: <><path d="m6 6 12 12M18 6 6 18" /></>,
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

const services = [
  { icon: 'home' as IconName, eyebrow: '01 / Dom i Mieszkanie', title: 'Instalacje elektryczne', copy: 'Bezpieczne, precyzyjne instalacje dla domów jednorodzinnych, mieszkań, remontów i nowych inwestycji.' },
  { icon: 'smart' as IconName, eyebrow: '02 / Komfort i Sterowanie', title: 'Inteligentny dom', copy: 'Sterowanie oświetleniem, ogrzewaniem, roletami i bezpieczeństwem w jednym, nowoczesnym systemie.' },
  { icon: 'panel' as IconName, eyebrow: '03 / Bezpieczeństwo', title: 'Modernizacja rozdzielnic', copy: 'Prawidłowo dobrane zabezpieczenia, wymiana starych bezpieczników i rozbudowa obwodów zgodnie z normami.' },
  { icon: 'wrench' as IconName, eyebrow: '04 / 24h na dobę', title: 'Pogotowie elektryczne', copy: 'Błyskawiczna pomoc w przypadku awarii zasilania, zwarć i uszkodzeń na terenie Bielska-Białej i okolic.' },
]

const estimates: Record<string, { label: string; base: number; unit: number; unitLabel: string; suffix: string }> = {
  points: { label: 'Montaż punktów elektrycznych', base: 180, unit: 85, unitLabel: 'punktów', suffix: 'punktów' },
  panel: { label: 'Wymiana rozdzielnicy', base: 2400, unit: 190, unitLabel: 'obwodów', suffix: 'obwodów' },
  smart: { label: 'Instalacja smart home', base: 1800, unit: 420, unitLabel: 'pomieszczeń', suffix: 'pomieszczeń' },
}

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

function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [estimateType, setEstimateType] = useState('points')
  const [quantity, setQuantity] = useState(4)
  const [formSent, setFormSent] = useState(false)
  const [cookiesVisible, setCookiesVisible] = useState(() => localStorage.getItem('kd-electro-cookies') !== 'accepted')
  const [privacyOpen, setPrivacyOpen] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible')),
      { threshold: 0.12 }
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const estimate = useMemo(() => estimates[estimateType].base + estimates[estimateType].unit * quantity, [estimateType, quantity])
  const selectedEstimate = estimates[estimateType]
  const acceptCookies = () => { localStorage.setItem('kd-electro-cookies', 'accepted'); setCookiesVisible(false) }

  return (
    <div className="site-shell">
      <header className="site-header">
        <nav className="nav container" aria-label="Główna nawigacja">
          <a className="brand" href="#top" aria-label="KD-ELECTRO - strona główna">
            <span className="brand-mark">
              <img src="/favicon.svg" alt="KD-ELECTRO logo" width="22" height="22" />
            </span>
            <span>KD-<span>ELECTRO</span></span>
          </a>
          <button
            className="menu-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Zamknij menu' : 'Otwórz menu'}
            aria-expanded={mobileOpen}
          >
            <Icon name={mobileOpen ? 'x' : 'menu'} />
          </button>
          <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
            <a href="#uslugi" onClick={() => setMobileOpen(false)}>Usługi</a>
            <a href="#opinie" onClick={() => setMobileOpen(false)}>Opinie</a>
            <a href="#kalkulator" onClick={() => setMobileOpen(false)}>Kalkulator</a>
            <a href="#o-nas" onClick={() => setMobileOpen(false)}>O nas</a>
            <a href="#kontakt" onClick={() => setMobileOpen(false)}>Kontakt</a>
            <a className="nav-call" href="tel:+48502424435">
              <Icon name="phone" size={15} /> 502 424 435
            </a>
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-grid" />
          <div className="current-line line-one" />
          <div className="current-line line-two" />
          <div className="container hero-content">
            <div className="hero-copy reveal">
              <p className="eyebrow">
                <span className="pulse-dot" /> Bielsko-Biała i okolice • Uprawnienia SEP
              </p>
              <h1>Elektryka, której<br /><em>możesz zaufać.</em></h1>
              <p className="hero-lede">
                Profesjonalne instalacje elektryczne dla domu i firmy w Bielsku-Białej i regionie śląskim — wykonane precyzyjnie, bezpiecznie i na jasnych zasadach.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#kalkulator">
                  Oblicz cenę <Icon name="arrow" size={17} />
                </a>
                <a className="button button-ghost" href="#kontakt">
                  Darmowa wycena <Icon name="chevron" size={16} />
                </a>
              </div>
              <div className="hero-trust">
                <span><Icon name="shield" size={18} /> Uprawnienia SEP</span>
                <span><Icon name="check" size={18} /> 5.0 w Google Maps</span>
                <span><Icon name="map-pin" size={18} /> Bielsko-Biała</span>
              </div>
            </div>
            <div className="hero-visual reveal reveal-delay">
              <div className="hero-orbit orbit-a" />
              <div className="hero-orbit orbit-b" />
              <div className="hero-panel-card">
                <div className="panel-top">
                  <span className="live"><i /> SYSTEM AKTYWNY</span>
                  <span>KD—ELECTRO</span>
                </div>
                <div className="panel-bolt">
                  <img src="/favicon.svg" alt="KD-ELECTRO Emblem" width="56" height="56" />
                </div>
                <div className="panel-reading">
                  <strong>230<span>V</span></strong>
                  <span>stabilne zasilanie</span>
                </div>
                <div className="panel-wave">
                  <span /><span /><span /><span /><span /><span /><span /><span /><span /><span />
                </div>
                <div className="panel-bottom">
                  <span>STATUS INSTALACJI</span>
                  <strong><i /> NOMINALNY</strong>
                </div>
              </div>
              <div className="floating-stat">
                <span className="stat-icon"><Icon name="clock" size={17} /></span>
                <span>
                  <strong>Bielsko-Biała</strong>
                  <small>i powiat bielski</small>
                </span>
              </div>
              <span className="code-label label-a">KD / 01</span>
              <span className="code-label label-b">24/7 AWARYJNE</span>
            </div>
          </div>
          <div className="hero-scroll"><span>Przewiń, aby odkryć</span><i /></div>
        </section>

        <section className="metrics-strip">
          <div className="container metrics">
            <div><strong>5.0<span>/5</span></strong><small>ocena w Google Maps</small></div>
            <div><strong>100<span>%</span></strong><small>pozytywnych recenzji</small></div>
            <div><strong>Bielsko<span>-Biała</span></strong><small>i cały Śląsk</small></div>
            <div><strong>24<span>/7</span></strong><small>pogotowie elektryczne</small></div>
          </div>
        </section>

        <section className="section services-section" id="uslugi">
          <div className="container">
            <div className="section-heading reveal">
              <div>
                <p className="eyebrow">Co robimy <span>/ 04 usług</span></p>
                <h2>Stworzone dla<br /><em>Twojego komfortu.</em></h2>
              </div>
              <p className="heading-copy">Od montażu jednego gniazdka po kompleksową instalację w nowym domu — do każdej pracy podchodzimy z pełną starannością i fachową wiedzą.</p>
            </div>
            <div className="service-grid">
              {services.map((service, index) => (
                <article className={`service-card reveal reveal-delay-${index + 1}`} key={service.title}>
                  <div className="card-icon"><Icon name={service.icon} size={25} /></div>
                  <p className="card-eyebrow">{service.eyebrow}</p>
                  <h3>{service.title}</h3>
                  <p>{service.copy}</p>
                  <a href="#kontakt" aria-label={`Dowiedz się więcej: ${service.title}`}><Icon name="arrow" size={17} /></a>
                </article>
              ))}
            </div>
            <div className="service-note reveal">
              <span className="note-line" />
              <p>Potrzebujesz szybkiej konsultacji? <a href="tel:+48502424435">Zadzwoń do elektryka: +48 502 424 435 <Icon name="arrow" size={14} /></a></p>
            </div>
          </div>
        </section>

        <section className="section reviews-section" id="opinie">
          <div className="container">
            <div className="section-heading reveal">
              <div>
                <p className="eyebrow">Google Maps <span>/ Prawdziwe opinie</span></p>
                <h2>Co mówią klienci<br /><em>o KD-ELECTRO.</em></h2>
              </div>
              <div className="reviews-summary-badge">
                <div className="badge-score">
                  <strong>5.0</strong>
                  <div className="stars">
                    {[...Array(5)].map((_, i) => (
                      <Icon key={i} name="star" size={16} fill="currentColor" />
                    ))}
                  </div>
                </div>
                <div className="badge-meta">
                  <span>Średnia ocen 5.0 w Google</span>
                  <small>Wszystkie opinie są w 100% autentyczne</small>
                </div>
                <a
                  className="button button-ghost review-gmaps-btn"
                  href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="map-pin" size={14} /> Zobacz w Google Maps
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
                      <small>{review.source} • {review.date}</small>
                    </div>
                    <div className="review-stars" aria-label="Ocena 5 na 5">
                      {[...Array(review.stars)].map((_, i) => (
                        <Icon key={i} name="star" size={14} fill="currentColor" />
                      ))}
                    </div>
                  </div>
                  <p className="review-quote">„{review.text}”</p>
                  <div className="review-tags">
                    {review.tags.map((tag) => (
                      <span key={tag} className="review-tag">{tag}</span>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="reviews-footer-note reveal">
              <span className="note-line" />
              <p>
                Chcesz zostawić swoją opinię lub sprawdzić trasę dojazdu?{' '}
                <a href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7" target="_blank" rel="noopener noreferrer">
                  Przejdź do profilu firmy na Mapach Google <Icon name="arrow" size={14} />
                </a>
              </p>
            </div>
          </div>
        </section>

        <section className="calculator-section" id="kalkulator">
          <div className="container calculator-layout">
            <div className="calculator-intro reveal">
              <p className="eyebrow">Szybka wycena <span>/ kalkulator online</span></p>
              <h2>Wiedz, zanim<br /><em>zaczniemy.</em></h2>
              <p>Otrzymaj przejrzystą, orientacyjną wycenę w mniej niż minutę. Bez zbędnych formalności i bez zobowiązań.</p>
              <div className="calculator-points">
                <span><Icon name="check" size={15} /> Przejrzyste ceny</span>
                <span><Icon name="check" size={15} /> Bez zobowiązań</span>
                <span><Icon name="check" size={15} /> Potwierdzenie na miejscu</span>
              </div>
            </div>
            <div className="calculator-card reveal reveal-delay">
              <div className="calc-card-head">
                <span>01 — Wybierz usługę</span>
                <span className="calc-live"><i /> WYCENA NA ŻYWO</span>
              </div>
              <div className="service-options">
                {Object.entries(estimates).map(([key, item]) => (
                  <button
                    key={key}
                    className={estimateType === key ? 'selected' : ''}
                    onClick={() => setEstimateType(key)}
                  >
                    <span className="option-radio" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
              <div className="quantity-head">
                <label htmlFor="quantity">Ile {selectedEstimate.unitLabel}?</label>
                <output>{quantity} <small>{selectedEstimate.suffix}</small></output>
              </div>
              <input
                id="quantity"
                className="range"
                type="range"
                min="1"
                max={estimateType === 'panel' ? 12 : 10}
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
              />
              <div className="range-labels">
                <span>1</span>
                <span>{estimateType === 'panel' ? '12' : '10'}</span>
              </div>
              <div className="estimate-total">
                <span>Orientacyjny koszt <small>PLN / kwota netto</small></span>
                <strong>{estimate.toLocaleString('pl-PL')} zł</strong>
              </div>
              <a className="button button-primary calc-button" href="#kontakt">
                Umów usługę <Icon name="arrow" size={17} />
              </a>
              <p className="disclaimer">Ostateczna cena może się różnić w zależności od warunków technicznych na miejscu.</p>
            </div>
          </div>
        </section>

        <section className="trust-section section" id="o-nas">
          <div className="container trust-layout">
            <div className="trust-art reveal">
              <div className="trust-circle">
                <img src="/favicon.svg" alt="KD-ELECTRO" width="70" height="70" />
                <span>KD-ELECTRO</span>
              </div>
              <span className="trust-tag tag-one">SEP<br />UPRAWNIENIA</span>
              <span className="trust-tag tag-two">5.0<br />GOOGLE</span>
              <div className="trust-lines" />
            </div>
            <div className="trust-copy reveal reveal-delay">
              <p className="eyebrow">Dlaczego KD-ELECTRO <span>/ nasza przewaga</span></p>
              <h2>Dobra praca to<br /><em>święty spokój.</em></h2>
              <p>Elektryk powinien być fachowcem, na którym można polegać bez stresu. Przyjeżdżamy na czas, rzeczowo tłumaczymy każdy etap prac, używamy sprawdzonych materiałów i zostawiamy po sobie porządek.</p>
              <div className="guarantee-list">
                <div>
                  <span><Icon name="shield" size={20} /></span>
                  <p>
                    <strong>Uprawnienia SEP i doświadczenie</strong>
                    <small>Certyfikowane kwalifikacje, bezpieczeństwo instalacji i zgodność z normami.</small>
                  </p>
                </div>
                <div>
                  <span><Icon name="clock" size={20} /></span>
                  <p>
                    <strong>Terminowość i uczciwość</strong>
                    <small>Szanujemy Twój czas. Żadnego naciągania — jasna wycena przed rozpoczęciem robót.</small>
                  </p>
                </div>
                <div>
                  <span><Icon name="spark" size={20} /></span>
                  <p>
                    <strong>Dokładność i gwarancja</strong>
                    <small>Porządek po montażu i pełna gwarancja na zrealizowane prace.</small>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="contact-section" id="kontakt">
          <div className="container contact-layout">
            <div className="contact-copy reveal">
              <p className="eyebrow">Skontaktuj się <span>/ kontakt</span></p>
              <h2>Porozmawiajmy<br /><em>o Twojej instalacji.</em></h2>
              <p>Potrzebujesz nowej instalacji, wymiany rozdzielnicy lub pomocy przy awarii? Zadzwoń bezpośrednio lub wyślij wiadomość przez formularz.</p>
              
              <a className="phone-link" href="tel:+48502424435">
                <span><Icon name="phone" size={20} /></span>
                <div>
                  <small>Zadzwoń bezpośrednio</small>
                  <strong>+48 502 424 435</strong>
                </div>
              </a>
              
              <div className="hours">
                <Icon name="clock" size={17} />
                <span>
                  <strong>Poniedziałek — Piątek: 07:00 — 16:00</strong>
                  <small>Pogotowie awaryjne: 24h na dobę, 7 dni w tygodniu</small>
                </span>
              </div>

              <div className="location-detail">
                <Icon name="map-pin" size={17} />
                <span>
                  <strong>ul. Młyńska 49 lok. 5, 43-300 Bielsko-Biała</strong>
                  <small>Obszar działania: Bielsko-Biała i cały powiat bielski / Śląsk</small>
                </span>
              </div>
            </div>

            <div className="contact-right">
              <form
                className="contact-form reveal reveal-delay"
                onSubmit={(event) => { event.preventDefault(); setFormSent(true) }}
              >
                {formSent ? (
                  <div className="form-success">
                    <span><Icon name="check" size={25} /></span>
                    <h3>Wiadomość wysłana!</h3>
                    <p>Dziękujemy za kontakt. Oddzwonimy lub odpiszemy najszybciej jak to możliwe.</p>
                    <button type="button" className="text-button" onClick={() => setFormSent(false)}>
                      Wyślij kolejną wiadomość <Icon name="arrow" size={15} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="form-row">
                      <label>
                        Imię
                        <input required type="text" placeholder="Twoje imię" />
                      </label>
                      <label>
                        Telefon
                        <input required type="tel" placeholder="+48 500 000 000" />
                      </label>
                    </div>
                    <label>
                      Wybrana usługa
                      <select defaultValue="">
                        <option value="" disabled>Wybierz usługę</option>
                        <option>Instalacje elektryczne</option>
                        <option>Inteligentny dom</option>
                        <option>Modernizacja rozdzielnicy</option>
                        <option>Pogotowie elektryczne</option>
                        <option>Inna usługa / wycena</option>
                      </select>
                    </label>
                    <label>
                      Wiadomość / opis zlecenia
                      <textarea rows={4} placeholder="Opisz krótko, co jest do zrobienia (lokalizacja, zakres prac)..." />
                    </label>
                    <button className="button button-primary submit-button" type="submit">
                      Wyślij zapytanie <Icon name="arrow" size={17} />
                    </button>
                  </>
                )}
              </form>

              <div className="map-placeholder reveal">
                <div className="map-info">
                  <div className="map-badge"><Icon name="map-pin" size={18} /></div>
                  <div>
                    <strong>KD-ELECTRO Krystian Dudek</strong>
                    <p>ul. Młyńska 49 lok. 5, 43-300 Bielsko-Biała</p>
                    <small>Działamy na terenie Bielska-Białej, Czechowic-Dziedzic, Żywca, Cieszyna i okolic</small>
                  </div>
                </div>
                <a
                  className="button button-primary map-gmaps-link"
                  href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Otwórz w Google Maps <Icon name="arrow" size={16} />
                </a>
                <div className="map-grid" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-top">
          <div className="footer-brand-col">
            <a className="brand" href="#top">
              <span className="brand-mark"><img src="/favicon.svg" alt="KD-ELECTRO" width="22" height="22" /></span>
              <span>KD-<span>ELECTRO</span></span>
            </a>
            <p className="footer-company-info">
              <strong>KD-ELECTRO Krystian Dudek</strong><br />
              ul. Młyńska 49 lok. 5<br />
              43-300 Bielsko-Biała<br />
              NIP: 5472261437
            </p>
          </div>

          <div className="footer-contact-col">
            <p className="footer-col-title">Kontakt bezpośredni</p>
            <p>
              Tel: <a href="tel:+48502424435"><strong>+48 502 424 435</strong></a><br />
              E-mail: kontakt@kdelectro.pl<br />
              Godziny: Pon—Pt, 7:00—16:00 (Awaria 24/7)
            </p>
          </div>

          <div className="footer-links-col">
            <p className="footer-col-title">Nawigacja</p>
            <div className="footer-links">
              <a href="#uslugi">Usługi</a>
              <a href="#opinie">Opinie Google</a>
              <a href="#kalkulator">Kalkulator</a>
              <a href="#o-nas">O nas</a>
              <a href="#kontakt">Kontakt</a>
              <a href="https://maps.app.goo.gl/8FgxMbvWqXbiQvqF7" target="_blank" rel="noopener noreferrer">Wizytówka Google</a>
              <a href="#" onClick={(event) => { event.preventDefault(); setPrivacyOpen(true) }}>RODO i prywatność</a>
            </div>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} KD-ELECTRO Krystian Dudek. Wszelkie prawa zastrzeżone.</span>
          <span>Bielsko-Biała i województwo śląskie <Icon name="spark" size={14} /></span>
        </div>
      </footer>

      {cookiesVisible && (
        <div className="cookie-banner" role="dialog" aria-label="Zgoda na pliki cookies">
          <div>
            <strong>Szanujemy Twoją prywatność</strong>
            <p>Ta strona używa plików cookies w celu poprawnego działania serwisu oraz analizy ruchu.</p>
          </div>
          <div className="cookie-actions">
            <button className="button button-primary" onClick={acceptCookies}>Akceptuj wszystkie</button>
            <button className="cookie-settings" onClick={() => setPrivacyOpen(true)}>Ustawienia</button>
          </div>
        </div>
      )}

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
            <p className="eyebrow">Informacje prawne</p>
            <h2 id="privacy-title">RODO i polityka prywatności</h2>
            <p>
              Administratorem Twoich danych osobowych jest <strong>KD-ELECTRO Krystian Dudek</strong> z siedzibą przy <strong>ul. Młyńska 49 lok. 5, 43-300 Bielsko-Biała</strong> (NIP: 5472261437, REGON: 545272430).
            </p>
            <p>
              Dane przesłane za pośrednictwem formularza kontaktowego lub połączenia telefonicznego (takie jak imię, numer telefonu, treść zapytania) przetwarzane są wyłącznie w celu przygotowania wyceny, odpowiedzi na zapytanie ofertowe oraz realizacji zleconej usługi elektrycznej.
            </p>
            <p>
              Twoje dane nie są odsprzedawane ani przekazywane podmiotom trzecim w celach marketingowych. W każdej chwili przysługuje Ci prawo do wglądu, sprostowania lub usunięcia swoich danych poprzez kontakt telefoniczny pod numerem <strong>+48 502 424 435</strong> lub e-mailowy na adres <strong>kontakt@kdelectro.pl</strong>.
            </p>
            <button className="button button-primary" onClick={() => { acceptCookies(); setPrivacyOpen(false) }}>
              Akceptuję i zamykam
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
