"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { hasGivenConsent, setCookieConsent, type CookieConsent } from "@/lib/cookie-consent"

export function CookieConsentBanner() {
  const [showBanner, setShowBanner] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [consent, setConsent] = useState<CookieConsent>({
    necessary: true, // Always true
    functional: false,
    analytics: false,
    marketing: false,
  })

  useEffect(() => {
    // Check if user has already given consent
    const hasConsent = hasGivenConsent()
    setShowBanner(!hasConsent)
  }, [])

  const handleAcceptAll = () => {
    const fullConsent: CookieConsent = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    }
    setCookieConsent(fullConsent)
    setShowBanner(false)
    window.location.reload() // Reload to activate scripts
  }

  const handleAcceptNecessary = () => {
    const necessaryOnly: CookieConsent = {
      necessary: true,
      functional: false,
      analytics: false,
      marketing: false,
    }
    setCookieConsent(necessaryOnly)
    setShowBanner(false)
  }

  const handleSavePreferences = () => {
    setCookieConsent(consent)
    setShowBanner(false)
    window.location.reload() // Reload to activate scripts
  }

  if (!showBanner) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t shadow-lg">
      <div className="container mx-auto p-6">
        {!showDetails ? (
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex-1">
              <h3 className="font-semibold mb-2">Cookie-Einstellungen</h3>
              <p className="text-sm text-muted-foreground">
                Wir verwenden Cookies, um Ihre Erfahrung zu verbessern. Einige sind notwendig für den Betrieb der Website,
                während andere uns helfen, diese Website und Ihre Erfahrung zu verbessern.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowDetails(true)}>
                Einstellungen
              </Button>
              <Button variant="outline" onClick={handleAcceptNecessary}>
                Nur Notwendige
              </Button>
              <Button onClick={handleAcceptAll}>
                Alle Akzeptieren
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="font-semibold">Cookie-Präferenzen</h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <h4 className="font-medium">Notwendige Cookies</h4>
                  <p className="text-sm text-muted-foreground">
                    Diese Cookies sind für die Funktion der Website erforderlich.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={true}
                  disabled
                  className="h-4 w-4"
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <h4 className="font-medium">Funktionale Cookies</h4>
                  <p className="text-sm text-muted-foreground">
                    Ermöglichen erweiterte Funktionen wie Karten und eingebettete Videos.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={consent.functional}
                  onChange={(e) => setConsent({ ...consent, functional: e.target.checked })}
                  className="h-4 w-4"
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <h4 className="font-medium">Analyse-Cookies</h4>
                  <p className="text-sm text-muted-foreground">
                    Helfen uns zu verstehen, wie Besucher mit der Website interagieren.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={consent.analytics}
                  onChange={(e) => setConsent({ ...consent, analytics: e.target.checked })}
                  className="h-4 w-4"
                />
              </div>

              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <h4 className="font-medium">Marketing-Cookies</h4>
                  <p className="text-sm text-muted-foreground">
                    Werden verwendet, um Besuchern relevante Werbung zu zeigen.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={consent.marketing}
                  onChange={(e) => setConsent({ ...consent, marketing: e.target.checked })}
                  className="h-4 w-4"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowDetails(false)}>
                Zurück
              </Button>
              <Button onClick={handleSavePreferences}>
                Einstellungen Speichern
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
