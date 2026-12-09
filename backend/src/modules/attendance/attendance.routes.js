import { Router } from 'express'
import {
    memberSignIn,
    getMyAttendance,
    getMeetingAttendanceList,
    getTodayStatus,
    manualMarkPresent,
    getTodayAttendance,
    reinstate,
    getSuspensionStatus 
} from './attendance.controller.js'
import authMiddleware from '../../middlewares/auth.middleware.js'
import devMiddleware from '../../middlewares/dev.middleware.js'
import requireActiveMiddleware from '../../middlewares/requireActive.middleware.js'

const router = Router()

router.use(authMiddleware)

router.get('/me', getMyAttendance)
router.get('/suspension', getSuspensionStatus)


router.use(requireActiveMiddleware)
router.post('/signin', memberSignIn)
router.get('/today', getTodayStatus)
// router.get('/meeting/:meetingId', getMeetingAttendanceList)
router.get('/today/status', getTodayAttendance)

// Dev only
router.use(devMiddleware)
router.post('/mark-present', manualMarkPresent)
router.post('/reinstate', reinstate)
router.get('/suspension/:memberId', getSuspensionStatus)

export default router