import BadRequestError from '../errors/bad-request-error'
import escapeRegExp from './escapeRegExp'

const SEARCH_MAX_LENGTH = 50

export default function createSearchRegExp(search: unknown) {
    if (typeof search !== 'string' || search.length > SEARCH_MAX_LENGTH) {
        throw new BadRequestError('Некорректный поисковый запрос')
    }
    return new RegExp(escapeRegExp(search), 'i')
}
