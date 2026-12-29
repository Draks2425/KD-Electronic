export const DEFAULT_CONTACT_EMAIL = 'kontakt@kd-electro.pl'

export const CONTACT_EMAIL =
  (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || DEFAULT_CONTACT_EMAIL

export const SUBMIT_TIMEOUT_MS = 15000

export class ContactValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ContactValidationError'
  }
}

export interface ContactFormFields {
  name: string
  phone: string
  city?: string
  objectType?: string
  service?: string
  message?: string
  honey?: string
}

export interface ContactPayload {
  'Imię i nazwisko / Firma': string
  'Numer telefonu': string
  'Miejscowość inwestycji': string
  'Rodzaj obiektu': string
  'Zakres usług': string
  'Opis zlecenia': string
  _subject: string
  _template: 'table'
  _captcha: 'false'
}

/**
 * Extracts contact fields from a submitted HTMLFormElement.
 */
export function extractContactFields(formData: FormData): ContactFormFields {
  return {
    name: String(formData.get('name') || ''),
    phone: String(formData.get('phone') || ''),
    city: String(formData.get('city') || ''),
    objectType: String(formData.get('objectType') || ''),
    service: String(formData.get('service') || ''),
    message: String(formData.get('message') || ''),
    honey: String(formData.get('_honey') || ''),
  }
}

/**
 * Sanitizes a Polish phone input to digits only, capped at 9 national digits
 * and formatted as XXX XXX XXX. Strips optional +48 / 0048 prefix on paste.
 */
export function sanitizePolishPhoneInput(raw: string): string {
  let cleaned = raw.trimStart()
  if (/^(\+48|0048)/.test(cleaned)) {
    cleaned = cleaned.replace(/^(\+48|0048)/, '')
  }

  let digits = cleaned.replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('48')) {
    digits = digits.slice(2)
  }

  digits = digits.slice(0, 9)

  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)}`
}

/**
 * Validates required contact fields (non-empty name and exact 9-digit Polish phone).
 */
export function validateContactFields(fields: ContactFormFields): void {
  if (!fields.name.trim()) {
    throw new ContactValidationError('Podaj imię i nazwisko lub nazwę firmy.')
  }

  if (/[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(fields.phone)) {
    throw new ContactValidationError('Numer telefonu może zawierać wyłącznie cyfry (bez liter).')
  }

  let normalized = fields.phone.trim()
  if (/^(\+48|0048)/.test(normalized)) {
    normalized = normalized.replace(/^(\+48|0048)/, '')
  }

  let digits = normalized.replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('48')) {
    digits = digits.slice(2)
  }

  if (digits.length !== 9) {
    throw new ContactValidationError('Podaj poprawny 9-cyfrowy numer telefonu.')
  }
}

/**
 * Builds a normalized Polish FormSubmit payload from contact form fields.
 */
export function buildContactPayload(fields: ContactFormFields): ContactPayload {
  const cleanName = fields.name.trim()
  const cleanPhone = fields.phone.trim()
  const cleanCity = fields.city?.trim() || 'Nie podano'
  const cleanObjectType = fields.objectType?.trim() || 'Dom jednorodzinny'
  const cleanService = fields.service?.trim() || 'Nie wybrano'
  const cleanMessage = fields.message?.trim() || 'Brak opisu'

  return {
    'Imię i nazwisko / Firma': cleanName,
    'Numer telefonu': cleanPhone,
    'Miejscowość inwestycji': cleanCity,
    'Rodzaj obiektu': cleanObjectType,
    'Zakres usług': cleanService,
    'Opis zlecenia': cleanMessage,
    _subject: `Nowe zapytanie o wycenę — ${cleanName || 'KD-ELECTRO'}`,
    _template: 'table',
    _captcha: 'false',
  }
}

/**
 * Builds a pre-filled mailto: fallback URL preserving the user's entered details.
 */
export function buildMailtoHref(fields: ContactFormFields, email: string = CONTACT_EMAIL): string {
  const payload = buildContactPayload(fields)
  const subject = encodeURIComponent(payload._subject)
  const lines = [
    `Imię / Firma: ${payload['Imię i nazwisko / Firma']}`,
    `Telefon: ${payload['Numer telefonu']}`,
    `Miejscowość: ${payload['Miejscowość inwestycji']}`,
    `Obiekt: ${payload['Rodzaj obiektu']}`,
    `Usługa: ${payload['Zakres usług']}`,
    `Opis: ${payload['Opis zlecenia']}`,
  ]
  const body = encodeURIComponent(lines.join('\n'))
  return `mailto:${email}?subject=${subject}&body=${body}`
}

export interface SubmitResult {
  skipped: boolean
  email: string
}

/**
 * Sends a contact inquiry via FormSubmit AJAX endpoint with timeout protection.
 * Silently skips if the anti-spam honeypot field is filled.
 */
export async function submitContactForm(
  fields: ContactFormFields,
  email: string = CONTACT_EMAIL,
  fetchImpl: typeof fetch = fetch,
  timeoutMs: number = SUBMIT_TIMEOUT_MS
): Promise<SubmitResult> {
  if (fields.honey && fields.honey.trim() !== '') {
    return { skipped: true, email }
  }

  validateContactFields(fields)

  const payload = buildContactPayload(fields)
  const controller = new AbortController()
  const timerId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetchImpl(`https://formsubmit.co/ajax/${encodeURIComponent(email)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const body = (await response.json().catch(() => null)) as
      | { success?: boolean | string; message?: string }
      | null

    if (body && (body.success === false || body.success === 'false')) {
      throw new Error(body.message || 'Błąd usługi wysyłki formularza')
    }

    return { skipped: false, email }
  } finally {
    clearTimeout(timerId)
  }
}
