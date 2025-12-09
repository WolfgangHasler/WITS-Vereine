"use client"

import { useEffect, useState } from "react"
import { canUseFunctionalCookies } from "@/lib/cookie-consent"

export function MapPlaceholder() {
  const [canShowMap, setCanShowMap] = useState(false)

  useEffect(() => {
    setCanShowMap(canUseFunctionalCookies())
  }, [])

  if (canShowMap) {
    return null // Map component will be shown instead
  }

  return (
    <div className="w-full h-64 bg-muted rounded-lg flex items-center justify-center p-6 text-center">
      <div>
        <p className="font-medium mb-2">Karte nicht verfügbar</p>
        <p className="text-sm text-muted-foreground">
          Bitte akzeptieren Sie funktionale Cookies, um die Karte anzuzeigen.
        </p>
      </div>
    </div>
  )
}
