# Deployment-Anleitung

Anleitung zum Deployment der Vereine-SaaS Plattform auf CloudPanel.

---

## Inhaltsverzeichnis

- [Voraussetzungen](#voraussetzungen)
- [CloudPanel einrichten](#cloudpanel-einrichten)
- [Datenbank erstellen](#datenbank-erstellen)
- [Anwendung deployen](#anwendung-deployen)
- [SSL konfigurieren](#ssl-konfigurieren)
- [Uploads konfigurieren](#uploads-konfigurieren)
- [Wartung & Updates](#wartung--updates)
- [Troubleshooting](#troubleshooting)

---

## Voraussetzungen

- Server mit CloudPanel installiert
- Domain auf Server verweisend (A-Record)
- SSH-Zugang zum Server
- Git-Repository mit dem Projekt

---

## CloudPanel einrichten

### 1. Node.js-Anwendung erstellen

1. Im CloudPanel einloggen
2. **Sites** > **Add Site** > **Node.js**
3. Konfigurieren:
   - **Domain**: `ihre-domain.de`
   - **Node.js Version**: `18` oder höher
   - **App Port**: `3000`

### 2. Repository verknüpfen

```bash
# Per SSH verbinden
ssh user@server-ip

# In das App-Verzeichnis wechseln
cd /home/cloudpanel/htdocs/ihre-domain.de

# Repository klonen
git clone <repository-url> .
```

---

## Datenbank erstellen

### 1. MySQL-Datenbank anlegen

Im CloudPanel unter **Databases**:

1. **Add Database**
2. Eingaben:
   - **Database Name**: `vereine_saas`
   - **Database User**: `vereine`
   - **Password**: Sicheres Passwort generieren

### 2. Verbindungsdaten notieren

```
Host: 127.0.0.1
Port: 3306
Database: vereine_saas
User: vereine
Password: <generiertes-passwort>
```

---

## Anwendung deployen

### 1. Environment-Variablen setzen

Im CloudPanel unter **Sites** > **ihre-domain.de** > **Environment Variables**:

```env
DATABASE_URL="mysql://vereine:<passwort>@127.0.0.1:3306/vereine_saas"
NEXTAUTH_SECRET="<generierter-secret>"
NEXTAUTH_URL="https://ihre-domain.de"
NEXT_PUBLIC_APP_URL="https://ihre-domain.de"
NODE_ENV="production"
```

**Secret generieren:**
```bash
openssl rand -base64 32
```

### 2. Dependencies installieren

```bash
cd /home/cloudpanel/htdocs/ihre-domain.de
npm install
```

### 3. Prisma einrichten

```bash
# Client generieren
npm run prisma:generate

# Datenbank migrieren
npm run prisma:migrate
```

### 4. Build erstellen

```bash
npm run build
```

### 5. Start-Command konfigurieren

Im CloudPanel unter **Sites** > **Start Command**:

```bash
npm run start
```

### 6. Anwendung starten

Im CloudPanel: **Sites** > **ihre-domain.de** > **Start**

---

## SSL konfigurieren

### Let's Encrypt (empfohlen)

1. Im CloudPanel: **Sites** > **ihre-domain.de** > **SSL/TLS**
2. **Actions** > **New Let's Encrypt Certificate**
3. Warten bis Zertifikat erstellt ist
4. **Force HTTPS** aktivieren

---

## Uploads konfigurieren

### 1. Upload-Verzeichnis erstellen

```bash
mkdir -p /home/cloudpanel/htdocs/ihre-domain.de/public/uploads
chmod 755 /home/cloudpanel/htdocs/ihre-domain.de/public/uploads
```

### 2. Persistenz sicherstellen

Das `public/uploads` Verzeichnis sollte bei Git-Pulls nicht überschrieben werden.

**.gitignore** enthält bereits:
```
public/uploads/*
!public/uploads/.gitkeep
```

### 3. Backup-Strategie

Regelmäßige Backups des Upload-Verzeichnisses:

```bash
# Tägliches Backup (z.B. via Cron)
tar -czf /backups/uploads-$(date +%Y%m%d).tar.gz /home/cloudpanel/htdocs/ihre-domain.de/public/uploads
```

---

## Wartung & Updates

### Code-Updates deployen

```bash
cd /home/cloudpanel/htdocs/ihre-domain.de

# Neueste Änderungen holen
git pull origin main

# Dependencies aktualisieren
npm install

# Prisma-Änderungen anwenden
npm run prisma:generate
npm run prisma:migrate

# Neu builden
npm run build

# Anwendung neustarten (im CloudPanel oder via CLI)
```

### Datenbank-Backup

```bash
# Manuelles Backup
mysqldump -u vereine -p vereine_saas > backup-$(date +%Y%m%d).sql

# Backup wiederherstellen
mysql -u vereine -p vereine_saas < backup-20240101.sql
```

### Logs prüfen

```bash
# Application Logs
tail -f /home/cloudpanel/htdocs/ihre-domain.de/.next/server/app.log

# CloudPanel Logs
tail -f /home/cloudpanel/logs/ihre-domain.de/access.log
tail -f /home/cloudpanel/logs/ihre-domain.de/error.log
```

---

## Troubleshooting

### "502 Bad Gateway"

**Problem**: Die Node.js-Anwendung läuft nicht.

**Lösungen**:
1. Prüfen Sie, ob die App läuft: Im CloudPanel > Sites > Status
2. Starten Sie die App neu
3. Prüfen Sie die Logs auf Fehler
4. Stellen Sie sicher, dass Port 3000 korrekt konfiguriert ist

### "Database connection failed"

**Problem**: Keine Verbindung zur Datenbank.

**Lösungen**:
1. Prüfen Sie die `DATABASE_URL` in den Environment-Variablen
2. Stellen Sie sicher, dass die Datenbank existiert
3. Prüfen Sie Benutzername und Passwort

### "ENOENT: uploads"

**Problem**: Upload-Verzeichnis fehlt.

**Lösung**:
```bash
mkdir -p public/uploads
chmod 755 public/uploads
```

### "Memory issues"

**Problem**: Anwendung stürzt wegen Speichermangel ab.

**Lösung**: Node.js Memory-Limit erhöhen in den Environment-Variablen:
```env
NODE_OPTIONS="--max-old-space-size=512"
```

### "Build failed"

**Problem**: `npm run build` schlägt fehl.

**Lösungen**:
1. Prüfen Sie die Fehlermeldung
2. Stellen Sie sicher, dass alle Dependencies installiert sind
3. Führen Sie `npm run prisma:generate` aus
4. Prüfen Sie TypeScript-Fehler: `npm run lint`

---

## Checkliste für Go-Live

- [ ] Domain zeigt auf Server (DNS)
- [ ] SSL-Zertifikat aktiv
- [ ] Environment-Variablen gesetzt (Produktion!)
- [ ] Datenbank migriert
- [ ] Admin-Benutzer erstellt
- [ ] Upload-Verzeichnis existiert
- [ ] Backup-Strategie eingerichtet
- [ ] Monitoring eingerichtet (optional)
- [ ] NEXTAUTH_URL auf HTTPS-Domain gesetzt
