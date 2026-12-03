import { describe, it, expect } from 'vitest'
import { validateCoords } from './_validateCoords'

describe('validateCoords', () => {
  it('accepte des coordonnées valides et les convertit en nombres', () => {
    expect(validateCoords('50.66', '5.63')).toEqual({ ok: true, lat: 50.66, lon: 5.63 })
    expect(validateCoords('-90', '180')).toEqual({ ok: true, lat: -90, lon: 180 })
  })

  it('refuse les paramètres manquants ou vides', () => {
    expect(validateCoords(undefined, '5').ok).toBe(false)
    expect(validateCoords('50', '').ok).toBe(false)
    expect(validateCoords('  ', '5').ok).toBe(false)
  })

  it('refuse les valeurs qui ne sont pas des nombres', () => {
    expect(validateCoords('abc', '5')).toEqual({
      ok: false,
      error: 'lat et lon doivent être des nombres.',
    })
    expect(validateCoords('50', 'Infinity').ok).toBe(false)
  })

  it('refuse les coordonnées hors limites', () => {
    expect(validateCoords('91', '5').error).toMatch(/-90 et 90/)
    expect(validateCoords('50', '-181').error).toMatch(/-180 et 180/)
  })
})
