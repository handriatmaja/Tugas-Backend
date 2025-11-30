import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import pinoHttp from 'pino-http'
import dotenv from 'dotenv'
import prisma from './prisma'
import logger from './logger'
import usersRouter from './routes/users'
import productsRouter from './routes/products'

dotenv.config()

const app = express()

// Middleware
app.use(helmet())
app.use(express.json())

// CORS - only allow configured origins
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true)
    if (allowed.length === 0) return cb(new Error('No origins configured'))
    if (allowed.includes(origin)) return cb(null, true)
    cb(new Error('Origin not allowed'))
  }
}))

// Logging
app.use(pinoHttp({ logger }))

// Rate limiting for API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
})
app.use('/api', apiLimiter)

// Routes
app.use('/api/users', usersRouter)
app.use('/api/products', productsRouter)

// health
app.get('/health', (req, res) => res.json({ ok: true }))

const port = Number(process.env.PORT || 4000)

const server = app.listen(port, () => {
  logger.info({ port }, 'Server listening')
})

// Graceful shutdown
const shutdown = async (signal: string) => {
  try {
    logger.info({ signal }, 'Shutdown initiated')
    server.close(async (err) => {
      if (err) {
        logger.error({ err }, 'Error closing server')
        process.exit(1)
      }
      try {
        await prisma.$disconnect()
        logger.info('Prisma disconnected')
      } catch (e) {
        logger.error({ e }, 'Error disconnecting Prisma')
      }
      // give logger a moment to flush
      setTimeout(() => process.exit(0), 200)
    })
  } catch (e) {
    logger.error({ e }, 'Shutdown failed')
    process.exit(1)
  }
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

// catch unhandled rejections & exceptions
process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, 'unhandledRejection')
})
process.on('uncaughtException', (err) => {
  logger.error({ err }, 'uncaughtException')
  // try to shutdown gracefully
  shutdown('uncaughtException')
})
