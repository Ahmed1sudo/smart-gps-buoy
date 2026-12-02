export type CoordinateField = 'latitude' | 'longitude'

export interface FieldResult {
  value: number | null
  error: string | null
}

// Plain decimal numbers only: optional sign, digits, optional fraction.
const DECIMAL = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/

const LIMITS: Record<CoordinateField, { min: number; max: number; example: string; name: string }> = {
  latitude: { min: -90, max: 90, example: '23.62', name: 'Latitude' },
  longitude: { min: -180, max: 180, example: '58.59', name: 'Longitude' },
}

/** Validates one coordinate field and returns either a number or a clear error. */
export function validateCoordinate(field: CoordinateField, raw: string): FieldResult {
  const { min, max, example, name } = LIMITS[field]
  const text = raw.trim()
  if (text === '') return { value: null, error: `Enter a ${name.toLowerCase()}.` }
  if (!DECIMAL.test(text)) {
    return {
      value: null,
      error: `${name} must be a decimal number, for example ${example} or -${example}.`,
    }
  }
  const value = Number(text)
  if (!Number.isFinite(value)) {
    return { value: null, error: `${name} must be a decimal number, for example ${example}.` }
  }
  if (value < min || value > max) {
    return { value: null, error: `${name} must be between ${min} and ${max}.` }
  }
  return { value, error: null }
}

/** 23.70000 */
export function formatDecimal(value: number, digits = 5) {
  return value.toFixed(digits)
}

/** 23.70000° N */
export function formatHemisphere(value: number, field: CoordinateField, digits = 5) {
  const hemi = field === 'latitude' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W'
  return `${Math.abs(value).toFixed(digits)}° ${hemi}`
}

/** The string placed on the clipboard: "23.70000, 58.56000" */
export function formatPair(lat: number, lng: number, digits = 5) {
  return `${formatDecimal(lat, digits)}, ${formatDecimal(lng, digits)}`
}
