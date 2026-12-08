import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getStreamById } from '../../services/streams.service'
import CorpsDashboardView from '../../components/dashboard/CorpsDashboardView'
import ServiceCompletedView from '../../components/dashboard/ServiceCompletedView'

export default function Dashboard() {
    const { member } = useAuth()
    const [stream, setStream] = useState(null)
    const [loadingStream, setLoadingStream] = useState(true)

    const streamId = member?.stream_id
    console.log({member, streamId})

    useEffect(() => {
        if (!member || member.member_type === 'staff') {
            setLoadingStream(false)
            return
        }

        if (!streamId) {
            setStream(null)
            setLoadingStream(false)
            return
        }

        let active = true
        setLoadingStream(true)

        getStreamById(streamId)
            .then((streamData) => {
                if (active) setStream(streamData)
            })
            .catch((err) => {
                console.error('Failed to fetch stream by ID:', err)
                if (active) setStream(null)
            })
            .finally(() => {
                if (active) setLoadingStream(false)
            })

        return () => {
            active = false
        }
    }, [member, streamId])

    if (!member) return null

    // 1. Staff -> redirect to coordinator dashboard
    if (member.member_type === 'staff') {
        return <Navigate to="/coordinator" replace />
    }

    // Wait for GET /streams/:id before deciding which view to render
    if (loadingStream) {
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

    const certificatesDistributed = Boolean(
        stream?.certificates_distributed ?? stream?.certificate_distributed
    )

    // 2. Stream certificates distributed -> Service Year Completed view
    if (certificatesDistributed) {
        return <ServiceCompletedView member={member} stream={stream} />
    }

    // 3. Default active corps member dashboard
    return <CorpsDashboardView member={member} stream={stream} />
}