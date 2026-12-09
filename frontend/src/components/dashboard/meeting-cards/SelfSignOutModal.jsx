import { useEffect, useState, useCallback, useMemo } from "react"
import { Check, X, MapPin, ShieldCheck, Loader2 } from "lucide-react"
import PinInput from "../../common/PinInput"
import { getDistanceInMeters } from "../leafletIcons"
import { getStableLocation } from "../../../utils/usePreciseLocation"

const generateFourDigitCode = () =>
    String(Math.floor(1000 + Math.random() * 9000))

const getClientJitterMs = () => {
    if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
        const arr = new Uint32Array(1)
        window.crypto.getRandomValues(arr)
        return arr[0] % 1200
    }
    return Math.floor(Math.random() * 1200)
}

export default function SelfSignOutModal({
    isOpen,
    meeting,
    onClose,
    onSubmitSelfSignOut
}) {
    const [step, setStep] = useState("location") // "location" | "code"
    const [distanceMeters, setDistanceMeters] = useState(null)
    const [isWithinRadius, setIsWithinRadius] = useState(false)
    const [gpsError, setGpsError] = useState("")
    const [latestLocation, setLatestLocation] = useState(null)

    const [challengeCode, setChallengeCode] = useState("")
    const [reversedPin, setReversedPin] = useState("")
    const [submitError, setSubmitError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const expectedReversed = useMemo(
        () => challengeCode.split("").reverse().join(""),
        [challengeCode]
    )

    const resetModal = useCallback(() => {
        setStep("location")
        setDistanceMeters(null)
        setIsWithinRadius(false)
        setGpsError("")
        setLatestLocation(null)
        setChallengeCode(generateFourDigitCode())
        setReversedPin("")
        setSubmitError("")
        setSubmitting(false)
    }, [])

    useEffect(() => {
        if (isOpen) {
            resetModal()
        }
    }, [isOpen, resetModal])

    // Auto-poll getStableLocation while on step "location" and advance once inside radius_meters
    useEffect(() => {
        if (!isOpen || step !== "location" || !meeting) return

        let cancelled = false
        let pollTimeout = null
        let advanceTimeout = null

        const scheduleNextPoll = () => {
            if (!cancelled) {
                pollTimeout = setTimeout(pollLocation, 1500)
            }
        }

        const pollLocation = async () => {
            try {
                const reading = await getStableLocation(20, 8000)
                if (cancelled) return

                const userLat = Number(reading?.lat ?? reading?.latitude)
                const userLng = Number(reading?.lng ?? reading?.longitude)
                const venueLat = Number(meeting?.venue_lat ?? meeting?.latitude)
                const venueLng = Number(meeting?.venue_lng ?? meeting?.longitude)

                if (
                    !Number.isFinite(userLat) ||
                    !Number.isFinite(userLng) ||
                    !Number.isFinite(venueLat) ||
                    !Number.isFinite(venueLng)
                ) {
                    setDistanceMeters(null)
                    setIsWithinRadius(false)
                    setGpsError("Venue or device location is unavailable.")
                    scheduleNextPoll()
                    return
                }

                const dist = getDistanceInMeters(userLat, userLng, venueLat, venueLng)
                if (!Number.isFinite(dist)) {
                    setDistanceMeters(null)
                    setIsWithinRadius(false)
                    setGpsError("Unable to calculate distance to venue.")
                    scheduleNextPoll()
                    return
                }

                const radius = Number(meeting.radius_meters || 100)
                const inside = dist <= radius

                setDistanceMeters(dist)
                setIsWithinRadius(inside)
                setGpsError("")
                setLatestLocation({
                    lat: userLat,
                    lng: userLng,
                    accuracy: reading?.accuracy,
                    timestamp: Date.now()
                })

                if (inside) {
                    advanceTimeout = setTimeout(() => {
                        if (!cancelled) setStep("code")
                    }, 600)
                } else {
                    scheduleNextPoll()
                }
            } catch (err) {
                if (cancelled) return
                setDistanceMeters(null)
                setIsWithinRadius(false)
                setGpsError(err?.message || "Unable to get a stable GPS fix.")
                scheduleNextPoll()
            }
        }

        pollLocation()

        return () => {
            cancelled = true
            if (pollTimeout) clearTimeout(pollTimeout)
            if (advanceTimeout) clearTimeout(advanceTimeout)
        }
    }, [isOpen, step, meeting])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitError("")

        if (reversedPin !== expectedReversed) {
            setSubmitError(`Enter the code backwards (${expectedReversed}).`)
            return
        }

        setSubmitting(true)
        try {
            const jitterMs = getClientJitterMs()
            await new Promise((resolve) => setTimeout(resolve, jitterMs))

            await onSubmitSelfSignOut({
                meetingId: meeting.id,
                location: latestLocation,
                challengeCode,
                reversedCode: reversedPin
            })
            onClose()
        } catch (err) {
            setSubmitError(err.response?.data?.message || err.message || "Self sign-out failed.")
        } finally {
            setSubmitting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 4000,
                background: "rgba(13, 27, 18, 0.55)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
                fontFamily: "'Plus Jakarta Sans', sans-serif"
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "350px",
                    background: "#ffffff",
                    borderRadius: "18px",
                    padding: "20px",
                    boxShadow: "0 16px 40px rgba(0,0,0,0.18)"
                }}
            >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.9rem", fontWeight: 700, color: "#0d1b12" }}>
                        {step === "location" ? <MapPin size={17} color="#008751" /> : <ShieldCheck size={17} color="#008751" />}
                        {step === "location" ? "Checking Venue Location" : "Reverse Code Check"}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        style={{
                            width: "30px",
                            height: "30px",
                            borderRadius: "50%",
                            border: "none",
                            background: "#f2f4f7",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer"
                        }}
                    >
                        <X size={16} color="#4a5e52" />
                    </button>
                </div>

                {step === "location" ? (
                    <div style={{ textAlign: "center", padding: "10px 0" }}>
                        <div
                            style={{
                                width: "54px",
                                height: "54px",
                                borderRadius: "50%",
                                margin: "0 auto 12px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background: gpsError
                                    ? "#fff0f0"
                                    : distanceMeters === null
                                        ? "#f2f4f7"
                                        : isWithinRadius
                                            ? "#e6f4ee"
                                            : "#fff0f0",
                                color: gpsError
                                    ? "#e53e3e"
                                    : distanceMeters === null
                                        ? "#4a5e52"
                                        : isWithinRadius
                                            ? "#008751"
                                            : "#e53e3e"
                            }}
                        >
                            {gpsError ? (
                                <X size={26} />
                            ) : distanceMeters === null ? (
                                <Loader2 size={24} className="spin" />
                            ) : isWithinRadius ? (
                                <Check size={26} strokeWidth={2.8} />
                            ) : (
                                <X size={26} strokeWidth={2.8} />
                            )}
                        </div>

                        {gpsError ? (
                            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#e53e3e" }}>
                                {gpsError}
                            </div>
                        ) : distanceMeters === null ? (
                            <div style={{ fontSize: "0.8rem", color: "#4a5e52" }}>
                                Updating your location automatically...
                            </div>
                        ) : isWithinRadius ? (
                            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#008751" }}>
                                Inside venue range ({distanceMeters}m). Moving to verification...
                            </div>
                        ) : (
                            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#e53e3e" }}>
                                You are {distanceMeters} meters from the venue
                            </div>
                        )}

                        <div style={{ fontSize: "0.7rem", color: "#8fa396", marginTop: "8px" }}>
                            Location updates automatically while this window is open
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div style={{ fontSize: "0.76rem", color: "#4a5e52", marginBottom: "10px", textAlign: "center" }}>
                            Type this code backwards to sign out:
                        </div>

                        <div
                            style={{
                                background: "#f2f4f7",
                                borderRadius: "12px",
                                padding: "12px",
                                textAlign: "center",
                                fontSize: "1.4rem",
                                fontWeight: 800,
                                letterSpacing: "0.22em",
                                color: "#0d1b12",
                                marginBottom: "14px",
                                fontVariantNumeric: "tabular-nums"
                            }}
                        >
                            {challengeCode}
                        </div>

                        <div style={{ marginBottom: "14px" }}>
                            <PinInput value={reversedPin} onChange={setReversedPin} />
                        </div>

                        {submitError && (
                            <div style={{ fontSize: "0.75rem", color: "#e53e3e", marginBottom: "10px", fontWeight: 600, textAlign: "center" }}>
                                {submitError}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || reversedPin.length !== 4}
                            style={{
                                width: "100%",
                                background: submitting || reversedPin.length !== 4 ? "#9ecbb8" : "#008751",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "10px",
                                padding: "11px 14px",
                                fontSize: "0.82rem",
                                fontWeight: 700,
                                cursor: submitting || reversedPin.length !== 4 ? "not-allowed" : "pointer",
                                fontFamily: "'Plus Jakarta Sans', sans-serif"
                            }}
                        >
                            {submitting ? "Submitting..." : "Submit Self Sign-Out"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    )
}