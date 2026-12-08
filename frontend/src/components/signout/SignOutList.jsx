import { CheckCircle } from 'lucide-react'

export default function SignOutList({
  attendance,
  isModalOpen,
  onSelectRecord
}) {
  return (
    <>
      <div
        style={{
          fontSize: '0.75rem',
          fontWeight: 700,
          color: '#8fa396',
          textTransform: 'uppercase',
          letterSpacing: '0.8px',
          marginBottom: '10px'
        }}
      >
        Sign-in List
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {attendance.map((record) => (
          <div
            key={record.id}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              padding: '14px 16px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              opacity: record.signed_out_at ? 0.6 : 1
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                background: record.signed_out_at ? '#e6f4ee' : '#f2f4f7',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.9rem',
                color: record.signed_out_at ? '#008751' : '#0d1b12',
                flexShrink: 0
              }}
            >
              {record.sequence_number}
            </div>

            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#0d1b12',
                  marginBottom: '2px'
                }}
              >
                {record.first_name} {record.last_name}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#8fa396' }}>
                {record.state_code}
                {record.is_late ? ' · Late' : ''}
              </div>
            </div>

            {record.signed_out_at ? (
              <CheckCircle size={20} color="#008751" />
            ) : (
              <button
                type="button"
                onClick={() => onSelectRecord(record)}
                disabled={isModalOpen}
                style={{
                  background: '#008751',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  cursor: isModalOpen ? 'not-allowed' : 'pointer',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: 'white'
                }}
              >
                Sign Out
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  )
}