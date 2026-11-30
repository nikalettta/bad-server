import { NextFunction, Request, Response } from 'express'
import { unlink } from 'fs/promises'
import sharp from 'sharp'
import BadRequestError from '../errors/bad-request-error'
import { MIN_FILE_SIZE } from './file'

const FORMATS = ['png', 'jpeg', 'gif']
const MAX_DIMENSION = 10000

export default async function validateImage(
    req: Request,
    _res: Response,
    next: NextFunction
) {
    const { file } = req
    if (!file) {
        return next(new BadRequestError('Файл не загружен'))
    }

    try {
        if (file.size < MIN_FILE_SIZE) {
            throw new BadRequestError('Размер файла должен быть больше 2kb')
        }

        const { format, width = 0, height = 0 } = await sharp(
            file.path
        ).metadata()

        if (
            !format ||
            !FORMATS.includes(format) ||
            width > MAX_DIMENSION ||
            height > MAX_DIMENSION
        ) {
            throw new BadRequestError('Файл не является изображением')
        }

        return next()
    } catch (error) {
        await unlink(file.path).catch(() => {})
        return next(
            error instanceof BadRequestError
                ? error
                : new BadRequestError('Файл не является изображением')
        )
    }
}
