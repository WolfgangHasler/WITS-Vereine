import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export default async function InternalPage() {
  const session = await auth()

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen">
      <div className="bg-muted/50 border-b">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl md:text-5xl font-bold">Interner Bereich</h1>
          <p className="text-muted-foreground mt-2">
            Willkommen im geschützten Mitgliederbereich
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-background border rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">
              Hallo, {session.user.name || session.user.email}!
            </h2>
            <p className="text-muted-foreground">
              Dies ist ein geschützter Bereich, der nur für angemeldete Mitglieder zugänglich ist.
              Hier können Sie interne Informationen, Dokumente und Ressourcen finden.
            </p>
          </div>

          <div className="mt-8 grid md:grid-cols-2 gap-6">
            <div className="p-6 border rounded-lg">
              <h3 className="font-semibold text-lg mb-2">Dokumente</h3>
              <p className="text-sm text-muted-foreground">
                Zugriff auf interne Dokumente und Ressourcen
              </p>
            </div>
            <div className="p-6 border rounded-lg">
              <h3 className="font-semibold text-lg mb-2">Kalender</h3>
              <p className="text-sm text-muted-foreground">
                Übersicht über kommende Termine und Events
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
