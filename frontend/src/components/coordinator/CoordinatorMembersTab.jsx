import { useState } from 'react'
import { Download, ChevronRight } from 'lucide-react'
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

const accordionHeaderStyle = (open) => ({
    background: '#ffffff',
    borderRadius: '12px',
    padding: '11px 14px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    cursor: 'pointer',
    border: open ? '1.5px solid #cde8dc' : '1.5px solid transparent'
})

export default function CoordinatorMembersTab({ members = [] }) {
    const [openStreams, setOpenStreams] = useState({})

    const activeMembers = members.filter(m => m.is_active !== false)

    const streamGroups = {}
    activeMembers.forEach(m => {
        const key = `${m.stream_year} Batch ${m.stream_batch} Stream ${m.stream_number}`
        if (!streamGroups[key]) streamGroups[key] = []
        streamGroups[key].push(m)
    })

    const toggleStream = (streamName) => {
        setOpenStreams(prev => ({ ...prev, [streamName]: !prev[streamName] }))
    }

    const handleDownloadMembersPdf = () => {
        return downloadPdf('/coordinator/members/pdf', 'coordinator_members.pdf')
    }

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={sectionHeadStyle}>
                    Active Members ({activeMembers.length})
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

            {Object.keys(streamGroups).length === 0 ? (
                <div style={{
                    background: '#ffffff',
                    borderRadius: '14px',
                    padding: '32px 20px',
                    textAlign: 'center',
                    color: '#8fa396',
                    fontSize: '0.82rem',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.07)'
                }}>
                    No active members found.
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {Object.entries(streamGroups).map(([streamName, streamMembers]) => {
                        const isOpen = !!openStreams[streamName]
                        return (
                            <div key={streamName}>
                                <div
                                    onClick={() => toggleStream(streamName)}
                                    style={accordionHeaderStyle(isOpen)}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                                        <ChevronRight
                                            size={15}
                                            color="#8fa396"
                                            style={{
                                                transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                                                transition: 'transform 0.2s',
                                                flexShrink: 0
                                            }}
                                        />
                                        <span style={{
                                            fontSize: '0.78rem',
                                            fontWeight: 700,
                                            color: '#008751',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            {streamName}
                                        </span>
                                    </div>
                                    <span style={{
                                        background: '#e6f4ee',
                                        color: '#008751',
                                        fontSize: '0.65rem',
                                        fontWeight: 700,
                                        padding: '2px 8px',
                                        borderRadius: '20px',
                                        flexShrink: 0
                                    }}>
                                        {streamMembers.length}
                                    </span>
                                </div>

                                {isOpen && (
                                    <div style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '6px',
                                        marginTop: '8px',
                                        paddingLeft: '4px'
                                    }}>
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
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
        </>
    )
}