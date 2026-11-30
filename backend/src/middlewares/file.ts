import { randomUUID } from 'crypto'
import { Express, Request } from 'express'
import { mkdirSync } from 'fs'
import multer, { FileFilterCallback } from 'multer'
import { extname, join } from 'path'
import BadRequestError from '../errors/bad-request-error'

type DestinationCallback = (error: Error | null, destination: string) => void
type FileNameCallback = (error: Error | null, filename: string) => void

export const MIN_FILE_SIZE = 2 * 1024
export const MAX_FILE_SIZE = 10 * 1024 * 1024

const extensions: Record<string, string[]> = {
    'image/png': ['.png'],
    'image/jpg': ['.jpg', '.jpeg'],
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/gif': ['.gif'],
}

const storage = multer.diskStorage({
    destination: (
        _req: Request,
        _file: Express.Multer.File,
        cb: DestinationCallback
    ) => {
        const destinationPath = join(
            __dirname,
            `../public/${process.env.UPLOAD_PATH_TEMP || 'temp'}`
        )

        mkdirSync(destinationPath, { recursive: true })

        cb(null, destinationPath)
    },

    filename: (
        _req: Request,
        file: Express.Multer.File,
        cb: FileNameCallback
    ) => {
        const allowed = extensions[file.mimetype]
        const original = extname(file.originalname).toLowerCase()
        const extension = allowed.includes(original) ? original : allowed[0]
        cb(null, `${randomUUID()}${extension}`)
    },
})

const fileFilter = (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
) => {
    if (!Object.keys(extensions).includes(file.mimetype)) {
        return cb(new BadRequestError('Недопустимый тип файла'))
    }

    return cb(null, true)
}

export default multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE, files: 1, fields: 5, parts: 6 },
})
