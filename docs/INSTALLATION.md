# Installationsanleitung

Ausführliche Anleitung zur Installation und Einrichtung der Vereine-SaaS Plattform.

---

## Inhaltsverzeichnis

- [Voraussetzungen](#voraussetzungen)
- [Schritt 1: Repository klonen](#schritt-1-repository-klonen)
- [Schritt 2: Dependencies installieren](#schritt-2-dependencies-installieren)
- [Schritt 3: Environment konfigurieren](#schritt-3-environment-konfigurieren)
- [Schritt 4: Datenbank einrichten](#schritt-4-datenbank-einrichten)
- [Schritt 5: Admin-Benutzer erstellen](#schritt-5-admin-benutzer-erstellen)
- [Schritt 6: Entwicklungsserver starten](#schritt-6-entwicklungsserver-starten)
- [Häufige Probleme](#häufige-probleme)

---

## Voraussetzungen

Stellen Sie sicher, dass folgende Software installiert ist:

| Software | Version | Prüfung |
|----------|---------|---------|
| Node.js | 18+ | `node --version` |
| npm | 9+ | `npm --version` |
| MySQL | 8.0+ | `mysql --version` |
| Git | 2.0+ | `git --version` |

### MySQL-Datenbank erstellen

```sql
-- Als MySQL-Root-User anmelden
mysql -u root -p

-- Datenbank erstellen
CREATE DATABASE vereine_saas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Benutzer erstellen (Passwort anpassen!)
CREATE USER 'vereine'@'localhost' IDENTIFIED BY 'sicheres_passwort';

-- Berechtigungen vergeben
GRANT ALL PRIVILEGES ON vereine_saas.* TO 'vereine'@'localhost';
FLUSH PRIVILEGES;
```

---

## Schritt 1: Repository klonen

```bash
git clone <repository-url>
cd WITS-Vereine
```

---

## Schritt 2: Dependencies installieren

```bash
npm install
```

Dies installiert alle benötigten Pakete:
- Next.js, React, TypeScript
- Prisma ORM
- NextAuth.js
- Tailwind CSS, Shadcn UI
- sharp (Bildverarbeitung)
- React-Leaflet (Karten)

---

## Schritt 3: Environment konfigurieren

### 3.1 Datei erstellen

```bash
cp .env.example .env
```

### 3.2 Variablen anpassen

Öffnen Sie `.env` und passen Sie folgende Werte an:

```env
# Datenbank-Verbindung
DATABASE_URL="mysql://vereine:sicheres_passwort@localhost:3306/vereine_saas"

# NextAuth Konfiguration
NEXTAUTH_SECRET="<zufälliger-string>"
NEXTAUTH_URL="http://localhost:3000"

# App-URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Upload-Einstellungen (optional)
UPLOAD_MAX_SIZE="10485760"
UPLOAD_ALLOWED_TYPES="image/jpeg,image/png,image/webp,image/gif"
```

### 3.3 Secret generieren

Generieren Sie einen sicheren Secret-Key:

```bash
# Option 1: Mit OpenSSL
openssl rand -base64 32

# Option 2: Mit Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Kopieren Sie das Ergebnis in `NEXTAUTH_SECRET`.

---

## Schritt 4: Datenbank einrichten

### 4.1 Prisma Client generieren

```bash
npm run prisma:generate
```

Dies erstellt die TypeScript-Typen für die Datenbank-Modelle.

### 4.2 Datenbank migrieren

```bash
npm run prisma:migrate
```

Dies erstellt alle Tabellen in der Datenbank:
- `User` - Benutzer
- `Account` - OAuth-Accounts (für NextAuth)
- `Session` - Sitzungen
- `VerificationToken` - Verifizierungs-Tokens
- `Incident` - Einsatzberichte
- `Event` - Veranstaltungen
- `Page` - Dynamische Seiten
- `Settings` - Einstellungen

### 4.3 Optional: Prisma Studio öffnen

```bash
npm run prisma:studio
```

Öffnet eine Web-Oberfläche zur Datenbank-Verwaltung unter http://localhost:5555

---

## Schritt 5: Admin-Benutzer erstellen

### Option A: Mit Script (empfohlen)

```bash
npm run create-admin
```

Folgen Sie den Anweisungen im Terminal.

### Option B: Mit Prisma Studio

1. Öffnen Sie Prisma Studio: `npm run prisma:studio`
2. Navigieren Sie zur `User`-Tabelle
3. Klicken Sie auf "Add record"
4. Füllen Sie die Felder aus:
   - `email`: Ihre E-Mail-Adresse
   - `password`: bcrypt-Hash (siehe unten)
   - `name`: Ihr Name
   - `role`: `ADMIN`

### Passwort hashen

```bash
node -e "require('bcryptjs').hash('IhrPasswort', 12).then(console.log)"
```

Das Ergebnis (z.B. `$2a$12$...`) als `password` eintragen.

---

## Schritt 6: Entwicklungsserver starten

```bash
npm run dev
```

Die Anwendung ist nun erreichbar unter:
- **Frontend**: http://localhost:3000
- **Admin**: http://localhost:3000/admin (nach Login)
- **Prisma Studio**: http://localhost:5555 (falls gestartet)

---

## Häufige Probleme

### "Can't reach database server"

**Problem**: Prisma kann keine Verbindung zur Datenbank herstellen.

**Lösung**:
1. Prüfen Sie, ob MySQL läuft: `systemctl status mysql`
2. Prüfen Sie die `DATABASE_URL` in `.env`
3. Testen Sie die Verbindung: `mysql -u vereine -p vereine_saas`

### "NEXTAUTH_SECRET is not set"

**Problem**: Der Secret-Key fehlt.

**Lösung**:
1. Generieren Sie einen Key: `openssl rand -base64 32`
2. Fügen Sie ihn in `.env` ein: `NEXTAUTH_SECRET="..."`

### "Module not found: sharp"

**Problem**: Das sharp-Modul ist nicht richtig installiert.

**Lösung**:
```bash
npm rebuild sharp
# oder
npm install --platform=linux --arch=x64 sharp
```

### "Prisma Client not generated"

**Problem**: Die Prisma-Typen fehlen.

**Lösung**:
```bash
npm run prisma:generate
```

### "Login funktioniert nicht"

**Problem**: Anmeldung schlägt fehl.

**Lösungen**:
1. Prüfen Sie E-Mail und Passwort
2. Stellen Sie sicher, dass der Benutzer existiert (Prisma Studio)
3. Prüfen Sie, ob das Passwort korrekt gehasht ist
4. Prüfen Sie die Browser-Konsole auf Fehler

---

## Nächste Schritte

Nach erfolgreicher Installation:

1. **Einloggen** unter `/login` mit dem Admin-Account
2. **Admin-Bereich** erkunden unter `/admin`
3. **Einsatzberichte** erstellen via Prisma Studio oder Admin-Interface
4. **Deployment** vorbereiten - siehe [DEPLOYMENT.md](DEPLOYMENT.md)
