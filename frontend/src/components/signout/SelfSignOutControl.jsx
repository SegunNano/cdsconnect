import { useEffect, useState } from 'react'
import { Clock, Lock, UserCheck } from 'lucide-react'

const FIVE_MINUTES_MS = 5 * 60 * 1000

export default function SelfSignOutControl({
  meeting,
  enablingSelf,
  onEnable
}) {
  const [secondsLeft, setSecondsLeft] = useState(0)

  useEffect(() => {
    if (!meeting?.self_signout_enabled || !meeting?.signout_opened_at) {
      setSecondsLeft(0)
      return
    }

    const expiresAtMs = new Date(meeting.signout_opened_at).getTime() + FIVE_MINUTES_MS

    const updateTimer = () => {
      setSecondsLeft(Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000)))
    }

    updateTimer()
    const timer = setInterval(updateTimer, 250)
    return () => clearInterval(timer)
  }, [meeting?.self_signout_enabled, meeting?.signout_opened_at])

  if (!meeting || meeting.self_signout === null || meeting.self_signout === undefined) {
    return null
  }

  if (meeting.self_signout === false) {
    return (
      <div
        style={{
          background: '#f8faf9',
          border: '1px solid #e2e8e4',
          borderRadius: '14px',
          padding: '12px 14px',
          marginBottom: '14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: 0.65
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: '#e9eeeb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Lock size={15} color="#73877b" />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4a5e52' }}>
              Self Sign-Out Unavailable
            </div>
            <div style={{ fontSize: '0.68rem', color: '#8fa396' }}>
              Use QR scan or manual verification today
            </div>
          </div>
        </div>
        <span
          style={{
            fontSize: '0.68rem',
            fontWeight: 700,
            color: '#8fa396',
            background: '#eef2ef',
            padding: '4px 8px',
            borderRadius: '6px'
          }}
        >
          Off
        </span>
      </div>
    )
  }

  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60
  const countdownText = `${mins}:${String(secs).padStart(2, '0')}`

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1.5px solid #cde8dc',
        borderRadius: '14px',
        padding: '14px 16px',
        marginBottom: '14px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: '#e6f4ee',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <UserCheck size={17} color="#008751" />
        </div>
        <div>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0d1b12' }}>
            Self Sign-Out
          </div>
          <div style={{ fontSize: '0.68rem', color: '#4a5e52' }}>
            {!meeting.self_signout_enabled
              ? 'Available — tap to open 5m window'
              : secondsLeft > 0
                ? 'Open for members right now'
                : '5-minute window ended'}
          </div>
        </div>
      </div>

      {!meeting.self_signout_enabled ? (
        <button
          type="button"
          onClick={onEnable}
          disabled={enablingSelf}
          style={{
            background: '#008751',
            color: '#ffffff',
            border: 'none',
            borderRadius: '9px',
            padding: '9px 13px',
            fontSize: '0.74rem',
            fontWeight: 700,
            cursor: enablingSelf ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap',
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}
        >
          {enablingSelf ? 'Opening...' : 'Allow Members'}
        </button>
      ) : secondsLeft > 0 ? (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: secondsLeft <= 30 ? '#fff0f0' : '#e6f4ee',
            color: secondsLeft <= 30 ? '#e53e3e' : '#008751',
            padding: '7px 11px',
            borderRadius: '9px',
            fontSize: '0.78rem',
            fontWeight: 800,
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap'
          }}
        >
          <Clock size={14} />
          {countdownText}
        </div>
      ) : (
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            color: '#8fa396',
            background: '#f2f4f7',
            padding: '6px 10px',
            borderRadius: '8px',
            whiteSpace: 'nowrap'
          }}
        >
          Closed
        </span>
      )}
    </div>
  )
}