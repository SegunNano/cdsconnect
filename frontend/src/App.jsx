import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/member/Dashboard'
import AttendanceHistory from './pages/member/AttendanceHistory'
import Profile from './pages/member/Profile'
import ExcuseForm from './pages/member/ExcuseForm'
import ClearanceSlip from './pages/member/ClearanceSlip'
import SignOutPanel from './pages/member/SignOutPanel'
import TopUp from './pages/treasurer/TopUp'
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard'
import DevDashboard from './pages/dev/DevDashboard'
import VerifySlip from './pages/public/VerifySlip'
import Onboarding from './pages/auth/Onboarding'
import TokenHistory from './pages/member/TokenHistory'
import Treasury from './pages/member/Treasury'
import UnderConstruction from './pages/public/UnderConstruction' 
import CertificateCollate from './pages/member/CertificateCollate'
import Election from './pages/member/Election'


import { ROUTE_ROLES } from './constants'

// Set to true to override all routes, or false to restore normal app flow
const IS_MAINTENANCE_MODE = import.meta.env.VITE_MAINTENANCE_MODE === 'true'

function HomeRedirect() {
    const { member, loading } = useAuth()
    if (loading) return null
    if (!member) return <Navigate to="/login" replace />
    if (member.member_type === 'staff') return <Navigate to="/coordinator" replace />
    return <Navigate to="/home" replace />
}

export default function App() {
    // Overrides all pages when active
    if (IS_MAINTENANCE_MODE) {
        return (
            <BrowserRouter>
                <Routes>
                    <Route path="*" element={<UnderConstruction />} />
                </Routes>
            </BrowserRouter>
        )
    }

    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Public */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/onboarding" element={<Onboarding />} />

                    {/* Root redirect */}
                    <Route path="/" element={<HomeRedirect />} />

                    {/* Member */}
                    <Route path="/home" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                    <Route path="/attendance" element={<ProtectedRoute><AttendanceHistory /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/clearance" element={<ProtectedRoute><ClearanceSlip /></ProtectedRoute>} />
                    <Route path="/clearance/:meetingId" element={<ProtectedRoute><ClearanceSlip /></ProtectedRoute>} />
                    <Route path="/tokens" element={<ProtectedRoute><TokenHistory /></ProtectedRoute>} />

                    <Route path="/topup" element={<ProtectedRoute roles={ROUTE_ROLES.topup}><TopUp /></ProtectedRoute>} />
                    <Route path="/treasury" element={<ProtectedRoute roles={ROUTE_ROLES.treasury}><Treasury /></ProtectedRoute>} />
                    <Route path="/signout" element={<ProtectedRoute roles={ROUTE_ROLES.signout}><SignOutPanel /></ProtectedRoute>} />
                    <Route path="/certificates/collate" element={<ProtectedRoute roles={ROUTE_ROLES.certificates}><CertificateCollate /></ProtectedRoute>} />
                    
                    <Route path="/excuse" element={<ProtectedRoute requireActive><ExcuseForm /></ProtectedRoute>} />
                    <Route path="/election" element={<ProtectedRoute requireActive><Election /></ProtectedRoute>} />  
                    <Route path="/verify/:qrToken" element={<VerifySlip />} />


                    {/* Coordinator */}
                    <Route path="/coordinator" element={<ProtectedRoute><CoordinatorDashboard /></ProtectedRoute>} />
                    {/* DEV */}
                    <Route path="/dev" element={<ProtectedRoute requireDev={true}><DevDashboard /></ProtectedRoute>} />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}