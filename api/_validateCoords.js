/**
 * Valide les paramètres lat/lon reçus en query string.
 *
 * Le préfixe "_" empêche Vercel d'en faire une serverless function :
 * ce fichier est un simple module partagé entre api/air-quality.js
 * et le middleware de dev dans vite.config.js.
 *
 * @param {unknown} lat
 * @param {unknown} lon
 * @returns {{ ok: true, lat: number, lon: number } | { ok: false, error: string }}
 */
export function validateCoords(lat, lon) {
  if (isBlank(lat) || isBlank(lon)) {
    return { ok: false, error: 'Paramètres lat et lon requis.' }
  }

  const latNum = Number(lat)
  const lonNum = Number(lon)

  if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) {
    return { ok: false, error: 'lat et lon doivent être des nombres.' }
  }
  if (latNum < -90 || latNum > 90) {
    return { ok: false, error: 'lat doit être comprise entre -90 et 90.' }
  }
  if (lonNum < -180 || lonNum > 180) {
    return { ok: false, error: 'lon doit être comprise entre -180 et 180.' }
  }

  return { ok: true, lat: latNum, lon: lonNum }
}

function isBlank(value) {
  return typeof value !== 'string' || value.trim() === ''
}
