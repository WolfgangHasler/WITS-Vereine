import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/auth"

export default auth((req) => {
  const { pathname } = req.nextUrl
  const session = req.auth

  // Protected admin routes
  if (pathname.startsWith('/admin')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    // Only ADMIN and EDITOR can access admin area
    if (session.user.role !== 'ADMIN' && session.user.role !== 'EDITOR') {
      return NextResponse.redirect(new URL('/', req.url))
    }
  }

  // Protected internal routes
  if (pathname.startsWith('/internal')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    // All authenticated users (ADMIN, EDITOR, MEMBER) can access internal area
  }

  // Settings routes - only ADMIN
  if (pathname.startsWith('/admin/settings')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', req.url))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/admin/:path*',
    '/internal/:path*',
  ]
}
