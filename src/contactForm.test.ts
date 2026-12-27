import { describe, expect, it, vi } from 'vitest'
import { buildContactPayload, submitContactForm } from './contactForm'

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

  it('throws when required name or phone is blank', async () => {
    const mockFetch = vi.fn<typeof fetch>()

    await expect(
      submitContactForm({ name: '   ', phone: '500100200' }, 'test@example.com', mockFetch)
    ).rejects.toThrow('Imię i numer telefonu są wymagane.')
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
})
