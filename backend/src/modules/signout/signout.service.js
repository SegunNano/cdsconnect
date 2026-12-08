import pool from '../../config/db.js'
import { v4 as uuidv4 } from 'uuid'
import { createNotification } from '../notifications/notifications.service.js'
import { issueClearance } from '../../utils/clearance.js'
import { getDistances } from '../../utils/haversine.js'
import { calculateSelfSignoutProbability, rollSecureBoolean } from '../../utils/generateSelfSignOutProb.js'
import { ALLOWED_WINDOW_MS } from '../../constants.js'

const isSameDay = (meetingDate) => {
    // Format today's date in Africa/Lagos timezone
    const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })
    
    // Format meeting date string safely
    const meetingStr = typeof meetingDate === 'string'
        ? meetingDate.split('T')[0]
        : new Date(meetingDate).toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })
    
    return todayStr === meetingStr
}


export const getMeetingSignOutList = async (meetingId) => {
    // Check meeting is today

    const meetingResult = await pool.query(
        'SELECT * FROM meetings WHERE id = $1',
        [meetingId]
    )
    
    if (meetingResult.rows.length === 0) {
        throw { status: 404, message: 'Meeting not found' }
    }
    
    const meeting = meetingResult.rows[0]
    const meetingDate = new Date(meeting.meeting_date)
    .toISOString().split('T')[0]
    const today = new Date().toISOString().split('T')[0]
    
    if (!isSameDay(meeting.meeting_date, new Date())) {     
        console.log({meetingId})
        throw { status: 403, message: 'Sign-out is no longer available for this meeting.' }
    }

    // Get all signed in members ordered by sequence number
    const result = await pool.query(
        `SELECT a.*, 
            m.first_name, m.last_name, m.state_code
        FROM attendance a
        JOIN members m ON a.member_id = m.id
        WHERE a.meeting_id = $1
        ORDER BY a.sequence_number ASC`,
        [meetingId]
    )

    return { meeting, attendance: result.rows }
}

export const signOutMember = async (officerId, meetingId, attendanceId, confirmedName, confirmedStateCode) => {
    // Check meeting is today
    const meetingResult = await pool.query(
        'SELECT * FROM meetings WHERE id = $1',
        [meetingId]
    )

    if (meetingResult.rows.length === 0) {
        throw { status: 404, message: 'Meeting not found' }
    }

    const meeting = meetingResult.rows[0]
    const meetingDate = new Date(meeting.meeting_date)
        .toISOString().split('T')[0]
    const today = new Date().toISOString().split('T')[0]

    if (!isSameDay(meeting.meeting_date, new Date())) {
        throw { status: 403, message: 'Sign-out is no longer available for this meeting.' }
    }

    // Get attendance record with member details
    const attendanceResult = await pool.query(
        `SELECT a.*, m.first_name, m.last_name, m.state_code
        FROM attendance a
        JOIN members m ON a.member_id = m.id
        WHERE a.id = $1 AND a.meeting_id = $2`,
        [attendanceId, meetingId]
    )

    if (attendanceResult.rows.length === 0) {
        throw { status: 404, message: 'Attendance record not found.' }
    }

    const attendance = attendanceResult.rows[0]

    // Check already signed out
    if (attendance.signed_out_at) {
        throw { status: 409, message: 'Member has already been signed out.' }
    }

    // Verify name and state code
    const fullName = `${attendance.first_name} ${attendance.last_name}`.toLowerCase()
    const confirmedFullName = confirmedName.toLowerCase().trim()
    const stateCodeMatch = attendance.state_code.toLowerCase() === confirmedStateCode.toLowerCase().trim()
    const nameMatch = fullName === confirmedFullName

    if (!nameMatch || !stateCodeMatch) {
        throw {
            status: 400,
            message: 'Name or state code does not match our records. Please verify.'
        }
    }
    const now = new Date()

    // Sign out
    const result = await pool.query(
        `UPDATE attendance 
        SET signed_out_at = $1
        WHERE id = $2
        RETURNING *`,
        [now, attendanceId]
    )


    await issueClearance(attendance.member_id, meetingId)


    return result.rows[0]
}

export const getTodayMeeting = async () => {
    const result = await pool.query(
        'SELECT * FROM meetings WHERE meeting_date = CURRENT_DATE'
    )
    const meeting = result.rows[0] || null

    if (!meeting) {
        return null
    }

    const signInClosed = meeting.sign_in_close && new Date(meeting.sign_in_close) < new Date()

    if (signInClosed && meeting.self_signout === null) {
        const historyRes = await pool.query(
            `SELECT self_signout
             FROM meetings
             WHERE id <> $1
               AND self_signout IS NOT NULL
             ORDER BY meeting_date DESC, id DESC
             LIMIT 3`,
            [meeting.id]
        )

        const probability = calculateSelfSignoutProbability(historyRes.rows)
        const rolled = rollSecureBoolean(probability)

        const updated = await pool.query(
            `UPDATE meetings
             SET self_signout = COALESCE(self_signout, $2)
             WHERE id = $1
             RETURNING *`,
            [meeting.id, rolled]
        )

        return updated.rows[0] || meeting
    }

    return meeting
}

export const enableSelfSignOut = async (meetingId) => {
    const meetingResult = await pool.query(
        `SELECT * FROM meetings WHERE id = $1`,
        [meetingId]
    )

    if (meetingResult.rows.length === 0) {
        throw { status: 404, message: 'Meeting not found' }
    }

    const meeting = meetingResult.rows[0]

    if (!isSameDay(meeting.meeting_date)) {
        throw { status: 403, message: 'Self sign-out can only be activated on the meeting day.' }
    }

    if (meeting.self_signout !== true) {
        throw { status: 403, message: 'Self sign-out is not available for this meeting.' }
    }

    // Idempotent: if already opened, return existing timestamps without resetting the 5-min clock
    if (meeting.self_signout_enabled && meeting.signout_opened_at) {
        return meeting
    }

    const updated = await pool.query(
        `UPDATE meetings
         SET self_signout_enabled = TRUE,
             signout_opened_at = COALESCE(signout_opened_at, NOW())
         WHERE id = $1
         RETURNING *`,
        [meetingId]
    )

    return updated.rows[0]
}



export const selfSignOutMember = async ({
  memberId,
  meetingId,
  location,
  challengeCode,
  reversedCode
}) => {
  const meetingResult = await pool.query(
    'SELECT * FROM meetings WHERE id = $1',
    [meetingId]
  )

  if (meetingResult.rows.length === 0) {
    throw { status: 404, message: 'Meeting not found' }
  }

  const meeting = meetingResult.rows[0]

  if (!isSameDay(meeting.meeting_date)) {
    throw { status: 403, message: 'Self sign-out is only available on the meeting day.' }
  }

  if (meeting.self_signout !== true || meeting.self_signout_enabled !== true) {
    throw { status: 403, message: 'Self sign-out is not active for this meeting.' }
  }

  if (!meeting.signout_opened_at) {
    throw { status: 403, message: 'Self sign-out window has not been opened.' }
  }

  const elapsedMs = Date.now() - new Date(meeting.signout_opened_at).getTime()
  if (elapsedMs < 0 || elapsedMs > ALLOWED_WINDOW_MS) {
    throw { status: 410, message: 'Self sign-out window has closed.' }
  }

  // Verify reverse code challenge
  const expectedReversed = String(challengeCode || '').split('').reverse().join('')
  if (!expectedReversed || String(reversedCode || '').trim() !== expectedReversed) {
    throw { status: 400, message: 'Invalid reversed verification code.' }
  }

  // Verify coordinates and venue radius
  const lat = Number(location?.lat)
  const lng = Number(location?.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw { status: 400, message: 'Valid location coordinates are required.' }
  }

  if (
    meeting.latitude != null &&
    meeting.longitude != null &&
    meeting.radius_meters != null
  ) {
    const distance = getDistances(
      lat,
      lng,
      Number(meeting.latitude),
      Number(meeting.longitude)
    )
    if (distance > Number(meeting.radius_meters)) {
      throw {
        status: 403,
        message: `You are ${distance} meters from the venue (max ${meeting.radius_meters}m).`
      }
    }
  }

  // Confirm member is signed in for this meeting and hasn't signed out yet
  const attendanceResult = await pool.query(
    `SELECT * FROM attendance
     WHERE meeting_id = $1 AND member_id = $2`,
    [meetingId, memberId]
  )

  if (attendanceResult.rows.length === 0) {
    throw { status: 404, message: 'Sign-in attendance record not found for this meeting.' }
  }

  const attendance = attendanceResult.rows[0]

  if (attendance.signed_out_at) {
    throw { status: 409, message: 'You have already signed out for this meeting.' }
  }

  const now = new Date()

  // Atomic guard on signed_out_at IS NULL prevents double-submission races
  const updated = await pool.query(
    `UPDATE attendance
     SET signed_out_at = $1
     WHERE id = $2 AND signed_out_at IS NULL
     RETURNING *`,
    [now, attendance.id]
  )

  if (updated.rows.length === 0) {
    throw { status: 409, message: 'You have already signed out for this meeting.' }
  }

  await issueClearance(memberId, meetingId)

  return updated.rows[0]
}