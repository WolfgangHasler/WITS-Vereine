import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function AdminPage() {
  const session = await auth()

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-muted/50">
      <div className="border-b bg-background">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Admin-Bereich</h1>
          <div className="text-sm">
            <span className="text-muted-foreground">Angemeldet als:</span>{' '}
            <span className="font-medium">{session.user.email}</span>
            <span className="ml-2 text-xs px-2 py-1 rounded bg-primary/10 text-primary">
              {session.user.role}
            </span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link
              href="/admin/incidents"
              className="p-6 bg-background border rounded-lg hover:shadow-lg transition-shadow"
            >
              <h2 className="text-xl font-semibold mb-2">Einsatzberichte</h2>
              <p className="text-sm text-muted-foreground">
                Einsätze verwalten und veröffentlichen
              </p>
            </Link>

            <Link
              href="/admin/events"
              className="p-6 bg-background border rounded-lg hover:shadow-lg transition-shadow"
            >
              <h2 className="text-xl font-semibold mb-2">Veranstaltungen</h2>
              <p className="text-sm text-muted-foreground">
                Events erstellen und bearbeiten
              </p>
            </Link>

            <Link
              href="/admin/pages"
              className="p-6 bg-background border rounded-lg hover:shadow-lg transition-shadow"
            >
              <h2 className="text-xl font-semibold mb-2">Seiten</h2>
              <p className="text-sm text-muted-foreground">
                Dynamische Seiten verwalten
              </p>
            </Link>

            {session.user.role === 'ADMIN' && (
              <>
                <Link
                  href="/admin/users"
                  className="p-6 bg-background border rounded-lg hover:shadow-lg transition-shadow"
                >
                  <h2 className="text-xl font-semibold mb-2">Benutzer</h2>
                  <p className="text-sm text-muted-foreground">
                    Benutzerverwaltung und Rollen
                  </p>
                </Link>

                <Link
                  href="/admin/settings"
                  className="p-6 bg-background border rounded-lg hover:shadow-lg transition-shadow"
                >
                  <h2 className="text-xl font-semibold mb-2">Einstellungen</h2>
                  <p className="text-sm text-muted-foreground">
                    Systemeinstellungen und Konfiguration
                  </p>
                </Link>
              </>
            )}

            <Link
              href="/admin/upload"
              className="p-6 bg-background border rounded-lg hover:shadow-lg transition-shadow"
            >
              <h2 className="text-xl font-semibold mb-2">Medien</h2>
              <p className="text-sm text-muted-foreground">
                Bilder und Dateien hochladen
              </p>
            </Link>
          </div>

          <div className="mt-12 flex gap-4">
            <Button asChild variant="outline">
              <Link href="/">Zur Startseite</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/api/auth/signout">Abmelden</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
