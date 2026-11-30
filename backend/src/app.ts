import { errors } from 'celebrate'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import 'dotenv/config'
import express, { json, urlencoded } from 'express'
import mongoose from 'mongoose'
import path from 'path'
import { DB_ADDRESS, ORIGIN_ALLOW, PORT } from './config'
import csrfProtection from './middlewares/csrf'
import errorHandler from './middlewares/error-handler'
import rateLimiter from './middlewares/rate-limit'
import sanitizeMongo from './middlewares/sanitize-mongo'
import serveStatic from './middlewares/serverStatic'
import routes from './routes'

const BODY_LIMIT = '50kb'
const app = express()

app.disable('x-powered-by')
app.set('trust proxy', 1)

app.use(cors({ origin: ORIGIN_ALLOW, credentials: true }))

app.use(serveStatic(path.join(__dirname, 'public')))

app.use(rateLimiter)

app.use(cookieParser())
app.use(
    urlencoded({ extended: false, limit: BODY_LIMIT, parameterLimit: 100 })
)
app.use(json({ limit: BODY_LIMIT }))
app.use(sanitizeMongo)
app.use(csrfProtection)

app.use(routes)
app.use(errors())
app.use(errorHandler)

const bootstrap = async () => {
    try {
        await mongoose.connect(DB_ADDRESS)
        app.listen(PORT, () => console.log('ok'))
    } catch (error) {
        console.error(error)
        process.exit(1)
    }
}

bootstrap()
