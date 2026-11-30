import { NextFunction, Request, Response } from 'express'
import BadRequestError from '../errors/bad-request-error'

const MAX_DEPTH = 5

function hasOperator(value: unknown, depth = 0): boolean {
    if (value === null || typeof value !== 'object') return false
    if (depth > MAX_DEPTH) return true

    return Object.entries(value).some(
        ([key, nested]) =>
            key.startsWith('$') || hasOperator(nested, depth + 1)
    )
}

export default function sanitizeMongo(
    req: Request,
    _res: Response,
    next: NextFunction
) {
    if (hasOperator(req.body) || hasOperator(req.query)) {
        return next(new BadRequestError('Недопустимые символы в запросе'))
    }
    return next()
}
