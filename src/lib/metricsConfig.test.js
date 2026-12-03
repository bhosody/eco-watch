import { describe, it, expect } from 'vitest'
import { getMetricLevel } from './metricsConfig'

describe('getMetricLevel', () => {
  it('renvoie le niveau correspondant à chaque palier (PM2.5 : 10 / 25 / 50 / 75)', () => {
    expect(getMetricLevel('pm2_5', 5)).toBe(1)
    expect(getMetricLevel('pm2_5', 20)).toBe(2)
    expect(getMetricLevel('pm2_5', 40)).toBe(3)
    expect(getMetricLevel('pm2_5', 60)).toBe(4)
    expect(getMetricLevel('pm2_5', 200)).toBe(5)
  })

  it('inclut la valeur limite dans le palier inférieur', () => {
    expect(getMetricLevel('pm2_5', 10)).toBe(1)
    expect(getMetricLevel('pm2_5', 10.1)).toBe(2)
    expect(getMetricLevel('pm2_5', 75)).toBe(4)
    expect(getMetricLevel('pm2_5', 75.1)).toBe(5)
  })

  it('utilise les seuils propres à chaque polluant', () => {
    // 30 µg/m³ : niveau 3 pour PM2.5 mais niveau 1 pour NO2
    expect(getMetricLevel('pm2_5', 30)).toBe(3)
    expect(getMetricLevel('no2', 30)).toBe(1)
    expect(getMetricLevel('co', 5000)).toBe(2)
  })

  // Régression : `null <= 10` vaut true en JS, une donnée manquante
  // était donc classée "niveau 1 — excellent".
  it('renvoie null quand la valeur est absente ou invalide', () => {
    expect(getMetricLevel('pm2_5', null)).toBeNull()
    expect(getMetricLevel('pm2_5', undefined)).toBeNull()
    expect(getMetricLevel('pm2_5', NaN)).toBeNull()
  })

  it('renvoie null pour un polluant inconnu', () => {
    expect(getMetricLevel('o3', 10)).toBeNull()
  })
})
