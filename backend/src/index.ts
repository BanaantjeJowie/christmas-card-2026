import express, { Request, Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Load environment variables
dotenv.config()

const require = createRequire(import.meta.url)
const currentDirectory = path.dirname(fileURLToPath(import.meta.url))

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}))
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '10'),
  message: {
    error: 'Te veel pogingen. Probeer het later opnieuw.',
  },
  standardHeaders: true,
  legacyHeaders: false,
})

// Apply rate limiter to submit endpoint
app.post('/api/submit', limiter, async (req: Request, res: Response) => {
  try {
    const { name, reply, favouriteMemory } = req.body

    // Validate input
    if (!name || !favouriteMemory) {
      return res.status(400).json({
        error: 'Naam en favoriete herinnering zijn verplicht.',
      })
    }

    // Sanitize input
    const sanitized = {
      name: String(name).trim().slice(0, 100),
      reply: String(reply || '').trim().slice(0, 500),
      favouriteMemory: String(favouriteMemory).trim().slice(0, 500),
    }

    if (sanitized.name.length === 0) {
      return res.status(400).json({
        error: 'Naam mag niet leeg zijn.',
      })
    }

    if (sanitized.favouriteMemory.length === 0) {
      return res.status(400).json({
        error: 'Favoriete herinnering mag niet leeg zijn.',
      })
    }

    // Store in CSV
    await storeInCsv(sanitized)

    // Send to Discord
    await sendToDiscord(sanitized)

    res.status(200).json({
      success: true,
      message: 'Bericht succesvol verzonden!',
    })
  } catch (error) {
    console.error('Error processing submission:', error)
    res.status(500).json({
      error: 'Er is een fout opgetreden bij het verwerken van uw bericht.',
    })
  }
})

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  })
})

// The standalone Dockerfile serves the built frontend from this process.
// In Compose, Nginx serves the frontend separately, so this stays inactive.
const frontendDirectory = path.resolve(currentDirectory, '../../frontend/dist')
if (fs.existsSync(path.join(frontendDirectory, 'index.html'))) {
  app.use(express.static(frontendDirectory))
  app.get('/{*path}', (req: Request, res: Response, next) => {
    if (req.path.startsWith('/api/')) return next()
    res.sendFile(path.join(frontendDirectory, 'index.html'))
  })
}

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
})

// CSV Storage
async function storeInCsv(data: {
  name: string
  reply: string
  favouriteMemory: string
}): Promise<void> {
  const createCsvWriter = require('csv-writer').createObjectCsvWriter
  const path = require('path')
  const fs = require('fs')

  const csvPath = process.env.CSV_FILE_PATH || path.join(__dirname, '..', 'data', 'responses.csv')

  // Ensure directory exists
  const csvDir = path.dirname(csvPath)
  if (!fs.existsSync(csvDir)) {
    fs.mkdirSync(csvDir, { recursive: true })
  }

  const csvWriter = createCsvWriter({
    path: csvPath,
    header: [
      { id: 'timestamp', title: 'Timestamp' },
      { id: 'name', title: 'Name' },
      { id: 'reply', title: 'Reply' },
      { id: 'favouriteMemory', title: 'FavouriteMemory' },
    ],
    encoding: 'utf-8',
    alwaysQuote: true,
  })

  const record = {
    timestamp: new Date().toISOString(),
    name: escapeCsvField(data.name),
    reply: escapeCsvField(data.reply),
    favouriteMemory: escapeCsvField(data.favouriteMemory),
  }

  // Check if file exists and has headers
  const fileExists = fs.existsSync(csvPath)
  if (!fileExists) {
    await csvWriter.writeRecords([])
  }

  await csvWriter.writeRecords([record])
}

// CSV field escaping
function escapeCsvField(field: string): string {
  // Escape double quotes
  let escaped = field.replace(/"/g, '""')
  // Wrap in quotes if contains comma, quote, or newline
  if (escaped.includes(',') || escaped.includes('"') || escaped.includes('\n')) {
    escaped = `"${escaped}"`
  }
  return escaped
}

// Discord Integration
async function sendToDiscord(data: {
  name: string
  reply: string
  favouriteMemory: string
}): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL

  if (!webhookUrl) {
    console.warn('DISCORD_WEBHOOK_URL not configured. Skipping Discord notification.')
    return
  }

  const embed = {
    title: 'Nieuwe kerstkaartreactie!',
    description: 'Een bezoeker heeft gereageerd op je kerstkaart.',
    color: 15105570, // Christmas red/gold color
    fields: [
      {
        name: 'Naam',
        value: escapeDiscordMarkdown(data.name),
        inline: false,
      },
      {
        name: 'Reactie',
        value: escapeDiscordMarkdown(data.reply) || '*Geen reactie*',
        inline: false,
      },
      {
        name: 'Favoriete herinnering',
        value: escapeDiscordMarkdown(data.favouriteMemory),
        inline: false,
      },
    ],
    footer: {
      text: 'Kerstkaart • banaantjejowie.com',
    },
    timestamp: new Date().toISOString(),
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        embeds: [embed],
        username: 'Kerstkaart Bot',
        avatar_url: 'https://cdn-icons-png.flaticon.com/512/1240/1240679.png',
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('Discord webhook failed:', errorData)
      throw new Error('Discord webhook failed')
    }
  } catch (error) {
    console.error('Failed to send to Discord:', error)
    throw error
  }
}

// Escape Discord markdown
function escapeDiscordMarkdown(text: string): string {
  return text
    .replace(/[*_`~]/g, '')
    .replace(/\|/g, '')
    .replace(/>/g, '')
}
