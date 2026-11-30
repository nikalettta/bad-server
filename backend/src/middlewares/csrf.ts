import { NextFunction, Request, Response } from 'express'
import Tokens from 'csrf'
import { CSRF_COOKIE } from '../config'
import ForbiddenError from '../errors/forbidden-error'

const tokens = new Tokens()
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS']

// GET /auth/csrf-token
export const getCsrfToken = (req: Request, res: Response) => {
    let secret: string = req.cookies[CSRF_COOKIE.name]

    if (!secret) {
        secret = tokens.secretSync()
        res.cookie(CSRF_COOKIE.name, secret, CSRF_COOKIE.options)
    }

    res.set('Cache-Control', 'no-store')
    res.json({ csrfToken: tokens.create(secret) })
}

export default function csrfProtection(
    req: Request,
    _res: Response,
    next: NextFunction
) {
    if (SAFE_METHODS.includes(req.method)) return next()

    const secret = req.cookies[CSRF_COOKIE.name]
    const token = req.header('X-CSRF-Token')

    if (!secret || !token || !tokens.verify(secret, token)) {
        return next(new ForbiddenError('Недействительный CSRF-токен'))
    }

    return next()
}
