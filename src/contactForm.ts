export const DEFAULT_CONTACT_EMAIL = 'kontakt@kd-electro.pl'

export const CONTACT_EMAIL =
  (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || DEFAULT_CONTACT_EMAIL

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

export interface SubmitResult {
  skipped: boolean
  email: string
}

/**
 * Sends a contact inquiry via FormSubmit AJAX endpoint.
 * Silently skips if the anti-spam honeypot field is filled.
 */
export async function submitContactForm(
  fields: ContactFormFields,
  email: string = CONTACT_EMAIL,
  fetchImpl: typeof fetch = fetch
): Promise<SubmitResult> {
  if (fields.honey && fields.honey.trim() !== '') {
    return { skipped: true, email }
  }

  if (!fields.name.trim() || !fields.phone.trim()) {
    throw new Error('Imię i numer telefonu są wymagane.')
  }

  const payload = buildContactPayload(fields)

  const response = await fetchImpl(`https://formsubmit.co/ajax/${encodeURIComponent(email)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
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
}
