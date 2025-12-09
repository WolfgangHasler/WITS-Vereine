import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <h1 className="text-4xl md:text-6xl font-bold">
          Vereine-SaaS
        </h1>
        <p className="text-xl text-muted-foreground">
          Mandantenfähige SaaS-Plattform für Feuerwehr, Musik- und Sportvereine
        </p>

        <div className="flex gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/einsaetze">
              Einsatzberichte
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/login">
              Anmelden
            </Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold text-lg mb-2">Einsatzberichte</h3>
            <p className="text-sm text-muted-foreground">
              Dokumentieren und teilen Sie Ihre Einsätze mit der Öffentlichkeit
            </p>
          </div>
          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold text-lg mb-2">Veranstaltungen</h3>
            <p className="text-sm text-muted-foreground">
              Verwalten Sie Ihre Events und informieren Sie Mitglieder
            </p>
          </div>
          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold text-lg mb-2">Interner Bereich</h3>
            <p className="text-sm text-muted-foreground">
              Geschützter Bereich für Mitglieder mit erweiterten Funktionen
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
