import pool from '../config/db.js' // adjust to your db pool import

export default async (req, res, next) => {
    try {
        const memberId = req.member?.id

        if (!memberId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized.'
            })
        }

        // Reuse req.member.is_active if already loaded by auth middleware,
        // or query fresh from DB so pass-outs/deactivations take effect immediately
        let isActive = req.member?.is_active

        if (typeof isActive !== 'boolean') {
            const { rows } = await pool.query(
                'SELECT is_active FROM members WHERE id = $1',
                [memberId]
            )

            if (rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Member not found.'
                })
            }

            isActive = Boolean(rows[0].is_active)
            req.member.is_active = isActive
        }

        if (!isActive) {
            return res.status(403).json({
                success: false,
                message: 'Your account is inactive. This action is only available to active members.'
            })
        }

        return next()
    } catch (err) {
        return next(err)
    }
}