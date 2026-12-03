import { describe, it, expect } from 'vitest'
import { AQI_CONFIG, getAqiConfig } from './aqiConfig'

describe('AQI_CONFIG', () => {
  it.each([1, 2, 3, 4, 5])('le niveau %i a un libellé, une couleur et les 3 conseils', (level) => {
    const config = AQI_CONFIG[level]

    expect(config.label).toBeTruthy()
    expect(config.hex).toMatch(/^#[0-9a-f]{6}$/i)
    expect(config.shortAdvice).toBeTruthy()
    expect(Object.keys(config.detailedAdvice).sort()).toEqual(['home', 'sensitive', 'sport'])
  })
})

describe('getAqiConfig', () => {
  it('renvoie la configuration du niveau demandé', () => {
    expect(getAqiConfig(3)).toBe(AQI_CONFIG[3])
  })
})
