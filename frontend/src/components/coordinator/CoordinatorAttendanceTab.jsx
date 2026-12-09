import { Download, CheckCircle, XCircle } from 'lucide-react'
import { downloadPdf } from '../../utils/downloadPdf'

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

export default function CoordinatorAttendanceTab({
    meetings,
    selectedMeeting,
    onSelectMeeting,
    attendanceReport,
    reportLoading
}) {
    const handleDownloadAttendancePdf = () => {
        if (!selectedMeeting) return
        return downloadPdf(
            `/coordinator/attendance/${selectedMeeting}/pdf`,
            'attendance_report.pdf'
        )
    }

    return (
        <>
            <div style={sectionHeadStyle}>Meeting Attendance</div>

            <div style={{ ...cardStyle, marginBottom: '14px' }}>
                <div style={{
                    fontSize: '0.68rem', fontWeight: 600, color: '#4a5e52',
                    textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px'
                }}>
                    Select Meeting
                </div>
                <select
                    value={selectedMeeting}
                    onChange={e => onSelectMeeting(e.target.value)}
                    style={{
                        width: '100%',
                        background: '#f2f4f7',
                        border: 'none',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        fontSize: '0.85rem',
                        color: selectedMeeting ? '#0d1b12' : '#8fa396',
                        outline: 'none',
                        fontFamily: FONT,
                        appearance: 'none'
                    }}
                >
                    <option value="">Choose a meeting...</option>
                    {meetings
                        .filter(m => new Date(m.sign_in_close) < new Date())
                        .map(m => (
                            <option key={m.id} value={m.id}>
                                {m.title} — {m.meeting_date}
                            </option>
                        ))
                    }
                </select>
            </div>

            {reportLoading && (
                <div style={{ textAlign: 'center', color: '#8fa396', fontSize: '0.82rem', padding: '20px 0' }}>
                    Loading report...
                </div>
            )}

            {attendanceReport && !reportLoading && (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '14px' }}>
                        {[
                            { label: 'Present', value: attendanceReport.totals.present, color: '#008751' },
                            { label: 'Absent', value: attendanceReport.totals.absent, color: '#e53e3e' },
                            { label: 'Total', value: attendanceReport.totals.total, color: '#0d1b12' }
                        ].map(stat => (
                            <div key={stat.label} style={{
                                background: '#ffffff',
                                borderRadius: '12px',
                                padding: '14px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: stat.color }}>
                                    {stat.value}
                                </div>
                                <div style={{ fontSize: '0.62rem', fontWeight: 600, color: '#8fa396', textTransform: 'uppercase' }}>
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={handleDownloadAttendancePdf}
                        style={{
                            width: '100%',
                            background: '#008751', border: 'none',
                            borderRadius: '12px', padding: '13px',
                            cursor: 'pointer', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            gap: '8px', fontSize: '0.85rem',
                            fontWeight: 700, color: 'white',
                            fontFamily: FONT,
                            marginBottom: '14px'
                        }}
                    >
                        <Download size={16} color="white" />
                        Download Attendance PDF
                    </button>

                    <div style={{
                        fontSize: '0.75rem', fontWeight: 700, color: '#008751',
                        textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px'
                    }}>
                        Present ({attendanceReport.totals.present})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                        {attendanceReport.present.map(m => (
                            <div key={m.id} style={{
                                background: '#ffffff', borderRadius: '10px',
                                padding: '12px 14px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                display: 'flex', alignItems: 'center', gap: '10px'
                            }}>
                                <CheckCircle size={16} color="#008751" />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0d1b12' }}>
                                        {m.first_name} {m.last_name}
                                    </div>
                                    <div style={{ fontSize: '0.68rem', color: '#8fa396' }}>
                                        {m.state_code}
                                        {m.is_late ? ' · Late' : ''}
                                        {m.marked_present_by ? ' · Manual' : ''}
                                    </div>
                                </div>
                                <div style={{ fontSize: '0.7rem', color: '#8fa396' }}>
                                    #{m.sequence_number || '—'}
                                </div>
                            </div>
                        ))}
                        {attendanceReport.present.length === 0 && (
                            <div style={{ color: '#8fa396', fontSize: '0.82rem', textAlign: 'center', padding: '12px' }}>
                                No one present
                            </div>
                        )}
                    </div>

                    <div style={{
                        fontSize: '0.75rem', fontWeight: 700, color: '#e53e3e',
                        textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px'
                    }}>
                        Absent ({attendanceReport.totals.absent})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {attendanceReport.absent.map(m => (
                            <div key={m.id} style={{
                                background: '#ffffff', borderRadius: '10px',
                                padding: '12px 14px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                                display: 'flex', alignItems: 'center', gap: '10px'
                            }}>
                                <XCircle size={16} color="#e53e3e" />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0d1b12' }}>
                                        {m.first_name} {m.last_name}
                                    </div>
                                    <div style={{ fontSize: '0.68rem', color: '#8fa396' }}>
                                        {m.state_code}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {attendanceReport.absent.length === 0 && (
                            <div style={{ color: '#8fa396', fontSize: '0.82rem', textAlign: 'center', padding: '12px' }}>
                                No absentees
                            </div>
                        )}
                    </div>
                </>
            )}
        </>
    )
}