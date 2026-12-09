import { FileText, CheckCircle, XCircle } from 'lucide-react'

const FONT = "'Plus Jakarta Sans', sans-serif"

const cardStyle = {
    background: '#ffffff',
    borderRadius: '14px',
    padding: '16px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
    marginBottom: '10px'
}

const sectionHeadStyle = {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#8fa396',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    marginBottom: '10px',
    fontFamily: FONT
}

export default function CoordinatorExcusesTab({
    pendingExcuses,
    reviewing,
    onReview
}) {
    return (
        <>
            <div style={sectionHeadStyle}>
                Pending Excuses ({pendingExcuses.length})
            </div>

            {pendingExcuses.length === 0 && (
                <div style={{
                    ...cardStyle, textAlign: 'center',
                    padding: '40px 20px'
                }}>
                    <CheckCircle size={32} color="#c2e0cf" style={{ marginBottom: '8px' }} />
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0d1b12', marginBottom: '4px' }}>
                        All caught up
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#8fa396' }}>
                        No pending excuse requests
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {pendingExcuses.map(excuse => (
                    <div key={excuse.id} style={cardStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <div>
                                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0d1b12' }}>
                                    {excuse.first_name} {excuse.last_name}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: '#8fa396' }}>
                                    {excuse.state_code} · {excuse.meeting_title}
                                </div>
                            </div>
                            <div style={{
                                background: '#fff8e6', color: '#d4900a',
                                fontSize: '0.65rem', fontWeight: 600,
                                padding: '3px 8px', borderRadius: '20px',
                                height: 'fit-content'
                            }}>
                                Pending
                            </div>
                        </div>

                        <div style={{
                            background: '#f2f4f7', borderRadius: '10px',
                            padding: '10px 12px', fontSize: '0.8rem',
                            color: '#4a5e52', marginBottom: '10px',
                            lineHeight: 1.5
                        }}>
                            {excuse.reason}
                        </div>

                        {excuse.evidence_url && (
                            <a
                                href={excuse.evidence_url}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                    display: 'inline-flex', alignItems: 'center',
                                    gap: '4px', fontSize: '0.72rem',
                                    color: '#008751', fontWeight: 600,
                                    textDecoration: 'none', marginBottom: '10px'
                                }}
                            >
                                <FileText size={12} color="#008751" />
                                View Evidence
                            </a>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            <button
                                onClick={() => onReview(excuse.id, 'approved')}
                                disabled={reviewing === excuse.id}
                                style={{
                                    background: '#e6f4ee', border: 'none',
                                    borderRadius: '10px', padding: '10px',
                                    cursor: 'pointer', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center',
                                    gap: '6px', fontSize: '0.78rem',
                                    fontWeight: 600, color: '#008751',
                                    fontFamily: FONT
                                }}
                            >
                                <CheckCircle size={14} color="#008751" />
                                Approve
                            </button>
                            <button
                                onClick={() => onReview(excuse.id, 'rejected')}
                                disabled={reviewing === excuse.id}
                                style={{
                                    background: '#fff0f0', border: 'none',
                                    borderRadius: '10px', padding: '10px',
                                    cursor: 'pointer', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center',
                                    gap: '6px', fontSize: '0.78rem',
                                    fontWeight: 600, color: '#e53e3e',
                                    fontFamily: FONT
                                }}
                            >
                                <XCircle size={14} color="#e53e3e" />
                                Reject
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </>
    )
}