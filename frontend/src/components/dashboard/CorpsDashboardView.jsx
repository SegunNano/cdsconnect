import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getActiveMeeting } from '../../services/meetings.service'
import { signIn, getTodayStatus, getMyAttendance } from '../../services/attendance.service'
import api from '../../services/api'

import { UserTopBar } from './UserTopBar'
import { MemberChips } from './MemberChips'
import { MeetingCard } from './MeetingCard'
import { ServiceProgressCard } from './ServiceProgressCard'
import { QuickActionsGrid } from './QuickActionsGrid'
import { RecentAttendanceList } from './RecentAttendanceList'
import { getStableLocation } from '../../utils/usePreciseLocation'

export default function CorpsDashboardView({ member, certStatus }) {
    const navigate = useNavigate()

    const [meeting, setMeeting] = useState(null)
    const [unreadCount, setUnreadCount] = useState(0)
    const [showNotifications, setShowNotifications] = useState(false)
    const [recentAttendance, setRecentAttendance] = useState([])
    const [signingIn, setSigningIn] = useState(false)
    const [signInError, setSignInError] = useState('')
    const [userLocation, setUserLocation] = useState(null)
    const [locationLoading, setLocationLoading] = useState(false)
    const [attendance, setAttendance] = useState(null)
    const [todayAttendance, setTodayAttendance] = useState(null)

    const refreshAttendanceState = useCallback(async () => {
        const [meetingRes, attendanceRes, todayAttendanceRes] = await Promise.allSettled([
            getActiveMeeting(),
            getMyAttendance(),
            getTodayStatus()
        ])

        if (meetingRes.status === 'fulfilled') {
            const res = meetingRes.value
            setMeeting(res?.data || res)
        }

        if (todayAttendanceRes.status === 'fulfilled') {
            const res = todayAttendanceRes.value
            setTodayAttendance(res?.attendance || res?.data?.attendance || null)
        }

        if (attendanceRes.status === 'fulfilled') {
            const res = attendanceRes.value
            const allAttendance = res?.data?.data || res?.data || res || []
            const attendanceList = Array.isArray(allAttendance) ? allAttendance : []

            setRecentAttendance(attendanceList.slice(0, 3))

            const today = new Date().toISOString().split('T')[0]
            const todayRecord = attendanceList.find(a => {
                if (!a?.meeting_date) return false
                const recordDate = new Date(a.meeting_date).toISOString().split('T')[0]
                return recordDate === today
            })
            setAttendance(todayRecord || null)
        }
    }, [])

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!member) return

            try {
                const [, unreadRes] = await Promise.allSettled([
                    refreshAttendanceState(),
                    api.get('/notifications/unread')
                ])

                if (unreadRes.status === 'fulfilled') {
                    const res = unreadRes.value
                    setUnreadCount(res?.data?.count ?? res?.count ?? 0)
                }
            } catch (err) {
                console.error('Non-critical dashboard fetch error:', err)
            }
        }

        fetchDashboardData()
    }, [member, refreshAttendanceState])

   const meetingState = meeting?.state
    const signedInAt = attendance?.signed_in_at ?? todayAttendance?.signed_in_at
    
    useEffect(() => {
        const isOpenMeeting = meetingState === 'open_on_time' || meetingState === 'open_late'
        const alreadySignedIn = Boolean(signedInAt)
    
        if (!isOpenMeeting || alreadySignedIn) {
            setLocationLoading(false)
            return
        }
    
        let cancelled = false
        let retryTimer = null
    
        const fetchLocation = async () => {
            if (cancelled) return
            setLocationLoading(true)
        
            try {
                const loc = await getStableLocation(20, 8000)
                if (cancelled) return
                setUserLocation(loc)
                setSignInError('')
            } catch {
                if (!cancelled) {
                    retryTimer = setTimeout(fetchLocation, 2000)
                }
            } finally {
                if (!cancelled) {
                    setLocationLoading(false)
                }
            }
        }
    
        fetchLocation()
    
        return () => {
            cancelled = true
            if (retryTimer) clearTimeout(retryTimer)
        }
    }, [meetingState, signedInAt])

    const handleSignIn = async () => {
        if (!userLocation) {
            setSignInError('Could not get your location. Please enable GPS.')
            return
        }
        setSigningIn(true)
        setSignInError('')
        try {
            await signIn(userLocation.lat, userLocation.lng)
            await refreshAttendanceState()
        } catch (err) {
            setSignInError(err.response?.data?.message || 'Sign in failed')
        } finally {
            setSigningIn(false)
        }
    }

    const handleSelfSignOut = async ({ meetingId, location, challengeCode, reversedCode }) => {
        const res = await api.post('/signout/self', {
            meetingId,
            location,
            challengeCode,
            reversedCode
        })

        const updatedRecord = res?.data?.data ?? res?.data
        await refreshAttendanceState()
        return updatedRecord
    }

    const initials = `${member.first_name?.[0] || ''}${member.last_name?.[0] || ''}`.toUpperCase()

    return (
        <>
            <style>{`
                @keyframes ripple {
                    0% { opacity: 1; transform: scale(0.95); }
                    100% { opacity: 0; transform: scale(1.08); }
                }
            `}</style>

            <div style={{
                minHeight: '100vh',
                background: '#f2f4f7',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                maxWidth: '390px',
                margin: '0 auto',
                position: 'relative',
                paddingBottom: '90px'
            }}>
                <UserTopBar
                    firstName={member.first_name}
                    initials={initials}
                    unreadCount={unreadCount}
                    showNotifications={showNotifications}
                    setShowNotifications={setShowNotifications}
                    setUnreadCount={setUnreadCount}
                />

                <MemberChips
                    stateCode={member.state_code}
                    breakoutSession={member.breakout_session}
                />

                <div style={{ padding: '16px 20px 0' }}>
                    <MeetingCard
                        meeting={meeting}
                        member={member}
                        attendance={attendance}
                        handleSignIn={handleSignIn}
                        signingIn={signingIn}
                        signInError={signInError}
                        userLocation={userLocation}
                        locationLoading={locationLoading}
                        todayAttendance={todayAttendance}
                        certStatus={certStatus}
                        onSelfSignOut={handleSelfSignOut}
                    />

                    {/* STATS ROW */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                        <div style={{
                            background: '#ffffff',
                            borderRadius: '12px',
                            padding: '16px',
                            boxShadow: '0 2px 12px rgba(0,0,0,0.07)'
                        }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 600, color: '#8fa396', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                                Token Balance
                            </div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#008751', lineHeight: 1, marginBottom: '4px' }}>
                                {member.token_balance ?? 0}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: '#8fa396' }}>
                                ≈ ₦{((member.token_balance || 0) * 500).toLocaleString()} value
                            </div>
                        </div>

                        <ServiceProgressCard member={member} />
                    </div>

                    <QuickActionsGrid onNavigate={navigate} meeting={meeting} />

                    <RecentAttendanceList
                        attendance={recentAttendance}
                        onNavigate={navigate}
                    />
                </div>
            </div>
        </>
    )
}