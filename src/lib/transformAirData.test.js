import { describe, it, expect } from 'vitest'
import { transformAirData } from './transformAirData'

// Construit une réponse OpenWeatherMap minimale, surchargeable par test
function makeRaw({ components = {}, location } = {}) {
  return {
    list: [
      {
        main: { aqi: 2 },
        components: { pm2_5: 8.4, no2: 15.2, co: 230.1, ...components },
      },
    ],
    location,
  }
}

describe('transformAirData', () => {
  it('extrait aqi et les polluants d’une réponse normale', () => {
    const result = transformAirData(makeRaw())

    expect(result).toMatchObject({ aqi: 2, pm2_5: 8.4, no2: 15.2, co: 230.1 })
    expect(typeof result.fetchedAt).toBe('string')
  })

  it('arrondit les valeurs à une décimale', () => {
    const result = transformAirData(makeRaw({ components: { pm2_5: 12.345, no2: 7.06 } }))

    expect(result.pm2_5).toBe(12.3)
    expect(result.no2).toBe(7.1)
  })

  it('lève une erreur si la réponse ne contient aucune donnée', () => {
    expect(() => transformAirData({ list: [] })).toThrow('aucune donnée reçue')
    expect(() => transformAirData(null)).toThrow()
  })

  it('formate la localisation sans virgule en trop quand un champ manque', () => {
    const withoutState = transformAirData(makeRaw({ location: { name: 'Paris', country: 'FR' } }))
    const full = transformAirData(
      makeRaw({ location: { name: 'Herstal', state: 'Wallonia', country: 'BE' } })
    )
    const none = transformAirData(makeRaw())

    expect(withoutState.location).toBe('Paris, FR')
    expect(full.location).toBe('Herstal, Wallonia, BE')
    expect(none.location).toBeNull()
  })
})
