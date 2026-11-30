import { randomBytes } from 'crypto'
import 'dotenv/config'
import { CookieOptions } from 'express'
import ms from 'ms'

export const { PORT = '3000' } = process.env
export const { DB_ADDRESS = 'mongodb://127.0.0.1:27017/weblarek' } = process.env
export const { ORIGIN_ALLOW = 'http://localhost:5173' } = process.env

const randomSecret = () => randomBytes(64).toString('hex')
const isSecureCookie = process.env.COOKIE_SECURE === 'true'
export const ACCESS_TOKEN = {
    secret: process.env.AUTH_ACCESS_TOKEN_SECRET || randomSecret(),
    expiry: process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m',
}
export const REFRESH_TOKEN = {
    secret: process.env.AUTH_REFRESH_TOKEN_SECRET || randomSecret(),
    expiry: process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d',
    cookie: {
        name: 'refreshToken',
        options: {
            httpOnly: true,
            sameSite: 'strict',
            secure: isSecureCookie,
            maxAge: ms(process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d'),
            path: '/',
        } as CookieOptions,
    },
}

export const CSRF_COOKIE = {
    name: '_csrf',
    options: {
        httpOnly: true,
        sameSite: 'strict',
        secure: isSecureCookie,
        path: '/',
    } as CookieOptions,
}
