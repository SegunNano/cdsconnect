import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Award, CheckCircle2, FileText, Calendar, Wallet } from 'lucide-react'
import api from '../../services/api'
import { UserTopBar } from './UserTopBar'
import { MemberChips } from './MemberChips'

export default function ServiceCompletedView({ member, certStatus }) {
    const navigate = useNavigate()
    const [unreadCount, setUnreadCount] = useState(0)
    const [showNotifications, setShowNotifications] = useState(false)

    useEffect(() => {
        api.get('/notifications/unread')
            .then((res) => {
                setUnreadCount(res?.data?.count ?? res?.count ?? 0)
            })
            .catch(() => {})
    }, [])

    const initials = `${member.first_name?.[0] || ''}${member.last_name?.[0] || ''}`.toUpperCase()
    const streamLabel = member.stream_year
        ? `${member.stream_year} Batch ${member.stream_batch}${member.stream_number ? ` Stream ${member.stream_number}` : ''}`
        : 'NYSC Service Year'

    const tokenCount = Number(member.token_balance ?? member.tokens ?? 0)
    const showWallet = tokenCount > 1

    return (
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
                {/* COMPLETION HERO CARD */}
                <div style={{
                    background: '#ffffff',
                    borderRadius: '18px',
                    padding: '28px 20px',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
                    textAlign: 'center',
                    marginBottom: '14px',
                    border: '1.5px solid #cde8dc'
                }}>
                    <div style={{
                        width: '72px',
                        height: '72px',
                        borderRadius: '22px',
                        background: '#e6f4ee',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 18px'
                    }}>
                        <Award size={36} color="#008751" />
                    </div>

                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        background: '#e6f4ee',
                        color: '#008751',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: '999px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        marginBottom: '12px'
                    }}>
                        <CheckCircle2 size={12} />
                        Service Year Completed
                    </div>

                    <h2 style={{
                        fontSize: '1.18rem',
                        fontWeight: 800,
                        color: '#0d1b12',
                        margin: '0 0 8px'
                    }}>
                        Congratulations, {member.first_name}!
                    </h2>

                    <p style={{
                        fontSize: '0.8rem',
                        color: '#4a5e52',
                        lineHeight: 1.6,
                        margin: '0 0 18px'
                    }}>
                        You have completed your CDS service year for <strong>{streamLabel}</strong>. Certificates for your stream have been distributed.
                    </p>

                    {certStatus?.collected_at && (
                        <div style={{
                            background: '#f8fdf9',
                            border: '1px solid #cde8dc',
                            borderRadius: '10px',
                            padding: '10px 12px',
                            fontSize: '0.74rem',
                            color: '#008751',
                            fontWeight: 600
                        }}>
                            Certificate collected on {new Date(certStatus.collected_at).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                            })}
                        </div>
                    )}
                </div>

                {/* QUICK LINKS FOR COMPLETED MEMBERS */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <button
                        onClick={() => navigate('/clearance')}
                        style={{
                            background: '#ffffff',
                            border: 'none',
                            borderRadius: '14px',
                            padding: '16px 14px',
                            boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
                            cursor: 'pointer',
                            textAlign: 'left',
                            fontFamily: "'Plus Jakarta Sans', sans-serif"
                        }}
                    >
                        <div style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '10px',
                            background: '#e6f4ee',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '10px'
                        }}>
                            <FileText size={16} color="#008751" />
                        </div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0d1b12', marginBottom: '2px' }}>
                            Clearance
                        </div>
                        <div style={{ fontSize: '0.68rem', color: '#8fa396' }}>
                            View clearance slips
                        </div>
                    </button>

                    <button
                        onClick={() => navigate('/record')}
                        style={{
                            background: '#ffffff',
                            border: 'none',
                            borderRadius: '14px',
                            padding: '16px 14px',
                            boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
                            cursor: 'pointer',
                            textAlign: 'left',
                            fontFamily: "'Plus Jakarta Sans', sans-serif"
                        }}
                    >
                        <div style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '10px',
                            background: '#eef2ff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '10px'
                        }}>
                            <Calendar size={16} color="#4f46e5" />
                        </div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0d1b12', marginBottom: '2px' }}>
                            Attendance
                        </div>
                        <div style={{ fontSize: '0.68rem', color: '#8fa396' }}>
                            View full history
                        </div>
                    </button>

                    {showWallet && (
                        <button
                            onClick={() => navigate('/wallet')}
                            style={{
                                gridColumn: '1 / -1',
                                background: '#ffffff',
                                border: '1.5px solid #cde8dc',
                                borderRadius: '14px',
                                padding: '14px 16px',
                                boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '12px',
                                textAlign: 'left',
                                fontFamily: "'Plus Jakarta Sans', sans-serif"
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '10px',
                                    background: '#e6f4ee',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    <Wallet size={17} color="#008751" />
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0d1b12', marginBottom: '2px' }}>
                                        Wallet
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#8fa396' }}>
                                        {tokenCount} tokens · ≈ ₦{(tokenCount * 500).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                            <span style={{
                                background: '#e6f4ee',
                                color: '#008751',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                padding: '4px 10px',
                                borderRadius: '999px'
                            }}>
                                {tokenCount}
                            </span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}