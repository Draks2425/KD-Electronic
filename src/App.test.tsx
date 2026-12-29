import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { CONTACT_EMAIL } from './contactForm'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('KD-ELECTRO Contact Form integration', () => {
  it('blocks letters and caps phone input strictly at 9 digits', async () => {
    const user = userEvent.setup()
    render(<App />)

    const phoneInput = screen.getByPlaceholderText('500 000 000') as HTMLInputElement
    await user.type(phoneInput, 'abc502xyz424435999')

    expect(phoneInput.value).toBe('502 424 435')
  })

  it('submits inquiry payload via fetch and renders confirmation view', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: 'true' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    render(<App />)

    await user.type(screen.getByPlaceholderText('Np. Jan Kowalski'), 'Krzysztof Testowy')
    await user.type(screen.getByPlaceholderText('500 000 000'), '502123456')
    await user.type(screen.getByPlaceholderText('Np. Bielsko-Biała, Jaworze...'), 'Bielsko')
    await user.selectOptions(screen.getByLabelText('Zakres usług'), 'Kompensacja mocy biernej')
    await user.type(
      screen.getByPlaceholderText(/Napisz krótko, czego dotyczy zlecenie/i),
      'Proszę o wycenę kompensacji mocy biernej w hali.'
    )

    const rodoCheckbox = screen.getByRole('checkbox')
    await user.click(rodoCheckbox)

    const submitButton = screen.getByRole('button', { name: /Wyślij zapytanie o wycenę/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Zapytanie zostało wysłane!')).toBeInTheDocument()
    })

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const [url, init] = fetchSpy.mock.calls[0]
    expect(url).toBe(`https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_EMAIL)}`)
    expect(init?.method).toBe('POST')

    const parsedBody = JSON.parse(String(init?.body))
    expect(parsedBody).toMatchObject({
      'Imię i nazwisko / Firma': 'Krzysztof Testowy',
      'Numer telefonu': '502 123 456',
      'Miejscowość inwestycji': 'Bielsko',
      'Rodzaj obiektu': 'Dom jednorodzinny',
      'Zakres usług': 'Kompensacja mocy biernej',
      'Opis zlecenia': 'Proszę o wycenę kompensacji mocy biernej w hali.',
    })
  })

  it('prevents duplicate network requests when user double-clicks submit rapidly', async () => {
    const user = userEvent.setup()
    let resolveFetch!: (value: Response) => void
    const pendingResponse = new Promise<Response>((resolve) => {
      resolveFetch = resolve
    })

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockReturnValue(pendingResponse)

    render(<App />)

    await user.type(screen.getByPlaceholderText('Np. Jan Kowalski'), 'Jan Dwuklik')
    await user.type(screen.getByPlaceholderText('500 000 000'), '502424435')
    await user.click(screen.getByRole('checkbox'))

    const submitBtn = screen.getByRole('button', { name: /Wyślij zapytanie o wycenę/i })
    await user.dblClick(submitBtn)

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: /Wysyłanie zapytania/i })).toBeDisabled()

    resolveFetch(
      new Response(JSON.stringify({ success: 'true' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    await waitFor(() => {
      expect(screen.getByText('Zapytanie zostało wysłane!')).toBeInTheDocument()
    })
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  it('shows validation message and does not call fetch when phone has fewer than 9 digits', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    render(<App />)

    await user.type(screen.getByPlaceholderText('Np. Jan Kowalski'), 'Jan Krótki')
    await user.type(screen.getByPlaceholderText('500 000 000'), '12345')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /Wyślij zapytanie o wycenę/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Podaj poprawny 9-cyfrowy numer telefonu.'
      )
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('shows error alert and pre-filled mailto fallback when network request fails', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network down'))

    render(<App />)

    await user.type(screen.getByPlaceholderText('Np. Jan Kowalski'), 'Jan Awaria')
    await user.type(screen.getByPlaceholderText('500 000 000'), '500100200')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /Wyślij zapytanie o wycenę/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })

    expect(screen.getByText(/Nie udało się wysłać zgłoszenia automatycznie/i)).toBeInTheDocument()
    const fallbackLink = screen.getByRole('link', {
      name: new RegExp(`Otwórz program pocztowy \\(${CONTACT_EMAIL}\\)`, 'i'),
    })
    const href = fallbackLink.getAttribute('href') || ''
    expect(href).toContain(`mailto:${CONTACT_EMAIL}`)
    expect(decodeURIComponent(href)).toContain('Jan Awaria')
  })

  it('does not submit when RODO checkbox is unchecked', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    render(<App />)

    await user.type(screen.getByPlaceholderText('Np. Jan Kowalski'), 'Jan Bez Zgody')
    await user.type(screen.getByPlaceholderText('500 000 000'), '500100200')
    await user.click(screen.getByRole('button', { name: /Wyślij zapytanie o wycenę/i }))

    expect(fetchSpy).not.toHaveBeenCalled()
    expect(screen.queryByText('Zapytanie zostało wysłane!')).not.toBeInTheDocument()
  })

  it('pre-selects service in form after clicking Wycena on a service card', async () => {
    const user = userEvent.setup()
    render(<App />)

    const quoteButtons = screen.getAllByRole('button', { name: /^Wycena$/i })
    await user.click(quoteButtons[0])

    const serviceSelect = screen.getByLabelText('Zakres usług') as HTMLSelectElement
    expect(serviceSelect.value).toBe('Instalacje elektryczne domowe')
  })

  it('opens and closes RODO modal with Escape key', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Polityką prywatności \(RODO\)/i }))
    expect(screen.getByRole('dialog', { name: /RODO i polityka prywatności/i })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(
      screen.queryByRole('dialog', { name: /RODO i polityka prywatności/i })
    ).not.toBeInTheDocument()
  })
})
