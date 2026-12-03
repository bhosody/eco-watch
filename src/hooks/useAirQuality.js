import { useState, useEffect, useCallback } from 'react'
import { transformAirData } from '../lib/transformAirData'

const GEO_ERRORS = {
  1: "Permission de géolocalisation refusée. Autorisez l'accès à votre position dans les paramètres du navigateur.",
  2: 'Position introuvable. Vérifiez votre connexion ou réessayez.',
  3: 'La demande de géolocalisation a expiré. Réessayez.',
}

/**
 * Hook principal : géolocalise l'utilisateur puis interroge
 * la serverless function /api/air-quality qui fait proxy vers OpenWeatherMap.
 *
 * Valeurs retournées :
 *  - data    : objet transformé { aqi, pm2_5, no2, co, fetchedAt, location }
 *  - loading : boolean
 *  - error   : string | null
 *  - retry   : () => void — relance la géolocalisation et la requête
 */
export function useAirQuality() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  // Incrémenté par retry() : chaque nouvelle valeur relance l'effet
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => {
    setData(null)
    setError(null)
    setLoading(true)
    setAttempt((n) => n + 1)
  }, [])

  useEffect(() => {
    // Ignore les réponses d'une tentative précédente (démontage ou retry rapide)
    let cancelled = false

    const fail = (message) => {
      if (cancelled) return
      setError(message)
      setLoading(false)
    }

    if (!navigator.geolocation) {
      fail("La géolocalisation n'est pas supportée par votre navigateur.")
      return
    }

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { latitude: lat, longitude: lon } = coords
          const res = await fetch(`/api/air-quality?lat=${lat}&lon=${lon}`)

          if (!res.ok) {
            const body = await res.json().catch(() => ({}))
            throw new Error(body.error ?? `Erreur serveur (${res.status})`)
          }

          const result = transformAirData(await res.json())
          if (cancelled) return
          setData(result)
          setLoading(false)
        } catch (err) {
          fail(err.message)
        }
      },
      (geoErr) => fail(GEO_ERRORS[geoErr.code] ?? 'Erreur de géolocalisation inconnue.'),
      { timeout: 10_000 }
    )

    return () => {
      cancelled = true
    }
  }, [attempt])

  return { data, loading, error, retry }
}
