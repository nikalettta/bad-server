import { Router } from 'express'
import {
    createOrder,
    deleteOrder,
    getOrderByNumber,
    getOrderCurrentUserByNumber,
    getOrders,
    getOrdersCurrentUser,
    updateOrder,
} from '../controllers/order'
import auth, { roleGuardMiddleware } from '../middlewares/auth'
import {
    validateId,
    validateOrderBody,
    validateOrderNumber,
    validateOrdersQuery,
    validateOrderUpdateBody,
    validatePaginationQuery,
} from '../middlewares/validations'
import { Role } from '../models/user'

const orderRouter = Router()
const adminOnly = roleGuardMiddleware(Role.Admin)

orderRouter.post('/', auth, validateOrderBody, createOrder)
orderRouter.get('/all', auth, adminOnly, validateOrdersQuery, getOrders)
orderRouter.get('/all/me', auth, validatePaginationQuery, getOrdersCurrentUser)
orderRouter.get(
    '/:orderNumber',
    auth,
    adminOnly,
    validateOrderNumber,
    getOrderByNumber
)
orderRouter.get(
    '/me/:orderNumber',
    auth,
    validateOrderNumber,
    getOrderCurrentUserByNumber
)
orderRouter.patch(
    '/:orderNumber',
    auth,
    adminOnly,
    validateOrderNumber,
    validateOrderUpdateBody,
    updateOrder
)

orderRouter.delete('/:id', auth, adminOnly, validateId, deleteOrder)

export default orderRouter
