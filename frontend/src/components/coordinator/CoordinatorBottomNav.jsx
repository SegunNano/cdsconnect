import { Users, Calendar, Clock } from 'lucide-react'

const TABS = [
    { key: 'overview', label: 'Overview', icon: Users },
    { key: 'members', label: 'Members', icon: Users },
    { key: 'attendance', label: 'Attendance', icon: Calendar },
    { key: 'excuses', label: 'Excuses', icon: Clock }
]

export default function CoordinatorBottomNav({
    activeTab,
    onSelectTab,
    pendingExcusesCount
}) {
    return (
        <nav style={{
            position: 'fixed', bottom: 0,
            left: '50%', transform: 'translateX(-50%)',
            width: '100%', maxWidth: '390px',
            background: '#ffffff', borderTop: '1px solid #e8ece9',
            display: 'flex', padding: '10px 0 24px',
            zIndex: 100, boxShadow: '0 -4px 20px rgba(0,0,0,0.06)'
        }}>
            {TABS.map(tab => {
                const Icon = tab.icon
                const isActive = activeTab === tab.key
                return (
                    <div
                        key={tab.key}
                        onClick={() => onSelectTab(tab.key)}
                        style={{
                            flex: 1, display: 'flex',
                            flexDirection: 'column', alignItems: 'center',
                            gap: '4px', cursor: 'pointer'
                        }}
                    >
                        <div style={{
                            width: '32px', height: '32px',
                            display: 'flex', alignItems: 'center',
                            justifyContent: 'center',
                            background: isActive ? '#e6f4ee' : 'transparent',
                            borderRadius: '8px', position: 'relative'
                        }}>
                            <Icon size={18} color={isActive ? '#008751' : '#8fa396'} />
                            {tab.key === 'excuses' && pendingExcusesCount > 0 && (
                                <div style={{
                                    position: 'absolute', top: '2px', right: '2px',
                                    width: '8px', height: '8px',
                                    background: '#e53e3e', borderRadius: '50%'
                                }} />
                            )}
                        </div>
                        <div style={{
                            fontSize: '0.58rem', fontWeight: 600,
                            color: isActive ? '#008751' : '#8fa396',
                            textTransform: 'uppercase', letterSpacing: '0.5px'
                        }}>
                            {tab.label}
                        </div>
                    </div>
                )
            })}
        </nav>
    )
}