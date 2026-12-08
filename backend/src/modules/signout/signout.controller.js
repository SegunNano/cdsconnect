import {
    getMeetingSignOutList,
    signOutMember,
    getTodayMeeting,
    enableSelfSignOut,
    selfSignOutMember
} from './signout.service.js'

export const getSignOutList = async (req, res, next) => {
    try {
        const result = await getMeetingSignOutList(req.params.meetingId)
        res.status(200).json({ success: true, data: result })
    } catch (err) {
        next(err)
    }
}

export const signOut = async (req, res, next) => {
    try {
        const { meetingId, attendanceId, confirmedName, confirmedStateCode } = req.body
        const result = await signOutMember(
            req.member.id,
            meetingId,
            attendanceId,
            confirmedName,
            confirmedStateCode
        )
        res.status(200).json({
            success: true,
            message: 'Member signed out successfully.',
            data: result
        })
    } catch (err) {
        next(err)
    }
}

export const getToday = async (req, res, next) => {
    try {
        const meeting = await getTodayMeeting()
        res.status(200).json({ success: true, data: meeting })
    } catch (err) {
        next(err)
    }
}


export const enableSelf = async (req, res, next) => {
    try {
        const { meetingId } = req.body
        if (!meetingId) {
            return res.status(400).json({ message: 'meetingId is required' })
        }

        const updatedMeeting = await enableSelfSignOut(meetingId)
        return res.json({ data: updatedMeeting })
    } catch (err) {
        next(err)
    }
}


export const selfSignout = async (req, res, next) => {
  try {
    const memberId = req.user?.memberId || req.user?.member_id || req.user?.id
    const { meetingId, location, challengeCode, reversedCode } = req.body

    if (!memberId) {
      return res.status(401).json({ message: 'Unauthorized member session' })
    }

    if (!meetingId) {
      return res.status(400).json({ message: 'meetingId is required' })
    }

    const record = await selfSignOutMember({
      memberId,
      meetingId,
      location,
      challengeCode,
      reversedCode
    })

    return res.json({ data: record })
  } catch (err) {
    if (err?.status) {
      return res.status(err.status).json({ message: err.message })
    }
    next(err)
  }
}