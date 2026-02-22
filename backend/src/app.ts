import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser'
import routes from './routes';
import { errorHandler } from './middlewares/errorHandler'
import { globalLimiter } from './middlewares/rateLimiter';

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

app.use(globalLimiter)

// ─── Rotas ────────────────────────────────────────────────────────────────────
app.get('/hello', (req,res) => {
  res.json('Hello world');
})
app.use('/api', routes)

// ─── Erro global (deve ser o último middleware) ───────────────────────────────
app.use(errorHandler)


// --------- SERVER ----------
const PORT = process.env.PORT || 3001

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`)
})
// bun dev