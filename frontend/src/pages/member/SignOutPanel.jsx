import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, QrCode, X, AlertCircle } from 'lucide-react'
import {
  getTodaySignOutMeeting,
  getSignOutList,
  confirmSignOut,
  enableSelfSignOut
} from '../../services/signout.service'
import { ConfirmSignOutModal } from '../../components/dashboard/ConfirmSignOutModal'
import QrScannerCard from '../../components/signout/QrScannerCard'
import SelfSignOutControl from '../../components/signout/SelfSignOutControl'
import SignOutList from '../../components/signout/SignOutList'

export default function SignOutPanel() {
  const navigate = useNavigate()

  const [meeting, setMeeting] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(null)
  const [form, setForm] = useState({ name: '', stateCode: '' })
  const [error, setError] = useState('')
  const [scanFeedback, setScanFeedback] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [enablingSelf, setEnablingSelf] = useState(false)

  useEffect(() => {
    let isMounted = true

    const loadPanel = async () => {
      try {
        const meetingData = await getTodaySignOutMeeting()
        if (meetingData && isMounted) {
          setMeeting(meetingData)
          const list = await getSignOutList(meetingData.id)
          if (isMounted) setAttendance(list)
        }
      } catch (err) {
        if (isMounted) console.error(err)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadPanel()
    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!scanFeedback) return
    const timer = setTimeout(() => {
      setScanFeedback('')
      setIsScanning(true)
    }, 3000)
    return () => clearTimeout(timer)
  }, [scanFeedback])

  const markCleared = useCallback((attendanceId) => {
    setAttendance((prev) =>
      prev.map((a) =>
        a.id === Number(attendanceId)
          ? { ...a, signed_out_at: new Date().toISOString() }
          : a
      )
    )
  }, [])

  const handleQrSuccess = useCallback(async (payload) => {
    await confirmSignOut(payload)
    markCleared(payload.attendanceId)
    setScanFeedback('Signed-out successfully!')
    setIsScanning(false)
  }, [markCleared])

  const handleConfirmSignOut = async (record) => {
    setSigningOut(true)
    setError('')
    try {
      await confirmSignOut({
        meetingId: meeting.id,
        attendanceId: record.id,
        confirmedName: form.name,
        confirmedStateCode: form.stateCode
      })
      markCleared(record.id)
      setConfirming(null)
      setForm({ name: '', stateCode: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed')
    } finally {
      setSigningOut(false)
    }
  }

  const handleEnableSelf = async () => {
    if (!meeting || enablingSelf) return
    setEnablingSelf(true)
    setError('')
    try {
      const updated = await enableSelfSignOut(meeting.id)
      if (updated) setMeeting(updated)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enable self sign-out')
    } finally {
      setEnablingSelf(false)
    }
  }

  const pending = attendance.filter((a) => !a.signed_out_at)
  const cleared = attendance.filter((a) => a.signed_out_at)

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          color: '#8fa396'
        }}
      >
        Loading...
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f2f4f7',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        maxWidth: '390px',
        margin: '0 auto',
        paddingBottom: '40px'
      }}
    >
      {/* HEADER */}
      <div
        style={{
          background: '#ffffff',
          padding: '52px 20px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 1px 0 #e8ece9'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            aria-label="Back to dashboard"
            style={{
              width: '36px',
              height: '36px',
              background: '#f2f4f7',
              borderRadius: '50%',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={18} color="#4a5e52" />
          </button>
          <div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0d1b12' }}>
              Sign Out Panel
            </div>
            <div style={{ fontSize: '0.72rem', color: '#8fa396' }}>
              {meeting ? meeting.title : 'No meeting today'}
            </div>
          </div>
        </div>

        {meeting && (
          <button
            type="button"
            onClick={() => {
              setIsScanning(!isScanning)
              setError('')
              setScanFeedback('')
            }}
            style={{
              background: isScanning ? '#e53e3e' : '#008751',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            {isScanning ? <X size={16} /> : <QrCode size={16} />}
            {isScanning ? 'Close' : 'Scan QR'}
          </button>
        )}
      </div>

      {meeting && (
        <div style={{ padding: '16px 20px 0' }}>
          <QrScannerCard
            isScanning={isScanning}
            meetingId={meeting.id}
            onSuccess={handleQrSuccess}
            onError={setError}
            setSigningOut={setSigningOut}
          />

          {scanFeedback && (
            <div
              style={{
                position: 'fixed',
                top: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 3000,
                background: '#008751',
                color: '#ffffff',
                fontSize: '0.85rem',
                fontWeight: 600,
                padding: '12px 22px',
                borderRadius: '50px',
                boxShadow: '0 8px 24px rgba(0, 135, 81, 0.25)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                whiteSpace: 'nowrap',
                fontFamily: "'Plus Jakarta Sans', sans-serif"
              }}
            >
              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem'
                }}
              >
                ✓
              </span>
              {scanFeedback}
            </div>
          )}

          {error && (
            <div
              style={{
                background: '#fff0f0',
                color: '#e53e3e',
                fontSize: '0.8rem',
                padding: '12px 14px',
                borderRadius: '12px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <SelfSignOutControl
            meeting={meeting}
            enablingSelf={enablingSelf}
            onEnable={handleEnableSelf}
          />

          {/* STATS */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              marginBottom: '16px'
            }}
          >
            <div
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                padding: '16px',
                boxShadow: '0 2px 12px rgba(0,0,0,0.07)'
              }}
            >
              <div
                style={{
                  fontSize: '0.68rem',
                  color: '#8fa396',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  marginBottom: '6px'
                }}
              >
                Pending
              </div>
              <div
                style={{ fontSize: '1.5rem', fontWeight: 800, color: '#d4900a' }}
              >
                {pending.length}
              </div>
            </div>
            <div
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                padding: '16px',
                boxShadow: '0 2px 12px rgba(0,0,0,0.07)'
              }}
            >
              <div
                style={{
                  fontSize: '0.68rem',
                  color: '#8fa396',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  marginBottom: '6px'
                }}
              >
                Cleared
              </div>
              <div
                style={{ fontSize: '1.5rem', fontWeight: 800, color: '#008751' }}
              >
                {cleared.length}
              </div>
            </div>
          </div>

          {confirming && (
            <ConfirmSignOutModal
              confirming={confirming}
              form={form}
              setForm={setForm}
              signingOut={signingOut}
              error={error}
              onCancel={() => {
                setConfirming(null)
                setForm({ name: '', stateCode: '' })
                setError('')
              }}
              onSubmit={() => handleConfirmSignOut(confirming)}
            />
          )}

          <SignOutList
            attendance={attendance}
            isModalOpen={!!confirming}
            onSelectRecord={(record) => {
              setConfirming(record)
              setForm({
                name: `${record.first_name} ${record.last_name}`,
                stateCode: record.state_code
              })
              setError('')
            }}
          />
        </div>
      )}
    </div>
  )
}