#!/usr/bin/env node

/**
 * Admin-Benutzer Erstellungs-Script
 *
 * Verwendung: npm run create-admin
 *
 * Erstellt einen Admin-Benutzer in der Datenbank.
 */

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const readline = require('readline')

const prisma = new PrismaClient()

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer)
    })
  })
}

function questionHidden(prompt) {
  return new Promise((resolve) => {
    process.stdout.write(prompt)

    const stdin = process.stdin
    const wasRaw = stdin.isRaw
    stdin.setRawMode(true)
    stdin.resume()

    let password = ''

    stdin.on('data', function handler(char) {
      char = char.toString()

      switch (char) {
        case '\n':
        case '\r':
        case '\u0004':
          stdin.setRawMode(wasRaw)
          stdin.removeListener('data', handler)
          stdin.pause()
          console.log()
          resolve(password)
          break
        case '\u007F': // Backspace
          password = password.slice(0, -1)
          break
        default:
          password += char
          break
      }
    })
  })
}

async function main() {
  console.log('\n=================================')
  console.log('  Admin-Benutzer erstellen')
  console.log('=================================\n')

  try {
    // Check database connection
    await prisma.$connect()
    console.log('Datenbankverbindung erfolgreich.\n')

    // Check if admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    })

    if (existingAdmin) {
      console.log('Hinweis: Es existiert bereits ein Admin-Benutzer:')
      console.log(`  E-Mail: ${existingAdmin.email}`)
      console.log(`  Name: ${existingAdmin.name || '(nicht gesetzt)'}\n`)

      const proceed = await question('Trotzdem neuen Admin erstellen? (j/N): ')
      if (proceed.toLowerCase() !== 'j') {
        console.log('\nAbgebrochen.')
        process.exit(0)
      }
      console.log()
    }

    // Get user input
    const email = await question('E-Mail: ')
    if (!email || !email.includes('@')) {
      console.error('\nFehler: Ungültige E-Mail-Adresse.')
      process.exit(1)
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      console.error(`\nFehler: E-Mail "${email}" ist bereits vergeben.`)
      process.exit(1)
    }

    const name = await question('Name: ')
    const password = await questionHidden('Passwort: ')

    if (!password || password.length < 8) {
      console.error('\nFehler: Passwort muss mindestens 8 Zeichen lang sein.')
      process.exit(1)
    }

    const passwordConfirm = await questionHidden('Passwort bestätigen: ')

    if (password !== passwordConfirm) {
      console.error('\nFehler: Passwörter stimmen nicht überein.')
      process.exit(1)
    }

    console.log('\nErstelle Admin-Benutzer...')

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
        role: 'ADMIN'
      }
    })

    console.log('\n=================================')
    console.log('  Admin erfolgreich erstellt!')
    console.log('=================================')
    console.log(`\n  E-Mail: ${user.email}`)
    console.log(`  Name: ${user.name || '(nicht gesetzt)'}`)
    console.log(`  Rolle: ${user.role}`)
    console.log(`  ID: ${user.id}`)
    console.log('\nSie können sich jetzt unter /login anmelden.\n')

  } catch (error) {
    console.error('\nFehler:', error.message)

    if (error.message.includes('Can\'t reach database')) {
      console.error('\nStellen Sie sicher, dass:')
      console.error('  1. MySQL läuft')
      console.error('  2. DATABASE_URL in .env korrekt ist')
      console.error('  3. Die Datenbank existiert')
    }

    process.exit(1)
  } finally {
    await prisma.$disconnect()
    rl.close()
  }
}

main()
