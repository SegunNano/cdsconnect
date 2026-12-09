import {
    getCertificateStatus, payForCertificates,
    buildMembershipCertificate, buildExcellenceCertificate,
    getPaidMembers,
    buildCollationPdf
} from './certificates.service.js'
import pool from '../../config/db.js'
import { generateCollationPdf } from '../../utils/collation.pdf.js'


export const getStatus = async (req, res, next) => {
    try {
        const data = await getCertificateStatus(req.member.id)
        res.status(200).json({ success: true, data })
    } catch (err) { next(err) }
}

export const pay = async (req, res, next) => {
    try {
        const data = await payForCertificates(req.member.id)
        res.status(200).json({ success: true, data })
    } catch (err) { next(err) }
}

export const downloadMembership = async (req, res, next) => {
    try {
        const memberId = req.query.memberId || req.member.id
        const buffer = await buildMembershipCertificate(parseInt(memberId))
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="certificate-membership-${Date.now()}.pdf"`,
            'Content-Length': buffer.length
        })
        res.send(buffer)
    } catch (err) { next(err) }
}

export const downloadExcellence = async (req, res, next) => {
    try {
        const memberId = req.query.memberId || req.member.id
        const buffer = await buildExcellenceCertificate(parseInt(memberId))
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="certificate-excellence-${Date.now()}.pdf"`,
            'Content-Length': buffer.length
        })
        res.send(buffer)
    } catch (err) { next(err) }
}

export const paidMembersList = async (req, res, next) => {
    try {
        const data = await getPaidMembers()
        res.status(200).json({ success: true, data })
    } catch (err) { next(err) }
}


export const getCollateStatus = async () => {
    const result = await pool.query(
        `SELECT 
            COUNT(cp.id) AS paid_count,
            COUNT(DISTINCT s.id) FILTER (
                WHERE s.certificate_unlocked = true
                  AND COALESCE(s.certificates_distributed, false) = false
            ) AS active_streams
        FROM streams s
        LEFT JOIN certificate_payments cp
            ON cp.stream_id = s.id
           AND s.certificate_unlocked = true
           AND COALESCE(s.certificates_distributed, false) = false`
    )

    const { paid_count, active_streams } = result.rows[0]
    const activeCount = parseInt(active_streams, 10) || 0
    const paidCount = parseInt(paid_count, 10) || 0

    return {
        show_tab: activeCount > 0,
        paid_count: paidCount
    }
}

export const getCollateData = async () => {
    const result = await pool.query(
        `SELECT 
            s.id AS stream_id,
            s.year AS stream_year,
            s.batch AS stream_batch,
            s.stream AS stream_number,
            s.certificate_unlocked,
            s.certificates_distributed,
            m.id AS member_id,
            m.first_name,
            m.last_name,
            m.state_code,
            m.role,
            cp.paid_at,
            cp.tokens_paid
        FROM streams s
        JOIN certificate_payments cp ON cp.stream_id = s.id
        JOIN members m ON cp.member_id = m.id
        WHERE s.certificates_distributed = false
        ORDER BY s.callup_date DESC, m.last_name ASC`
    )

    // Group by stream
    const grouped = {}
    result.rows.forEach(row => {
        const key = row.stream_id
        if (!grouped[key]) {
            grouped[key] = {
                stream_id: row.stream_id,
                stream_year: row.stream_year,
                stream_batch: row.stream_batch,
                stream_number: row.stream_number,
                certificate_unlocked: row.certificate_unlocked,
                members: []
            }
        }
        grouped[key].members.push({
            id: row.member_id,
            first_name: row.first_name,
            last_name: row.last_name,
            state_code: row.state_code,
            role: row.role,
            is_exco: row.role !== 'member',
            paid_at: row.paid_at
        })
    })

    return Object.values(grouped)
}


export const collateStatus = async (req, res, next) => {
    try {
        const data = await getCollateStatus()

        res.status(200).json({
            success: true,
            data
        })
    } catch (err) {
        next(err)
    }
}

export const collate = async (req, res, next) => {
    try {
        const data = await getCollateData()

        res.status(200).json({
            success: true,
            data
        })
    } catch (err) {
        next(err)
    }
}

export const markCollateDone = async (req, res, next) => {
    const client = await pool.connect()
    try {
        const { streamId } = req.params

        await client.query('BEGIN')

        const result = await client.query(
            `UPDATE streams
             SET certificates_distributed = true,
                 certificate_unlocked = false,
                 service_end = NOW()
             WHERE id = $1
             RETURNING id, service_end`,
            [streamId]
        )

        if (result.rowCount === 0) {
            await client.query('ROLLBACK')
            return res.status(404).json({
                success: false,
                message: 'Stream not found.'
            })
        }

        await client.query(
            `UPDATE email_jobs
             SET status = 'expired'
             WHERE status = 'pending' AND kind = 'certificates' AND stream_id = $1`,
            [streamId]
        )

        const membersResult = await client.query(
            `UPDATE members
             SET is_active = false,
                 role = 'member'
             WHERE stream_id = $1
             RETURNING id`,
            [streamId]
        )

        await client.query('COMMIT')

        res.status(200).json({
            success: true,
            message: 'Stream marked as distributed.',
            serviceEnd: result.rows[0].service_end,
            updatedMembersCount: membersResult.rowCount
        })
    } catch (err) {
        await client.query('ROLLBACK').catch(() => {})
        next(err)
    } finally {
        client.release()
    }
}

export const downloadCollationPdf = async (req, res, next) => {
    try {
        const streamId = Number(req.params.streamId)
        if (!Number.isInteger(streamId) || streamId <= 0) {
            return res.status(400).json({ message: 'Invalid stream ID.' })
        }

        const buffer = await buildCollationPdf(streamId)
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="paid-certificates-${streamId}.pdf"`,
            'Content-Length': buffer.length
        })
        return res.send(buffer)
    } catch (err) {
        return next(err)
    }
}