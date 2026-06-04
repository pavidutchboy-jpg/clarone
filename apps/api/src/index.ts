import express, { type Express } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'
import { requestId } from './middleware/requestId.js'
import authRouter from './routes/auth.js'

const app: Express = express()
const PORT = process.env.PORT || 3001

app.use(helmet())
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
)
app.use(compression())
app.use(express.json())
app.use(cookieParser())
app.use(morgan('dev'))
app.use(requestId)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRouter)

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})

export default app
