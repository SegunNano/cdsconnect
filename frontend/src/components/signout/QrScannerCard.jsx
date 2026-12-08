import { useEffect, useRef, useCallback } from 'react'
import { Loader } from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode'

export default function QrScannerCard({
  isScanning,
  meetingId,
  onSuccess,
  onError,
  setSigningOut
}) {
  const scannerRef = useRef(null)

  const handleDecoded = useCallback(async (decodedText) => {
    onError('')
    try {
      let payload
      try {
        payload = JSON.parse(decodedText)
      } catch {
        throw new Error(`Scanned content is not valid JSON. Content: "${decodedText}"`)
      }

      const targetMeetingId = payload.meetingId || payload.meeting_id || meetingId
      const attendanceId = payload.attendanceId || payload.attendance_id || payload.id
      const confirmedName =
        payload.confirmedName ||
        payload.name ||
        `${payload.first_name || ''} ${payload.last_name || ''}`.trim()
      const confirmedStateCode =
        payload.confirmedStateCode || payload.stateCode || payload.state_code

      if (!targetMeetingId || !attendanceId) {
        throw new Error(
          `QR code missing required identification fields. Received keys: ${Object.keys(payload).join(', ')}`
        )
      }

      setSigningOut(true)
      await onSuccess({
        meetingId: targetMeetingId,
        attendanceId,
        confirmedName: confirmedName || 'Verified Member',
        confirmedStateCode: confirmedStateCode || 'N/A'
      })
    } catch (err) {
      console.error('Signout processing error:', err)
      onError(err.response?.data?.message || err.message || 'Sign-out failed')
    } finally {
      setSigningOut(false)
    }
  }, [meetingId, onError, onSuccess, setSigningOut])

  useEffect(() => {
    if (!isScanning) return

    const timeoutId = setTimeout(() => {
      const readerElement = document.getElementById('reader')
      if (!readerElement) return

      const html5QrcodeScanner = new Html5Qrcode('reader')
      scannerRef.current = html5QrcodeScanner

      html5QrcodeScanner
        .start(
          { facingMode: 'environment' },
          { fps: 15, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
          handleDecoded,
          () => {}
        )
        .catch((err) => {
          console.error('Camera Init Error:', err)
          onError('Unable to access camera. Check permissions or try HTTPS.')
        })
    }, 100)

    return () => {
      clearTimeout(timeoutId)
      if (scannerRef.current) {
        if (scannerRef.current.isScanning) {
          scannerRef.current.stop().catch((err) => console.error('Stop Error:', err))
        }
        scannerRef.current = null
      }
    }
  }, [isScanning, handleDecoded, onError])

  if (!isScanning) return null

  return (
    <div
      style={{
        background: '#ffffff',
        borderRadius: '18px',
        padding: '16px',
        marginBottom: '16px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
        textAlign: 'center'
      }}
    >
      <div
        style={{
          fontSize: '0.82rem',
          fontWeight: 700,
          color: '#0d1b12',
          marginBottom: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px'
        }}
      >
        <Loader size={14} className="spin" /> Camera active — place QR inside box
      </div>

      <div
        id="reader"
        style={{
          width: '100%',
          minHeight: '250px',
          borderRadius: '12px',
          overflow: 'hidden',
          background: '#000000'
        }}
      />
    </div>
  )
}