import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { prisma } from '@/lib/prisma'
import { formatDate } from '@/lib/utils'
import dynamic from 'next/dynamic'

// Dynamically import map component (client-side only)
const IncidentMap = dynamic(
  () => import('@/components/incident-map'),
  { ssr: false }
)

type Props = {
  params: { slug: string }
}

// Generate static metadata with SEO tags
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const incident = await prisma.incident.findUnique({
    where: { slug: params.slug, published: true },
  })

  if (!incident) {
    return {
      title: 'Einsatz nicht gefunden',
    }
  }

  // Get first image for og:image
  const images = incident.images as string[] | null
  const firstImage = images && images.length > 0 ? images[0] : null
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  return {
    title: incident.title,
    description: incident.description?.substring(0, 160) || `Einsatzbericht: ${incident.title}`,
    openGraph: {
      title: incident.title,
      description: incident.description?.substring(0, 160) || `Einsatzbericht: ${incident.title}`,
      type: 'article',
      publishedTime: incident.createdAt.toISOString(),
      modifiedTime: incident.updatedAt.toISOString(),
      url: `${baseUrl}/einsaetze/${incident.slug}`,
      images: firstImage ? [
        {
          url: firstImage.startsWith('http') ? firstImage : `${baseUrl}${firstImage}`,
          width: 1200,
          height: 630,
          alt: incident.title,
        }
      ] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: incident.title,
      description: incident.description?.substring(0, 160) || `Einsatzbericht: ${incident.title}`,
      images: firstImage ? [firstImage.startsWith('http') ? firstImage : `${baseUrl}${firstImage}`] : [],
    },
  }
}

// Generate static paths for all published incidents
export async function generateStaticParams() {
  const incidents = await prisma.incident.findMany({
    where: { published: true },
    select: { slug: true },
  })

  return incidents.map((incident) => ({
    slug: incident.slug,
  }))
}

export default async function IncidentPage({ params }: Props) {
  const incident = await prisma.incident.findUnique({
    where: { slug: params.slug, published: true },
    include: {
      author: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  })

  if (!incident) {
    notFound()
  }

  const images = incident.images as string[] | null
  const coords = incident.coords as { lat: number; lng: number } | null

  return (
    <main className="min-h-screen">
      {/* Header */}
      <div className="bg-muted/50 border-b">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-sm text-muted-foreground mb-2">
              Einsatzbericht · {formatDate(incident.date)}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              {incident.title}
            </h1>
            {incident.location && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{incident.location}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Images */}
          {images && images.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {images.map((image, index) => (
                <div key={index} className="relative aspect-video rounded-lg overflow-hidden">
                  <Image
                    src={image}
                    alt={`${incident.title} - Bild ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Description */}
          {incident.description && (
            <div className="prose prose-lg max-w-none">
              <p className="whitespace-pre-wrap">{incident.description}</p>
            </div>
          )}

          {/* Map */}
          {coords && (
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold">Einsatzort</h2>
              <IncidentMap coords={coords} location={incident.location} />
            </div>
          )}

          {/* Metadata */}
          <div className="border-t pt-6 text-sm text-muted-foreground space-y-1">
            <div>Einsatzart: {incident.type}</div>
            {incident.author?.name && (
              <div>Veröffentlicht von: {incident.author.name}</div>
            )}
            <div>Stand: {formatDate(incident.updatedAt)}</div>
          </div>

          {/* Back button */}
          <div className="pt-6">
            <a
              href="/einsaetze"
              className="inline-flex items-center gap-2 text-primary hover:underline"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Zurück zu allen Einsätzen
            </a>
          </div>
        </div>
      </div>
    </main>
  )
}
