import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getStreamById } from '../../services/streams.service'
import CorpsDashboardView from '../../components/dashboard/CorpsDashboardView'
import ServiceCompletedView from '../../components/dashboard/ServiceCompletedView'

export default function Dashboard() {
    const { member } = useAuth()
    const [stream, setStream] = useState(null)
    const [checkingStream, setCheckingStream] = useState(true)

    const streamId = member?.stream

    const isCertDistributed = Boolean(
        stream?.certificates_distributed
    )

    useEffect(() => {
        if (!member || member.member_type === 'staff') {
            setCheckingStream(false)
            return
        }

        if (!streamId) {
            setStream(null)
            setCheckingStream(false)
            return
        }

        let active = true
        setCheckingStream(true)

        getStreamById(streamId)
            .then((data) => {
                if (active) setStream(data)
            })
            .catch((err) => {
                console.error('Failed to fetch member stream:', err)
                if (active) setStream(null)
            })
            .finally(() => {
                if (active) setCheckingStream(false)
            })

        return () => { active = false }
    }, [member, streamId])

    if (!member) return null

    // 1. Staff -> redirect to coordinator dashboard
    if (member.member_type === 'staff') {
        return <Navigate to="/coordinator" replace />
    }

    // Wait for stream check so active dashboard doesn't flash before completion view
    if (checkingStream) {
        return (
            <div style={{
                minHeight: '100vh',
                background: '#f2f4f7',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                maxWidth: '390px',
                margin: '0 auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#8fa396',
                fontSize: '0.85rem'
            }}>
                Loading...
            </div>
        )
    }

    // 2. Stream certificate distributed -> Service Year Completed view
    if (isCertDistributed) {
        return <ServiceCompletedView member={member} stream={stream} />
    }

    // 3. Default active corps member dashboard
    return <CorpsDashboardView member={member} stream={stream} />
}