import { ErrorRequestHandler } from 'express'
import { MulterError } from 'multer'

const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) {
        return next(err)
    }

    let statusCode = err.statusCode || 500
    if (err instanceof MulterError) {
        statusCode = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    }

    const message =
        statusCode === 500 ? 'На сервере произошла ошибка' : err.message

    console.log(statusCode, statusCode === 500 ? err.stack : err.message)

    res.status(statusCode).send({ message })
}

export default errorHandler
