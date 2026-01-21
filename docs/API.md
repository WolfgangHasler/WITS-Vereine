# API-Dokumentation

Dokumentation der API-Endpunkte der Vereine-SaaS Plattform.

---

## Inhaltsverzeichnis

- [Authentifizierung](#authentifizierung)
- [Upload-API](#upload-api)
- [Datenbank-Modelle](#datenbank-modelle)
- [Beispiele](#beispiele)

---

## Authentifizierung

Die Authentifizierung basiert auf **NextAuth.js v5** mit dem Credentials Provider.

### Endpunkte

| Methode | Route | Beschreibung |
|---------|-------|--------------|
| `POST` | `/api/auth/signin` | Anmeldung |
| `POST` | `/api/auth/signout` | Abmeldung |
| `GET` | `/api/auth/session` | Aktuelle Session abrufen |
| `GET` | `/api/auth/csrf` | CSRF-Token abrufen |

### Session-Objekt

Nach erfolgreicher Anmeldung enthält die Session:

```typescript
{
  user: {
    id: string,
    email: string,
    name: string,
    role: "ADMIN" | "EDITOR" | "MEMBER"
  },
  expires: string // ISO-Datum
}
```

### Rollen & Berechtigungen

| Rolle | Beschreibung | Zugriff |
|-------|--------------|---------|
| `ADMIN` | Vollzugriff | Alle Bereiche, Einstellungen, Benutzerverwaltung |
| `EDITOR` | Inhalte bearbeiten | Admin-Bereich, Upload, Einsätze, Events |
| `MEMBER` | Basis-Zugriff | Interner Bereich |

---

## Upload-API

### Bild hochladen

**Endpunkt**: `POST /api/upload`

**Authentifizierung**: Erforderlich (ADMIN oder EDITOR)

**Content-Type**: `multipart/form-data`

**Request**:
```
FormData {
  file: File (image/jpeg, image/png, image/webp, image/gif)
}
```

**Response (Erfolg)**:
```json
{
  "success": true,
  "url": "/uploads/2024/01/abc123.webp",
  "filename": "abc123.webp"
}
```

**Response (Fehler)**:
```json
{
  "error": "Datei zu groß. Maximum: 10MB"
}
```

**Verarbeitung**:
- Automatische Konvertierung zu WebP
- Resize auf max. 1920px Breite/Höhe
- Qualität: 80%
- Speicherort: `public/uploads/{year}/{month}/`

### Bild löschen

**Endpunkt**: `DELETE /api/upload`

**Authentifizierung**: Erforderlich (ADMIN oder EDITOR)

**Request**:
```json
{
  "filename": "/uploads/2024/01/abc123.webp"
}
```

**Response (Erfolg)**:
```json
{
  "success": true
}
```

**Response (Fehler)**:
```json
{
  "error": "Datei nicht gefunden"
}
```

---

## Datenbank-Modelle

### User

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  password      String    // bcrypt-Hash
  name          String?
  role          UserRole  @default(MEMBER)
  emailVerified DateTime?
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

enum UserRole {
  ADMIN
  EDITOR
  MEMBER
}
```

### Incident (Einsatzbericht)

```prisma
model Incident {
  id          String       @id @default(cuid())
  title       String
  slug        String       @unique
  date        DateTime
  location    String
  coords      Json?        // { lat: number, lng: number }
  images      Json?        // string[]
  description String       @db.Text
  type        IncidentType @default(OTHER)
  published   Boolean      @default(false)
  authorId    String
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
}

enum IncidentType {
  FIRE        // Brand
  RESCUE      // Rettung
  TECHNICAL   // Technische Hilfeleistung
  HAZMAT      // Gefahrgut
  MEDICAL     // Medizinisch
  TRAINING    // Übung
  OTHER       // Sonstige
}
```

### Event (Veranstaltung)

```prisma
model Event {
  id          String    @id @default(cuid())
  title       String
  slug        String    @unique
  date        DateTime
  endDate     DateTime?
  location    String?
  description String?   @db.Text
  type        EventType @default(OTHER)
  published   Boolean   @default(false)
  authorId    String
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

enum EventType {
  CONCERT     // Konzert
  FESTIVAL    // Fest
  COMPETITION // Wettbewerb
  MEETING     // Versammlung
  TRAINING    // Training
  SOCIAL      // Gesellig
  OTHER       // Sonstige
}
```

### Page (Dynamische Seite)

```prisma
model Page {
  id        String   @id @default(cuid())
  title     String
  slug      String   @unique
  content   String   @db.Text
  published Boolean  @default(false)
  authorId  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Settings

```prisma
model Settings {
  id        String   @id @default(cuid())
  key       String   @unique
  value     Json
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

## Beispiele

### Prisma: Einsatzbericht erstellen

```typescript
import { prisma } from '@/lib/prisma'

const incident = await prisma.incident.create({
  data: {
    title: "Brand in Lagerhalle",
    slug: "brand-lagerhalle-2024-01-15",
    date: new Date("2024-01-15T14:30:00"),
    location: "Industriestraße 42, 12345 Musterstadt",
    coords: {
      lat: 48.1351,
      lng: 11.5820
    },
    images: [
      "/uploads/2024/01/brand-1.webp",
      "/uploads/2024/01/brand-2.webp"
    ],
    description: "Am Nachmittag wurden wir zu einem Brand...",
    type: "FIRE",
    published: true,
    authorId: "user-cuid-123"
  }
})
```

### Prisma: Einsätze abfragen

```typescript
// Alle veröffentlichten Einsätze
const incidents = await prisma.incident.findMany({
  where: { published: true },
  orderBy: { date: 'desc' },
  take: 10
})

// Einsatz per Slug
const incident = await prisma.incident.findUnique({
  where: { slug: "brand-lagerhalle-2024-01-15" }
})

// Einsätze nach Typ
const fires = await prisma.incident.findMany({
  where: {
    type: "FIRE",
    published: true
  }
})
```

### Prisma: Benutzer verwalten

```typescript
import { hash } from 'bcryptjs'

// Benutzer erstellen
const user = await prisma.user.create({
  data: {
    email: "neu@beispiel.de",
    password: await hash("passwort123", 12),
    name: "Max Mustermann",
    role: "EDITOR"
  }
})

// Benutzer finden
const user = await prisma.user.findUnique({
  where: { email: "admin@beispiel.de" }
})

// Rolle ändern
await prisma.user.update({
  where: { id: "user-id" },
  data: { role: "ADMIN" }
})
```

### Upload mit fetch

```typescript
async function uploadImage(file: File) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error)
  }

  return response.json()
}

// Verwendung
const result = await uploadImage(selectedFile)
console.log('Bild-URL:', result.url)
```

### Session in Server Components

```typescript
// app/admin/page.tsx
import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export default async function AdminPage() {
  const session = await auth()

  if (!session) {
    redirect('/login')
  }

  if (session.user.role === 'MEMBER') {
    redirect('/internal')
  }

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Willkommen, {session.user.name}</p>
      <p>Rolle: {session.user.role}</p>
    </div>
  )
}
```

### Session in Client Components

```typescript
'use client'

import { useSession } from 'next-auth/react'

export function UserInfo() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return <p>Laden...</p>
  }

  if (!session) {
    return <p>Nicht angemeldet</p>
  }

  return (
    <div>
      <p>Angemeldet als: {session.user.email}</p>
      <p>Rolle: {session.user.role}</p>
    </div>
  )
}
```
