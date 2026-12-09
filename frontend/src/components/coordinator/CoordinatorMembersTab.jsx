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

const streamHeaderStyle = (open) => ({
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

const Chevron = ({ open }) => (
    <ChevronRight
        size={16}
        color="#8fa396"
        style={{
            transform: open ? 'rotate(90deg)' : 'rotate(0)',
            transition: 'transform 0.2s',
            flexShrink: 0
        }}
    />
)

const isMemberActive = (member) => {
    if (typeof member.is_active === 'boolean') return member.is_active
    return true
}

const getStreamLabel = (stream, fallbackIndex) => {
    if (stream.name) return stream.name
    const year = stream.year ?? stream.stream_year
    const batch = stream.batch ?? stream.stream_batch
    const streamNum = stream.stream ?? stream.stream_number
    if (year && batch && streamNum) return `${year} Batch ${batch} Stream ${streamNum}`
    if (year && batch) return `${year} Batch ${batch}`
    return `Stream ${stream.id ?? fallbackIndex + 1}`
}

export default function CoordinatorMembersTab({ members = [], streams = [] }) {
    const [openStreams, setOpenStreams] = useState({})

    const toggleStream = (key) => {
        setOpenStreams(prev => ({ ...prev, [key]: !prev[key] }))
    }

    const activeMembers = members.filter(isMemberActive)

    const buildStreamGroups = (targetActive) => {
        const groups = []
        const byKey = {}
        const keyById = {}
        const keyByYBS = {}
        const keyByYB = {}

        streams.forEach((s, idx) => {
            if (Boolean(s.is_active) !== targetActive) return

            const key = s.id != null ? `stream_${s.id}` : `stream_idx_${idx}`
            const group = {
                key,
                label: getStreamLabel(s, idx),
                isActive: targetActive,
                members: []
            }
            groups.push(group)
            byKey[key] = group.members

            if (s.id != null) keyById[String(s.id)] = key

            const year = s.year ?? s.stream_year
            const batch = s.batch ?? s.stream_batch
            const streamNum = s.stream ?? s.stream_number

            if (year != null && batch != null && streamNum != null) {
                keyByYBS[`${String(year).trim()}_${String(batch).trim().toUpperCase()}_${String(streamNum).trim()}`] = key
            }
            if (year != null && batch != null) {
                const ybKey = `${String(year).trim()}_${String(batch).trim().toUpperCase()}`
                if (!keyByYB[ybKey]) keyByYB[ybKey] = key
            }
        })

        const unassigned = []

        members.forEach(m => {
            const memberActive = isMemberActive(m)
            if (memberActive !== targetActive) return

            const mYear = m.stream_year ?? m.year
            const mBatch = m.stream_batch ?? m.batch
            const mStream = m.stream_number ?? m.stream

            let matchedKey = null
            if (m.stream_id != null && keyById[String(m.stream_id)]) {
                matchedKey = keyById[String(m.stream_id)]
            } else if (mYear != null && mBatch != null && mStream != null) {
                const ybsKey = `${String(mYear).trim()}_${String(mBatch).trim().toUpperCase()}_${String(mStream).trim()}`
                if (keyByYBS[ybsKey]) matchedKey = keyByYBS[ybsKey]
            }

            if (!matchedKey && mYear != null && mBatch != null) {
                const ybKey = `${String(mYear).trim()}_${String(mBatch).trim().toUpperCase()}`
                if (keyByYB[ybKey]) matchedKey = keyByYB[ybKey]
            }

            if (matchedKey && byKey[matchedKey]) {
                byKey[matchedKey].push(m)
            } else {
                unassigned.push(m)
            }
        })

        if (unassigned.length > 0) {
            groups.push({
                key: targetActive ? 'unassigned_active' : 'unassigned_inactive',
                label: targetActive ? 'Other Active Members' : 'Other Inactive Members',
                isActive: targetActive,
                members: unassigned
            })
        }

        return groups
    }

    const activeStreamGroups = buildStreamGroups(true)
    const inactiveStreamGroups = buildStreamGroups(false)

    const handleDownloadMembersPdf = () => {
        return downloadPdf('/coordinator/members/pdf', 'coordinator_members.pdf')
    }

    const renderStreamAccordions = (groups) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
            {groups.map(group => {
                const isOpen = !!openStreams[group.key]
                return (
                    <div key={group.key}>
                        <div
                            onClick={() => toggleStream(group.key)}
                            style={streamHeaderStyle(isOpen)}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                                <Chevron open={isOpen} />
                                <span style={{
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    color: '#0d1b12',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}>
                                    {group.label}
                                </span>
                            </div>
                            <span style={{
                                background: group.isActive ? '#e6f4ee' : '#f2f4f7',
                                color: group.isActive ? '#008751' : '#8fa396',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: '20px',
                                flexShrink: 0
                            }}>
                                {group.members.length}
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
                                {group.members.length > 0 ? (
                                    group.members.map((m, i) => (
                                        <div key={m.id} style={{
                                            background: '#ffffff',
                                            borderRadius: '10px',
                                            padding: '12px 14px',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            opacity: group.isActive ? 1 : 0.7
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
                                                    {m.role && m.role !== 'member' && (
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
                                    ))
                                ) : (
                                    <div style={{
                                        background: '#ffffff',
                                        borderRadius: '10px',
                                        padding: '12px 14px',
                                        textAlign: 'center',
                                        color: '#8fa396',
                                        fontSize: '0.75rem'
                                    }}>
                                        No members in this stream
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    )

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

            {activeStreamGroups.length > 0 && (
                <>
                    <div style={{ ...sectionHeadStyle, marginBottom: '8px' }}>
                        Active Streams
                    </div>
                    {renderStreamAccordions(activeStreamGroups)}
                </>
            )}

            {inactiveStreamGroups.length > 0 && (
                <>
                    <div style={{ ...sectionHeadStyle, marginTop: '14px', marginBottom: '8px' }}>
                        Inactive Streams
                    </div>
                    {renderStreamAccordions(inactiveStreamGroups)}
                </>
            )}
        </>
    )
}