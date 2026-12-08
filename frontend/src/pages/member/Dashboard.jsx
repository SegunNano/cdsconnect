import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import CorpsDashboardView from '../../components/dashboard/CorpsDashboardView'
import ServiceCompletedView from '../../components/dashboard/ServiceCompletedView'

export default function Dashboard() {
    const { member } = useAuth()
    const [certStatus, setCertStatus] = useState(null)
    const [checkingStatus, setCheckingStatus] = useState(true)

    // Determine immediately if member object already carries stream certificate flag
    const streamCertsDistributed = Boolean(
        member?.stream?.certificates_distributed ??
        member?.certificates_distributed ??
        certStatus?.certificates_distributed ??
        certStatus?.stream_certificates_distributed
    )

    useEffect(() => {
        if (!member || member.member_type === 'staff') {
            setCheckingStatus(false)
            return
        }

        // If AuthContext already knows certificates are distributed, skip extra wait
        if (member?.stream?.certificates_distributed || member?.certificates_distributed) {
            setCheckingStatus(false)
            return
        }

        let active = true
        api.get('/certificates/status')
            .then((res) => {
                if (active) setCertStatus(res.data?.data ?? res.data)
            })
            .catch((err) => {
                console.error('Certificate status check failed:', err)
            })
            .finally(() => {
                if (active) setCheckingStatus(false)
            })

        return () => { active = false }
    }, [member])

    if (!member) return null

    // 1. Staff -> redirect to coordinator dashboard
    if (member.member_type === 'staff') {
        return <Navigate to="/coordinator" replace />
    }

    // Avoid flashing active dashboard while checking stream certificate status
    if (checkingStatus) {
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

    // 2. Stream certificates distributed -> Service Year Completed view
    if (streamCertsDistributed) {
        return <ServiceCompletedView member={member} certStatus={certStatus} />
    }

    // 3. Default active corps member dashboard
    return <CorpsDashboardView member={member} certStatus={certStatus} />
}