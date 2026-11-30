import { resolve, sep } from 'path'

const PUBLIC_DIR = resolve(__dirname, '../public')

export default function resolvePublicPath(filePath: string) {
    const fullPath = resolve(PUBLIC_DIR, `.${sep}${filePath}`)
    return fullPath.startsWith(`${PUBLIC_DIR}${sep}`) ? fullPath : null
}
