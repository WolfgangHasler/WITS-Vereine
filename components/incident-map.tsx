"use client"

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { canUseFunctionalCookies } from '@/lib/cookie-consent'
import { MapPlaceholder } from './map-placeholder'
import 'leaflet/dist/leaflet.css'

type Props = {
  coords: { lat: number; lng: number }
  location?: string | null
}

export default function IncidentMap({ coords, location }: Props) {
  const [canShowMap, setCanShowMap] = useState(false)

  useEffect(() => {
    setCanShowMap(canUseFunctionalCookies())

    // Fix for default marker icon in react-leaflet
    if (typeof window !== 'undefined') {
      const L = require('leaflet')
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      })
    }
  }, [])

  if (!canShowMap) {
    return <MapPlaceholder />
  }

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden border">
      <MapContainer
        center={[coords.lat, coords.lng]}
        zoom={15}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[coords.lat, coords.lng]}>
          {location && (
            <Popup>
              {location}
            </Popup>
          )}
        </Marker>
      </MapContainer>
    </div>
  )
}
