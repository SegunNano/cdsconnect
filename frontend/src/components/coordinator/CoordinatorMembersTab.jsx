import { Download } from 'lucide-react'
import { downloadPdf } from '../../utils/downloadPdf'

const FONT = "'Plus Jakarta Sans', sans-serif"

const sectionHeadStyle = {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#8fa396',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    fontFamily: FONT
}

export default function CoordinatorMembersTab({ members }) {
    const streamGroups = {}
    members.forEach(m => {
        const key = `${m.stream_year} Batch ${m.stream_batch} Stream ${m.stream_number}`
        if (!streamGroups[key]) streamGroups[key] = []
        streamGroups[key].push(m)
    })

    const handleDownloadMembersPdf = () => {
        return downloadPdf('/coordinator/members/pdf', 'coordinator_members.pdf')
    }

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={sectionHeadStyle}>
                    All Members ({members.length})
                </div>
                <button
                    onClick={handleDownloadMembersPdf}
                    style={{
                        background: '#008751', border: 'none',
                        borderRadius: '10px', padding: '8px 12px',
                        cursor: 'pointer', display: 'flex',
                        alignItems: 'center', gap: '6px',
                        fontSize: '0.72rem', fontWeight: 600,
                        color: 'white', fontFamily: FONT
                    }}
                >
                    <Download size={13} color="white" />
                    Download PDF
                </button>
            </div>

            {Object.entries(streamGroups).map(([streamName, streamMembers]) => (
                <div key={streamName} style={{ marginBottom: '20px' }}>
                    <div style={{
                        fontSize: '0.78rem', fontWeight: 700,
                        color: '#008751', marginBottom: '8px',
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <span>{streamName}</span>
                        <span style={{
                            background: '#e6f4ee', color: '#008751',
                            fontSize: '0.65rem', fontWeight: 700,
                            padding: '2px 8px', borderRadius: '20px'
                        }}>
                            {streamMembers.length}
                        </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {streamMembers.map((m, i) => (
                            <div key={m.id} style={{
                                background: '#ffffff',
                                borderRadius: '10px',
                                padding: '12px 14px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <div style={{
                                    width: '28px', height: '28px',
                                    background: '#f2f4f7', borderRadius: '8px',
                                    display: 'flex', alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.7rem', fontWeight: 700,
                                    color: '#8fa396', flexShrink: 0
                                }}>
                                    {i + 1}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0d1b12' }}>
                                        {m.first_name} {m.last_name}
                                        {m.role !== 'member' && (
                                            <span style={{
                                                background: '#eef2ff', color: '#4f46e5',
                                                fontSize: '0.6rem', fontWeight: 700,
                                                padding: '2px 5px', borderRadius: '4px',
                                                marginLeft: '6px'
                                            }}>
                                                {m.role.replace('_', ' ')}
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ fontSize: '0.68rem', color: '#8fa396' }}>
                                        {m.state_code}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </>
    )
}