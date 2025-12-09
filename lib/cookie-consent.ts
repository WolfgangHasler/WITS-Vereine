"use client"

export type CookieConsent = {
  necessary: boolean
  functional: boolean
  analytics: boolean
  marketing: boolean
}

const COOKIE_CONSENT_KEY = 'cookie-consent'

export function getCookieConsent(): CookieConsent | null {
  if (typeof window === 'undefined') return null

  const consent = localStorage.getItem(COOKIE_CONSENT_KEY)
  if (!consent) return null

  try {
    return JSON.parse(consent)
  } catch {
    return null
  }
}

export function setCookieConsent(consent: CookieConsent): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent))
}

export function hasGivenConsent(): boolean {
  return getCookieConsent() !== null
}

export function canUseFunctionalCookies(): boolean {
  const consent = getCookieConsent()
  return consent?.functional ?? false
}

export function canUseAnalyticsCookies(): boolean {
  const consent = getCookieConsent()
  return consent?.analytics ?? false
}

export function canUseMarketingCookies(): boolean {
  const consent = getCookieConsent()
  return consent?.marketing ?? false
}
