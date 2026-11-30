import sanitizeHtml from 'sanitize-html'

export function sanitizeRichText(value = '') {
    return sanitizeHtml(value, {
        allowedTags: [
            'b',
            'i',
            'u',
            's',
            'em',
            'strong',
            'p',
            'br',
            'div',
            'ul',
            'ol',
            'li',
        ],
        allowedAttributes: {},
    })
}

export function sanitizeText(value: string) {
    return (
        sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} })
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&')
    )
}
