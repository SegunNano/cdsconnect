import { Router } from 'express'
import { getSignOutList, signOut, getToday, enableSelf, selfSignout } from './signout.controller.js'
import authMiddleware from '../../middlewares/auth.middleware.js'
import { requireRole } from '../../middlewares/role.middleware.js'
import requireActiveMiddleware from '../../middlewares/requireActive.middleware.js'

const router = Router()

router.use(authMiddleware)

router.post('/self', requireActiveMiddleware,  selfSignout)

router.use(requireRole('president', 'vice_president'))

router.get('/today', getToday)

router.get('/list/:meetingId', getSignOutList)
router.post('/enable-self', enableSelf)
router.post('/confirm', signOut)

export default router