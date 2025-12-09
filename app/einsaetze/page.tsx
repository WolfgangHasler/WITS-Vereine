import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { formatDate } from '@/lib/utils'

export const metadata = {
  title: 'Einsatzberichte',
  description: 'Übersicht aller Einsatzberichte',
}

export default async function IncidentsPage() {
  const incidents = await prisma.incident.findMany({
    where: { published: true },
    orderBy: { date: 'desc' },
    take: 20,
  })

  return (
    <main className="min-h-screen">
      <div className="bg-muted/50 border-b">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl md:text-5xl font-bold">Einsatzberichte</h1>
          <p className="text-muted-foreground mt-2">
            Alle aktuellen Einsätze im Überblick
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {incidents.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              Keine Einsatzberichte vorhanden.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {incidents.map((incident) => (
              <Link
                key={incident.id}
                href={`/einsaetze/${incident.slug}`}
                className="group border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <div className="text-sm text-muted-foreground mb-2">
                    {formatDate(incident.date)}
                  </div>
                  <h2 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                    {incident.title}
                  </h2>
                  {incident.location && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      <span>{incident.location}</span>
                    </div>
                  )}
                  {incident.description && (
                    <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                      {incident.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
