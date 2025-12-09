# Vereine-SaaS

Mandantenfähige SaaS-Plattform für Vereine (Feuerwehr, Musik, Sport) - gehostet auf CloudPanel (Single Tenant).

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Sprache**: TypeScript
- **Datenbank**: MySQL (via Prisma ORM)
- **Authentifizierung**: NextAuth.js v5 (Credentials Provider)
- **UI**: Tailwind CSS + Shadcn UI
- **Forms**: React Hook Form + Zod
- **Image Processing**: sharp (zum Optimieren von Uploads)
- **Maps**: React-Leaflet
- **Cookies**: vanilla-cookieconsent

## Funktionen

### ✅ Authentifizierung & Rollen
- NextAuth v5 mit Credentials Provider
- 3 Rollen: ADMIN, EDITOR, MEMBER
- Geschützte Routen:
  - `/admin` → Nur ADMIN und EDITOR
  - `/internal` → Alle authentifizierten Benutzer
  - `/admin/settings` → Nur ADMIN

### ✅ Datenbank-Schema (Prisma)
- **User**: E-Mail/Passwort (bcrypt), Name, Rolle
- **Settings**: JSON-Feld für Konfigurationen
- **Incident**: Einsatzberichte mit Bildern, GPS-Koordinaten, Slug
- **Event**: Veranstaltungen
- **Page**: Dynamische Custom-Pages

### ✅ SEO & Metadata
- Dynamische `generateMetadata()` für Open Graph Tags
- WhatsApp/Facebook Vorschau mit og:image
- `sitemap.ts` und `robots.ts` für Suchmaschinen
- Statische Generierung für Einsatzberichte

### ✅ Cookie-Consent & Datenschutz
- Cookie-Consent-Banner mit Kategorien (Notwendig, Funktional, Analyse, Marketing)
- Blockierung externer Skripte (Maps, YouTube) bis zur Zustimmung
- Platzhalter für blockierte Inhalte

### ✅ Asset Management
- Upload-API-Route `/api/upload`
- Automatische Konvertierung zu WebP mit sharp
- Resize auf max. 1920px
- Strukturierte Speicherung: `./public/uploads/{year}/{month}/`
- Nur ADMIN und EDITOR können hochladen

## Setup & Installation

### 1. Repository klonen und Dependencies installieren

```bash
git clone <repository-url>
cd WITS-Vereine
npm install
```

### 2. Environment-Variablen konfigurieren

Kopieren Sie `.env.example` zu `.env` und passen Sie die Werte an:

```bash
cp .env.example .env
```

Wichtige Variablen:

```env
DATABASE_URL="mysql://user:password@localhost:3306/vereine_saas"
NEXTAUTH_SECRET="your-secret-key"  # Generieren: openssl rand -base64 32
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Datenbank einrichten

```bash
# Prisma Client generieren
npm run prisma:generate

# Datenbank-Schema migrieren
npm run prisma:migrate

# Optional: Prisma Studio öffnen
npm run prisma:studio
```

### 4. Ersten Admin-Benutzer erstellen

Sie müssen manuell einen ersten Benutzer in der Datenbank erstellen. Verwenden Sie Prisma Studio oder ein SQL-Script:

```typescript
// scripts/create-admin.ts (Beispiel)
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await hash('IhrPasswort', 12)

  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: password,
      name: 'Administrator',
      role: 'ADMIN',
    },
  })

  console.log('Admin erstellt:', admin)
}

main()
```

### 5. Entwicklungsserver starten

```bash
npm run dev
```

Die Anwendung läuft jetzt auf [http://localhost:3000](http://localhost:3000)

## Projektstruktur

```
├── app/
│   ├── (public)/              # Öffentliche Seiten
│   ├── admin/                 # Admin-Bereich (geschützt)
│   ├── internal/              # Interner Bereich (geschützt)
│   ├── login/                 # Login-Seite
│   ├── einsaetze/             # Einsatzberichte
│   │   └── [slug]/           # Dynamische Einsatz-Detail-Seite
│   ├── api/
│   │   ├── auth/             # NextAuth API Routes
│   │   └── upload/           # Upload-API mit sharp
│   ├── layout.tsx            # Root Layout
│   ├── page.tsx              # Homepage
│   ├── sitemap.ts            # SEO Sitemap
│   └── robots.ts             # SEO Robots
│
├── components/
│   ├── ui/                   # Shadcn UI Komponenten
│   ├── cookie-consent-banner.tsx
│   ├── incident-map.tsx
│   └── map-placeholder.tsx
│
├── lib/
│   ├── prisma.ts             # Prisma Client Singleton
│   ├── utils.ts              # Utility-Funktionen
│   └── cookie-consent.ts     # Cookie-Consent-Logik
│
├── prisma/
│   └── schema.prisma         # Datenbank-Schema
│
├── public/
│   └── uploads/              # Upload-Verzeichnis
│
├── auth.ts                   # NextAuth v5 Konfiguration
├── middleware.ts             # Route-Protection Middleware
└── package.json
```

## Wichtige Routes

### Öffentlich
- `/` - Homepage
- `/einsaetze` - Einsatzberichte-Übersicht
- `/einsaetze/[slug]` - Einzelner Einsatzbericht

### Geschützt (Login erforderlich)
- `/login` - Anmeldung
- `/admin` - Admin-Dashboard (ADMIN + EDITOR)
- `/admin/settings` - Einstellungen (nur ADMIN)
- `/internal` - Interner Bereich (alle Rollen)

### API
- `/api/auth/*` - NextAuth Authentifizierung
- `/api/upload` - Bild-Upload (POST) und Delete (DELETE)

## Deployment auf CloudPanel

### 1. Node.js-App in CloudPanel erstellen

1. Erstellen Sie eine neue Node.js-Anwendung
2. Node Version: 18+ auswählen
3. Repository verknüpfen

### 2. Environment-Variablen setzen

In CloudPanel unter "Environment Variables":

```env
DATABASE_URL="mysql://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="https://ihre-domain.de"
NEXT_PUBLIC_APP_URL="https://ihre-domain.de"
```

### 3. Build-Command konfigurieren

```bash
npm run build
```

### 4. Start-Command konfigurieren

```bash
npm run start
```

### 5. Uploads-Verzeichnis persistent machen

Stellen Sie sicher, dass `/public/uploads` persistent ist und nicht bei jedem Deployment gelöscht wird.

## Entwicklung

### Scripts

```bash
npm run dev          # Entwicklungsserver
npm run build        # Produktions-Build
npm run start        # Produktions-Server
npm run lint         # ESLint
npm run prisma:generate   # Prisma Client generieren
npm run prisma:migrate    # Datenbank migrieren
npm run prisma:studio     # Prisma Studio öffnen
```

### Neue Einsatzberichte erstellen

Verwenden Sie Prisma Studio oder erstellen Sie ein Admin-Interface zum Anlegen von Einsatzberichten:

```typescript
await prisma.incident.create({
  data: {
    title: "Brand in Wohnhaus",
    slug: "brand-wohnhaus-2024-01",
    date: new Date(),
    location: "Hauptstraße 123, Musterstadt",
    coords: { lat: 48.1351, lng: 11.5820 },
    images: ["/uploads/2024/01/image.webp"],
    description: "Beschreibung des Einsatzes...",
    type: "FIRE",
    published: true,
    authorId: "user-id"
  }
})
```

## Lizenz

Proprietär - Alle Rechte vorbehalten
