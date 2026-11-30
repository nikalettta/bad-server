export const MAX_LIMIT = 10
export const MAX_PRODUCTS_LIMIT = 20

export function normalizeLimit(value: unknown, max = MAX_LIMIT) {
    const limit = Math.floor(Number(value))
    return limit > 0 ? Math.min(limit, max) : max
}
