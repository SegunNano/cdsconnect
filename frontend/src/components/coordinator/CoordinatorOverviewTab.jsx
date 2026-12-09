import { Users, Clock } from 'lucide-react'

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

export default function CoordinatorOverviewTab({
    overview,
    pendingExcuses,
    onOpenExcuses
}) {
    if (!overview) return null

    return (
        <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                <div style={cardStyle}>
                    <div style={{
                        fontSize: '0.65rem', fontWeight: 600, color: '#8fa396',
                        textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px'
                    }}>
                        Active Members
                    </div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#008751' }}>
                        {overview.total_members}
                    </div>
                </div>
                <div style={cardStyle}>
                    <div style={{
                        fontSize: '0.65rem', fontWeight: 600, color: '#8fa396',
                        textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px'
                    }}>
                        Meetings Held
                    </div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4f46e5' }}>
                        {overview.total_meetings}
                    </div>
                </div>
            </div>

            {pendingExcuses.length > 0 && (
                <div
                    onClick={onOpenExcuses}
                    style={{
                        ...cardStyle,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        cursor: 'pointer',
                        border: '1px solid #fff8e6',
                        marginBottom: '14px'
                    }}
                >
                    <div style={{
                        width: '44px', height: '44px',
                        background: '#fff8e6', borderRadius: '12px',
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'center', flexShrink: 0
                    }}>
                        <Clock size={20} color="#d4900a" />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0d1b12' }}>
                            Pending Excuses
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#8fa396' }}>
                            {pendingExcuses.length} awaiting review
                        </div>
                    </div>
                    <div style={{
                        background: '#fff8e6', color: '#d4900a',
                        fontSize: '0.72rem', fontWeight: 700,
                        padding: '4px 10px', borderRadius: '20px'
                    }}>
                        {pendingExcuses.length}
                    </div>
                </div>
            )}

            <div style={sectionHeadStyle}>Active Streams</div>
            {overview.active_streams.map(stream => (
                <div key={stream.id} style={{
                    ...cardStyle,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}>
                    <div style={{
                        width: '44px', height: '44px',
                        background: '#e6f4ee', borderRadius: '12px',
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'center', flexShrink: 0
                    }}>
                        <Users size={20} color="#008751" />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0d1b12', marginBottom: '2px' }}>
                            {stream.year} Batch {stream.batch} Stream {stream.stream}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#8fa396' }}>
                            {stream.member_count} members · Ends {new Date(stream.service_end + 'T12:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                        </div>
                    </div>
                    <div style={{
                        background: '#e6f4ee',
                        color: '#008751',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: '20px'
                    }}>
                        Active
                    </div>
                </div>
            ))}
        </>
    )
}