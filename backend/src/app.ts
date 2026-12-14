import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './lib/errors.js'
import academicsRouter from './routes/academics.js'
import adminRouter from './routes/admin.js'
import adminAcademicRouter from './routes/admin-academic.js'
import adminNoticesRouter from './routes/admin-notices.js'
import authRouter from './routes/auth.js'
import noticesRouter from './routes/notices.js'
import examsRouter from './routes/exams.js'
import coursesRouter from './routes/courses.js'
import feesRouter from './routes/fees.js'
import helpRouter from './routes/help.js'
import registrationsRouter from './routes/registrations.js'
import resultsRouter from './routes/results.js'

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)
  app.disable('x-powered-by')

  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'orbit-api' })
  })

  app.use('/api/auth', authRouter)
  app.use('/api/fees', feesRouter)
  app.use('/api/courses', coursesRouter)
  app.use('/api/registrations', registrationsRouter)
  app.use('/api/exams', examsRouter)
  app.use('/api/results', resultsRouter)
  app.use('/api/academics', academicsRouter)
  app.use('/api/notices', noticesRouter)
  app.use('/api/help', helpRouter)
  app.use('/api/admin', adminRouter)
  app.use('/api/admin', adminAcademicRouter)
  app.use('/api/admin', adminNoticesRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
