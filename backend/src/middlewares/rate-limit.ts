import rateLimit from 'express-rate-limit'

const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 1000
const limit = Number(process.env.RATE_LIMIT_MAX) || 30
const message = { message: 'Слишком много запросов, попробуйте позже' }

export default rateLimit({
    windowMs,
    limit,
    message,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
})

export const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    message,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
})
