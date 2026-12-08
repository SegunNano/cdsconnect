export const RATE = 500 // 1 token = ₦500

export const DEFAULT_VENUE_LAT = 6.4916551571223735
export const DEFAULT_VENUE_LNG = 3.349012905489806
// export const DEFAULT_RADIUS_METERS = 1000
export const DEFAULT_RADIUS_METERS = 100

const USER_WINDOW_MS = 5 * 60 * 1000
const BACKEND_BUFFER_MS = 10 * 1000
export const ALLOWED_WINDOW_MS = USER_WINDOW_MS + BACKEND_BUFFER_MS

export const BREAKOUT_SESSIONS = [
    "Web Development",
    "Project Management",
    "Graphic Design",
    "Cybersecurity",
    "Data Analysis",
    "UI/UX Design"
]

export const ROLES = [
    "president",
    "vice_president",
    "general_secretary",
    "treasurer",
    "assistant_treasurer",
    "financial_secretary",
    "pro1",
    "pro2",
    "member",
    "coordinator"
]

export const ELECTED_ROLES = ROLES.filter(role => !['member', 'coordinator'].includes(role))

export const NOTIFICATION_TYPES = {
    EXCUSE_SUBMITTED: 'excuse_submitted',
    EXCUSE_APPROVED: 'excuse_approved',
    EXCUSE_REJECTED: 'excuse_rejected',
    MEETING_CREATED: 'meeting_created',
    CLEARANCE_READY: 'clearance_ready',
    EXPENSE_LOGGED: 'expense_logged',
    REINSTATEMENT: 'reinstatement',
    ELECTION: 'election',
    TOPUP: 'topup',
    LOW_TOKEN: 'low_token',
    TOKEN_TRANSFER: 'token_transfer'
}

export const EXCUSE_STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    APPROVED_NOT_NEEDED: 'approved_not_needed',
    REJECTED: 'rejected',
    INCOME_LOGGED: 'income_logged'
}

export const PROOF_BUCKET = 'evidence'
export const MAX_TOKENS = 10
export const RETENTION_DAYS = 30
export const DIRECT_TOPUP_ROLES = ['treasurer', 'financial_secretary']
export const STATUSES = ['pending', 'approved', 'rejected', 'cancelled']
export const ALLOWED_PROOF = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
