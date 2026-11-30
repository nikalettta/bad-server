import { Joi, celebrate } from 'celebrate'
import { Types } from 'mongoose'
import { StatusType } from '../models/status'
import { sanitizeRichText, sanitizeText } from '../utils/sanitize'

const fileNameRegExp = /^\/[^/\\]{1,100}(\/[^/\\]{1,100})?$/

const plainText = () =>
    Joi.string().custom((value: string) => sanitizeText(value))

const imageSchema = Joi.object().keys({
    fileName: Joi.string().max(205).pattern(fileNameRegExp).required(),
    originalName: Joi.string().max(255).required(),
})

export const phoneRegExp = /^\+?[\d\s()-]{5,25}$/

const PHONE_MAX_LENGTH = 26

export enum PaymentType {
    Card = 'card',
    Online = 'online',
}

export const validateOrderBody = celebrate({
    body: Joi.object().keys({
        items: Joi.array()
            .min(1)
            .max(100)
            .required()
            .items(
                Joi.string().custom((value, helpers) => {
                    if (Types.ObjectId.isValid(value)) {
                        return value
                    }
                    return helpers.message({ custom: 'Невалидный id' })
                })
            )
            .messages({
                'array.empty': 'Не указаны товары',
            }),
        payment: Joi.string()
            .valid(...Object.values(PaymentType))
            .required()
            .messages({
                'string.valid':
                    'Указано не валидное значение для способа оплаты, возможные значения - "card", "online"',
                'string.empty': 'Не указан способ оплаты',
            }),
        email: Joi.string().email().max(254).required().messages({
            'string.empty': 'Не указан email',
        }),
        phone: Joi.string()
            .required()
            .max(PHONE_MAX_LENGTH)
            .pattern(phoneRegExp)
            .messages({
                'string.empty': 'Не указан телефон',
            }),
        address: plainText().required().max(200).messages({
            'string.empty': 'Не указан адрес',
        }),
        total: Joi.number().required().messages({
            'string.empty': 'Не указана сумма заказа',
        }),
        comment: Joi.string()
            .optional()
            .allow('')
            .max(1000)
            .custom((value: string) => sanitizeRichText(value)),
    }),
})

export const validateProductBody = celebrate({
    body: Joi.object().keys({
        title: plainText().required().min(2).max(30).messages({
            'string.min': 'Минимальная длина поля "name" - 2',
            'string.max': 'Максимальная длина поля "name" - 30',
            'string.empty': 'Поле "title" должно быть заполнено',
        }),
        image: imageSchema,
        category: plainText().required().max(30).messages({
            'string.empty': 'Поле "category" должно быть заполнено',
        }),
        description: plainText().required().max(1000).messages({
            'string.empty': 'Поле "description" должно быть заполнено',
        }),
        price: Joi.number().allow(null),
    }),
})

export const validateProductUpdateBody = celebrate({
    body: Joi.object().keys({
        title: plainText().min(2).max(30).messages({
            'string.min': 'Минимальная длина поля "name" - 2',
            'string.max': 'Максимальная длина поля "name" - 30',
        }),
        image: imageSchema,
        category: plainText().max(30),
        description: plainText().max(1000),
        price: Joi.number().allow(null),
    }),
})

export const validateObjId = celebrate({
    params: Joi.object().keys({
        productId: Joi.string()
            .required()
            .custom((value, helpers) => {
                if (Types.ObjectId.isValid(value)) {
                    return value
                }
                return helpers.message({ any: 'Невалидный id' })
            }),
    }),
})

export const validateId = celebrate({
    params: Joi.object().keys({
        id: Joi.string().hex().length(24).required(),
    }),
})

export const validateOrderNumber = celebrate({
    params: Joi.object().keys({
        orderNumber: Joi.number().integer().min(1).required(),
    }),
})

export const validateUserUpdateBody = celebrate({
    body: Joi.object().keys({
        name: plainText().min(2).max(30),
        email: Joi.string().email().max(254),
        phone: Joi.string()
            .max(PHONE_MAX_LENGTH)
            .pattern(phoneRegExp)
            .allow(''),
    }),
})

export const validateUserBody = celebrate({
    body: Joi.object().keys({
        name: plainText().min(2).max(30).messages({
            'string.min': 'Минимальная длина поля "name" - 2',
            'string.max': 'Максимальная длина поля "name" - 30',
        }),
        password: Joi.string().min(6).max(72).required().messages({
            'string.empty': 'Поле "password" должно быть заполнено',
        }),
        email: Joi.string()
            .required()
            .email()
            .message('Поле "email" должно быть валидным email-адресом')
            .messages({
                'string.empty': 'Поле "email" должно быть заполнено',
            }),
    }),
})

export const validateAuthentication = celebrate({
    body: Joi.object().keys({
        email: Joi.string()
            .required()
            .email()
            .message('Поле "email" должно быть валидным email-адресом')
            .messages({
                'string.required': 'Поле "email" должно быть заполнено',
            }),
        password: Joi.string().max(72).required().messages({
            'string.empty': 'Поле "password" должно быть заполнено',
        }),
    }),
})

const listQuery = {
    page: Joi.number().integer().min(1).max(100000),
    limit: Joi.number().integer().min(1),
    search: Joi.string().allow('').max(50),
}

const sortOrder = Joi.string().valid('asc', 'desc')
const date = Joi.date().iso()
const positiveNumber = Joi.number().min(0)

export const validatePaginationQuery = celebrate(
    { query: Joi.object().keys(listQuery) },
    { stripUnknown: true }
)

export const validateOrdersQuery = celebrate(
    {
        query: Joi.object().keys({
            ...listQuery,
            sortField: Joi.string().valid(
                'createdAt',
                'totalAmount',
                'orderNumber',
                'status'
            ),
            sortOrder,
            status: Joi.string()
                .valid(...Object.values(StatusType))
                .allow(''),
            totalAmountFrom: positiveNumber,
            totalAmountTo: positiveNumber,
            orderDateFrom: date,
            orderDateTo: date,
        }),
    },
    { stripUnknown: true }
)

export const validateCustomersQuery = celebrate(
    {
        query: Joi.object().keys({
            ...listQuery,
            sortField: Joi.string().valid(
                'createdAt',
                'totalAmount',
                'orderCount',
                'lastOrderDate',
                'name'
            ),
            sortOrder,
            registrationDateFrom: date,
            registrationDateTo: date,
            lastOrderDateFrom: date,
            lastOrderDateTo: date,
            totalAmountFrom: positiveNumber,
            totalAmountTo: positiveNumber,
            orderCountFrom: positiveNumber,
            orderCountTo: positiveNumber,
        }),
    },
    { stripUnknown: true }
)

export const validateOrderUpdateBody = celebrate({
    body: Joi.object().keys({
        status: Joi.string()
            .valid(...Object.values(StatusType))
            .required(),
    }),
})
