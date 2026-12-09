import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import CoordinatorOverviewTab from '../../components/coordinator/CoordinatorOverviewTab'
import CoordinatorMembersTab from '../../components/coordinator/CoordinatorMembersTab'
import CoordinatorAttendanceTab from '../../components/coordinator/CoordinatorAttendanceTab'
import CoordinatorExcusesTab from '../../components/coordinator/CoordinatorExcusesTab'
import CoordinatorBottomNav from '../../components/coordinator/CoordinatorBottomNav'


export default function CoordinatorDashboard() {
    const { member, logout } = useAuth()
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState('overview')
    const [overview, setOverview] = useState(null)
    const [members, setMembers] = useState([])
    const [meetings, setMeetings] = useState([])
    const [selectedMeeting, setSelectedMeeting] = useState('')
    const [attendanceReport, setAttendanceReport] = useState(null)
    const [loading, setLoading] = useState(true)
    const [reportLoading, setReportLoading] = useState(false)
    const [pendingExcuses, setPendingExcuses] = useState([])
    const [reviewing, setReviewing] = useState(null)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [overviewRes, membersRes, meetingsRes, excusesRes] = await Promise.all([
                    api.get('/coordinator/overview'),
                    api.get('/coordinator/members'),
                    api.get('/meetings'),
                    api.get('/excuses/pending')
                ])
                setOverview(overviewRes.data.data)
                setMembers(membersRes.data.data)
                setMeetings(meetingsRes.data.data)
                setPendingExcuses(excusesRes.data.data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const handleMeetingSelect = async (meetingId) => {
        setSelectedMeeting(meetingId)
        if (!meetingId) return
        setReportLoading(true)
        try {
            const res = await api.get(`/coordinator/attendance/${meetingId}`)
            setAttendanceReport(res.data.data)
        } catch (err) {
            console.error(err)
        } finally {
            setReportLoading(false)
        }
    }

    const handleReview = async (excuseId, decision) => {
        setReviewing(excuseId)
        try {
            await api.post('/excuses/review', { excuseId, decision })
            setPendingExcuses(prev => prev.filter(e => e.id !== excuseId))
        } catch (err) {
            console.error(err)
        } finally {
            setReviewing(null)
        }
    }

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                color: '#8fa396'
            }}>
                Loading...
            </div>
        )
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: '#f2f4f7',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            maxWidth: '390px',
            margin: '0 auto',
            paddingBottom: '90px'
        }}>
            {/* HEADER */}
            <div style={{
                background: '#ffffff',
                padding: '52px 20px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 1px 0 #e8ece9'
            }}>
                <div>
                    <div style={{ fontSize: '0.78rem', color: '#8fa396', marginBottom: '2px' }}>
                        Coordinator Portal
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0d1b12' }}>
                        Hello, <span style={{ color: '#008751' }}>{member?.first_name}</span>
                    </div>
                </div>
                <button
                    onClick={() => { logout(); navigate('/login') }}
                    style={{
                        background: '#fff0f0', border: 'none',
                        borderRadius: '10px', padding: '8px 12px',
                        cursor: 'pointer', display: 'flex',
                        alignItems: 'center', gap: '6px',
                        fontSize: '0.75rem', fontWeight: 600,
                        color: '#e53e3e',
                        fontFamily: "'Plus Jakarta Sans', sans-serif"
                    }}
                >
                    <LogOut size={14} color="#e53e3e" />
                    Sign Out
                </button>
            </div>

            <div style={{ padding: '16px 20px 0' }}>
                {activeTab === 'overview' && (
                    <CoordinatorOverviewTab
                        overview={overview}
                        pendingExcuses={pendingExcuses}
                        onOpenExcuses={() => setActiveTab('excuses')}
                    />
                )}

                {activeTab === 'members' && (
                    <CoordinatorMembersTab
                        members={members}
                        streams={overview?.active_streams || []}
                    />
                )}

                {activeTab === 'attendance' && (
                    <CoordinatorAttendanceTab
                        meetings={meetings}
                        selectedMeeting={selectedMeeting}
                        onSelectMeeting={handleMeetingSelect}
                        attendanceReport={attendanceReport}
                        reportLoading={reportLoading}
                    />
                )}

                {activeTab === 'excuses' && (
                    <CoordinatorExcusesTab
                        pendingExcuses={pendingExcuses}
                        reviewing={reviewing}
                        onReview={handleReview}
                    />
                )}
            </div>

            <CoordinatorBottomNav
                activeTab={activeTab}
                onSelectTab={setActiveTab}
                pendingExcusesCount={pendingExcuses.length}
            />
        </div>
    )
}