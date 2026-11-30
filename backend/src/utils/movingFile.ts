import { existsSync, mkdirSync, renameSync } from 'fs'
import { basename, join } from 'path'
import BadRequestError from '../errors/bad-request-error'

function movingFile(imagePath: string, from: string, to: string) {
    const fileName = basename(imagePath)
    const imagePathTemp = join(from, fileName)
    const imagePathPermanent = join(to, fileName)

    mkdirSync(to, { recursive: true })

    if (existsSync(imagePathTemp)) {
        renameSync(imagePathTemp, imagePathPermanent)
        return
    }

    if (!existsSync(imagePathPermanent)) {
        throw new BadRequestError('Ошибка при сохранении файла')
    }
}

export default movingFile
