import { describe, expect, it, vi } from 'vitest'
import {
  ContactValidationError,
  buildContactPayload,
  buildMailtoHref,
  sanitizePolishPhoneInput,
  submitContactForm,
} from './contactForm'

describe('sanitizePolishPhoneInput', () => {
  it('strips letters and formats up to 9 digits as XXX XXX XXX', () => {
    expect(sanitizePolishPhoneInput('abc502def424435')).toBe('502 424 435')
    expect(sanitizePolishPhoneInput('5024244359999')).toBe('502 424 435')
    expect(sanitizePolishPhoneInput('abcdef')).toBe('')
  })

  it('strips +48 / 0048 prefix when pasted and caps at 9 national digits', () => {
    expect(sanitizePolishPhoneInput('+48 502 424 435')).toBe('502 424 435')
    expect(sanitizePolishPhoneInput('004850242443599')).toBe('502 424 435')
    expect(sanitizePolishPhoneInput('48502424435')).toBe('502 424 435')
  })

  it('preserves 9-digit landlines starting with 48', () => {
    expect(sanitizePolishPhoneInput('481234567')).toBe('481 234 567')
  })
})

describe('buildContactPayload', () => {
  it('normalizes trimmed fields and applies defaults for optional inputs', () => {
    const payload = buildContactPayload({
      name: '  Jan Kowalski  ',
      phone: '  500 600 700 ',
    })

    expect(payload).toEqual({
      'Imię i nazwisko / Firma': 'Jan Kowalski',
      'Numer telefonu': '500 600 700',
      'Miejscowość inwestycji': 'Nie podano',
      'Rodzaj obiektu': 'Dom jednorodzinny',
      'Zakres usług': 'Nie wybrano',
      'Opis zlecenia': 'Brak opisu',
      _subject: 'Nowe zapytanie o wycenę — Jan Kowalski',
      _template: 'table',
      _captcha: 'false',
    })
  })
})

describe('buildMailtoHref', () => {
  it('builds a mailto URL containing the entered details', () => {
    const href = buildMailtoHref(
      {
        name: 'Marek Test',
        phone: '502 424 435',
        city: 'Bielsko',
        service: 'Kompensacja mocy biernej',
        message: 'Potrzebuję wyceny',
      },
      'wujek@example.pl'
    )

    expect(href).toContain('mailto:wujek@example.pl?subject=')
    expect(decodeURIComponent(href)).toContain('Marek Test')
    expect(decodeURIComponent(href)).toContain('Kompensacja mocy biernej')
    expect(decodeURIComponent(href)).toContain('Potrzebuję wyceny')
  })
})

describe('submitContactForm', () => {
  it('sends POST JSON request to FormSubmit endpoint with Polish payload', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ success: 'true', message: 'Sent' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    const result = await submitContactForm(
      {
        name: 'Anna Nowak',
        phone: '+48 502 111 222',
        city: 'Bielsko-Biała',
        objectType: 'Firma / Biuro / Lokal usługowy',
        service: 'Kompensacja mocy biernej',
        message: 'Prosze o analize faktury.',
      },
      'test@example.com',
      mockFetch
    )

    expect(result).toEqual({ skipped: false, email: 'test@example.com' })
    expect(mockFetch).toHaveBeenCalledTimes(1)

    const [url, init] = mockFetch.mock.calls[0]
    expect(url).toBe('https://formsubmit.co/ajax/test%40example.com')
    expect(init?.method).toBe('POST')
    expect(init?.headers).toEqual({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    })
    expect(init?.signal).toBeInstanceOf(AbortSignal)

    const sentBody = JSON.parse(String(init?.body))
    expect(sentBody['Imię i nazwisko / Firma']).toBe('Anna Nowak')
    expect(sentBody['Miejscowość inwestycji']).toBe('Bielsko-Biała')
    expect(sentBody['Zakres usług']).toBe('Kompensacja mocy biernej')
    expect(sentBody['Opis zlecenia']).toBe('Prosze o analize faktury.')
  })

  it('skips sending without calling fetch when honeypot field is filled', async () => {
    const mockFetch = vi.fn<typeof fetch>()

    const result = await submitContactForm(
      {
        name: 'Spam Bot',
        phone: '123456789',
        honey: 'http://spam.example',
      },
      'test@example.com',
      mockFetch
    )

    expect(result).toEqual({ skipped: true, email: 'test@example.com' })
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('rejects blank names, letters in phone, fewer than 9 digits, and more than 9 digits', async () => {
    const mockFetch = vi.fn<typeof fetch>()

    await expect(
      submitContactForm({ name: '   ', phone: '500100200' }, 'test@example.com', mockFetch)
    ).rejects.toThrow(ContactValidationError)

    await expect(
      submitContactForm({ name: 'Jan', phone: '502abc424' }, 'test@example.com', mockFetch)
    ).rejects.toThrow('Numer telefonu może zawierać wyłącznie cyfry (bez liter).')

    await expect(
      submitContactForm({ name: 'Jan Kowalski', phone: '12345678' }, 'test@example.com', mockFetch)
    ).rejects.toThrow('Podaj poprawny 9-cyfrowy numer telefonu.')

    await expect(
      submitContactForm({ name: 'Jan Kowalski', phone: '1234567890' }, 'test@example.com', mockFetch)
    ).rejects.toThrow('Podaj poprawny 9-cyfrowy numer telefonu.')

    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('throws when HTTP response is not ok', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response('Server error', { status: 500 }))

    await expect(
      submitContactForm(
        { name: 'Jan Kowalski', phone: '500600700' },
        'test@example.com',
        mockFetch
      )
    ).rejects.toThrow('HTTP 500')
  })

  it('throws when FormSubmit returns HTTP 200 with success: "false"', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ success: 'false', message: 'Form not activated' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    await expect(
      submitContactForm(
        { name: 'Jan Kowalski', phone: '500600700' },
        'test@example.com',
        mockFetch
      )
    ).rejects.toThrow('Form not activated')
  })

  it('aborts hung request after timeoutMs', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'))
          })
        })
    )

    await expect(
      submitContactForm(
        { name: 'Jan Kowalski', phone: '500600700' },
        'test@example.com',
        mockFetch,
        20
      )
    ).rejects.toThrow('Aborted')
  })
})
