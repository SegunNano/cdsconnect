import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'


export default function RequireActive({ children }) {
    const { member, loading } = useAuth()

    if (loading) {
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

    if (!member || !member.is_active) {
        return <Navigate to="/" replace />
    }

    return children
}