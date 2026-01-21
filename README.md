# Vereine-SaaS

Mandantenfähige SaaS-Plattform für Vereine (Feuerwehr, Musik, Sport) - gehostet auf CloudPanel (Single Tenant).

---

## Inhaltsverzeichnis

- [Schnellstart](#schnellstart)
- [Tech Stack](#tech-stack)
- [Funktionen](#funktionen)
- [Installation](#installation)
- [Projektstruktur](#projektstruktur)
- [Routen-Übersicht](#routen-übersicht)
- [Konfiguration](#konfiguration)
- [Deployment](#deployment)
- [Entwicklung](#entwicklung)
- [Dokumentation](#dokumentation)

---

## Schnellstart

```bash
# 1. Repository klonen
git clone <repository-url>
cd WITS-Vereine

# 2. Dependencies installieren
npm install

# 3. Environment konfigurieren
cp .env.example .env
# .env anpassen (DATABASE_URL, NEXTAUTH_SECRET, etc.)

# 4. Datenbank einrichten
npm run prisma:generate
npm run prisma:migrate

# 5. Admin-Benutzer erstellen
npm run create-admin

# 6. Server starten
npm run dev
```

Die Anwendung läuft auf [http://localhost:3000](http://localhost:3000)

---

## Tech Stack

| Kategorie | Technologie |
|-----------|-------------|
| **Framework** | Next.js 14+ (App Router) |
| **Sprache** | TypeScript |
| **Datenbank** | MySQL (via Prisma ORM) |
| **Authentifizierung** | NextAuth.js v5 (Credentials Provider) |
| **UI** | Tailwind CSS + Shadcn UI |
| **Forms** | React Hook Form + Zod |
| **Image Processing** | sharp (WebP-Optimierung) |
| **Maps** | React-Leaflet |
| **Cookies** | Custom Cookie-Consent |

---

## Funktionen

### Authentifizierung & Rollen

| Rolle | Zugriff |
|-------|---------|
| `ADMIN` | Vollzugriff inkl. Einstellungen & Benutzerverwaltung |
| `EDITOR` | Admin-Bereich & Inhalte bearbeiten |
| `MEMBER` | Interner Bereich |

### Datenbank-Modelle

| Modell | Beschreibung |
|--------|--------------|
| `User` | E-Mail/Passwort (bcrypt), Name, Rolle |
| `Incident` | Einsatzberichte mit Bildern, GPS, Slug |
| `Event` | Veranstaltungen |
| `Page` | Dynamische Custom-Pages |
| `Settings` | JSON-Feld für Konfigurationen |

### Weitere Features

- **SEO**: Dynamische Metadata, Open Graph, Sitemap, robots.txt
- **Cookie-Consent**: DSGVO-konform mit 4 Kategorien
- **Asset Management**: WebP-Konvertierung, max. 1920px, strukturierte Speicherung

---

## Installation

Detaillierte Anleitung: [docs/INSTALLATION.md](docs/INSTALLATION.md)

### Kurzfassung

1. **Dependencies installieren**
   ```bash
   npm install
   ```

2. **Environment konfigurieren**
   ```bash
   cp .env.example .env
   ```

   Wichtige Variablen:
   ```env
   DATABASE_URL="mysql://user:password@localhost:3306/vereine_saas"
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

3. **Datenbank einrichten**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. **Admin erstellen**
   ```bash
   npm run create-admin
   ```

---

## Projektstruktur

```
WITS-Vereine/
├── app/                      # Next.js App Router
│   ├── admin/               # Admin-Bereich (geschützt)
│   ├── api/                 # API-Routen
│   │   ├── auth/           # NextAuth
│   │   └── upload/         # Bild-Upload
│   ├── einsaetze/          # Einsatzberichte
│   ├── internal/           # Interner Bereich
│   ├── login/              # Login-Seite
│   ├── layout.tsx          # Root Layout
│   ├── page.tsx            # Homepage
│   ├── sitemap.ts          # SEO
│   └── robots.ts           # SEO
│
├── components/              # React-Komponenten
│   ├── ui/                 # Shadcn UI
│   ├── cookie-consent-banner.tsx
│   ├── incident-map.tsx
│   └── map-placeholder.tsx
│
├── lib/                     # Utility-Funktionen
│   ├── prisma.ts           # Prisma Client
│   ├── utils.ts            # Hilfsfunktionen
│   └── cookie-consent.ts   # Cookie-Logik
│
├── prisma/
│   └── schema.prisma       # Datenbank-Schema
│
├── scripts/                 # Hilfsskripte
│   └── create-admin.ts     # Admin erstellen
│
├── docs/                    # Dokumentation
│   ├── INSTALLATION.md     # Installationsanleitung
│   ├── DEPLOYMENT.md       # Deployment-Guide
│   └── API.md              # API-Dokumentation
│
├── auth.ts                  # NextAuth-Konfiguration
├── middleware.ts            # Route-Protection
└── package.json
```

---

## Routen-Übersicht

### Öffentliche Seiten

| Route | Beschreibung |
|-------|--------------|
| `/` | Homepage |
| `/einsaetze` | Einsatzberichte-Übersicht |
| `/einsaetze/[slug]` | Einzelner Einsatzbericht |
| `/login` | Anmeldung |

### Geschützte Seiten

| Route | Zugriff | Beschreibung |
|-------|---------|--------------|
| `/admin` | ADMIN, EDITOR | Dashboard |
| `/admin/settings` | ADMIN | Einstellungen |
| `/internal` | Alle Rollen | Interner Bereich |

### API-Endpunkte

| Methode | Route | Beschreibung |
|---------|-------|--------------|
| `*` | `/api/auth/*` | NextAuth Authentifizierung |
| `POST` | `/api/upload` | Bild hochladen |
| `DELETE` | `/api/upload` | Bild löschen |

---

## Konfiguration

### Environment-Variablen

| Variable | Beschreibung | Beispiel |
|----------|--------------|----------|
| `DATABASE_URL` | MySQL-Verbindung | `mysql://user:pass@localhost:3306/db` |
| `NEXTAUTH_SECRET` | Auth-Verschlüsselung | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | App-URL | `http://localhost:3000` |
| `NEXT_PUBLIC_APP_URL` | Öffentliche URL | `http://localhost:3000` |
| `UPLOAD_MAX_SIZE` | Max. Upload-Größe | `10485760` (10MB) |
| `UPLOAD_ALLOWED_TYPES` | Erlaubte Dateitypen | `image/jpeg,image/png,image/webp` |

---

## Deployment

Detaillierte Anleitung: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

### CloudPanel (Kurzfassung)

1. **Node.js-App erstellen** (Node 18+)
2. **Environment-Variablen setzen**
3. **Build-Command**: `npm run build`
4. **Start-Command**: `npm run start`
5. **Uploads-Verzeichnis** persistent konfigurieren

---

## Entwicklung

### NPM-Scripts

| Script | Beschreibung |
|--------|--------------|
| `npm run dev` | Entwicklungsserver |
| `npm run build` | Produktions-Build |
| `npm run start` | Produktions-Server |
| `npm run lint` | ESLint ausführen |
| `npm run prisma:generate` | Prisma Client generieren |
| `npm run prisma:migrate` | Datenbank migrieren |
| `npm run prisma:studio` | Prisma Studio öffnen |
| `npm run create-admin` | Admin-Benutzer erstellen |

### Einsatzbericht erstellen (Beispiel)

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

---

## Dokumentation

Weitere Dokumentation im `docs/` Ordner:

| Dokument | Beschreibung |
|----------|--------------|
| [INSTALLATION.md](docs/INSTALLATION.md) | Ausführliche Installationsanleitung |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | Deployment auf CloudPanel |
| [API.md](docs/API.md) | API-Dokumentation |

---

## Lizenz

Proprietär - Alle Rechte vorbehalten
