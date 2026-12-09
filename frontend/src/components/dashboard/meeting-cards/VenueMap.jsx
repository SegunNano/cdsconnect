import { useEffect, useState } from "react"
import { MapContainer, TileLayer, Marker, Circle, useMap } from 'react-leaflet'
import { MapPin, Lock } from 'lucide-react'
import { venuePin, userPin, getDistanceInMeters } from "../leafletIcons"
import api from "../../../services/api"
import { getStableLocation } from "../../../utils/usePreciseLocation"

// Helper component to dynamically adjust map bounds
function RecenterAutomatically({ venueLat, venueLng, userLocation }) {
    const map = useMap()

    useEffect(() => {
        if (userLocation?.lat && userLocation?.lng) {
            const bounds = [
                [venueLat, venueLng],
                [userLocation.lat, userLocation.lng]
            ]
            map.fitBounds(bounds, { padding: [30, 30] })
        } else {
            map.setView([venueLat, venueLng], 16)
        }
    }, [venueLat, venueLng, userLocation, map])

    return null
}

const VenueMap = ({
    meeting,
    userLocation,
    onLocationUpdate,
    cardStyle,
    signInError,
    signingIn,
    formatTime,
    member,
    handleSignIn,
    signInClose
}) => {
    const [suspensionData, setSuspensionData] = useState({ is_suspended: false, missed_meeting: null })
    const [loadingSuspension, setLoadingSuspension] = useState(true)
    const [liveLocation, setLiveLocation] = useState(userLocation || null)
    const [locating, setLocating] = useState(false)

    // Sync if parent passes a newer userLocation
    useEffect(() => {
        if (userLocation?.lat && userLocation?.lng) {
            setLiveLocation(userLocation)
        }
    }, [userLocation])

    // Automatically check backend suspension route on mount
    useEffect(() => {
        const fetchSuspensionStatus = async () => {
            if (!member?.id) return
            try {
                const response = await api.get(`/attendance/suspension/${member.id}`)
                const { data } = response
                if (data?.success) {
                    setSuspensionData(data.data)
                }
            } catch (err) {
                console.error("Failed to load suspension check:", err)
            } finally {
                setLoadingSuspension(false)
            }
        }

        fetchSuspensionStatus()
    }, [member?.id])

    const isLate = meeting.state === 'open_late'
    const totalCost = isLate ? meeting.meeting_cost + meeting.lateness_cost : meeting.meeting_cost
    const venueLat = parseFloat(meeting.venue_lat)
    const venueLng = parseFloat(meeting.venue_lng)
    const radiusMeters = Number(meeting.radius_meters || 100)

    const activeLocation = liveLocation?.lat && liveLocation?.lng ? liveLocation : userLocation

    const distanceMeters = (activeLocation?.lat && activeLocation?.lng)
        ? getDistanceInMeters(activeLocation.lat, activeLocation.lng, venueLat, venueLng)
        : null

    const isWithinGeofence = distanceMeters !== null && distanceMeters <= radiusMeters

    // Combine mount check with runtime sign-in error check
    const isSuspended = suspensionData.is_suspended || (signInError && signInError.toLowerCase().includes('suspended'))

    // Continuously poll GPS in background until inside geofence (stops once suspended or inside radius)
    useEffect(() => {
        if (loadingSuspension || isSuspended || isWithinGeofence) {
            setLocating(false)
            return
        }

        let cancelled = false
        let retryTimer = null

        const pollLocation = async () => {
            if (cancelled) return
            setLocating(true)

            try {
                const reading = await getStableLocation(20, 8000)
                if (cancelled) return

                const nextLoc = {
                    lat: reading.lat,
                    lng: reading.lng,
                    accuracy: reading.accuracy
                }

                setLiveLocation(nextLoc)
                onLocationUpdate?.(nextLoc)

                const dist = getDistanceInMeters(reading.lat, reading.lng, venueLat, venueLng)
                if (dist <= radiusMeters) {
                    setLocating(false)
                    return
                }
            } catch (err) {
                if (!cancelled) {
                    console.warn("Location poll retry:", err?.message || err)
                }
            } finally {
                if (!cancelled) {
                    setLocating(false)
                }
            }

            if (!cancelled) {
                retryTimer = setTimeout(pollLocation, 1500)
            }
        }

        pollLocation()

        return () => {
            cancelled = true
            if (retryTimer) clearTimeout(retryTimer)
        }
    }, [loadingSuspension, isSuspended, isWithinGeofence, venueLat, venueLng, radiusMeters, onLocationUpdate])

    const formattedDistance = distanceMeters !== null
        ? distanceMeters >= 1000
            ? `${(distanceMeters / 1000).toFixed(1)}km away`
            : `${distanceMeters}m away`
        : locating
            ? 'Updating GPS...'
            : null

    const missedTitle = suspensionData.missed_meeting?.title
    const suspensionReason = missedTitle
        ? `Your account is suspended due to unclosed attendance in "${missedTitle}".`
        : signInError || 'Your account is suspended due to unclosed attendance in the previous meeting.'

    return (
        <div style={{ ...cardStyle, padding: '16px' }}>
            {/* Header section */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#8fa396', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '2px' }}>
                        Today's Meeting
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0d1b12' }}>
                        {meeting.title}
                    </div>
                </div>
                <div style={{
                    background: isLate ? '#fff8e6' : '#e6f4ee',
                    color: isLate ? '#d4900a' : '#008751',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    padding: '4px 10px',
                    borderRadius: '20px',
                    whiteSpace: 'nowrap'
                }}>
                    {isLate ? 'Late' : 'On time'}
                </div>
            </div>

            {/* General runtime errors (Non-Suspension) */}
            {signInError && !isSuspended && (
                <div style={{
                    background: '#fff0f0',
                    color: '#e53e3e',
                    fontSize: '0.78rem',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    marginBottom: '10px',
                    textAlign: 'center'
                }}>
                    {signInError}
                </div>
            )}

            {/* Map Canvas Wrapper */}
            <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', height: '260px' }}>
                <MapContainer
                    center={[venueLat, venueLng]}
                    zoom={16}
                    style={{ height: '100%', width: '100%' }}
                    zoomControl={false}
                    scrollWheelZoom={true}
                    dragging={true}
                >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="" />

                    <Marker position={[venueLat, venueLng]} icon={venuePin} />

                    <Circle
                        center={[venueLat, venueLng]}
                        radius={radiusMeters}
                        pathOptions={{ color: '#008751', fillColor: '#008751', fillOpacity: 0.15 }}
                    />

                    {activeLocation?.lat && activeLocation?.lng && (
                        <>
                            <Marker position={[activeLocation.lat, activeLocation.lng]} icon={userPin} />
                            <RecenterAutomatically
                                venueLat={venueLat}
                                venueLng={venueLng}
                                userLocation={activeLocation}
                            />
                        </>
                    )}
                </MapContainer>

                {/* TRANSPARENT GLASS SUSPENSION OVERLAY */}
                {!loadingSuspension && isSuspended && (
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 2000,
                        background: 'rgba(255, 255, 255, 0.40)',
                        backdropFilter: 'blur(3px)',
                        WebkitBackdropFilter: 'blur(3px)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '20px',
                        textAlign: 'center'
                    }}>
                        <div style={{
                            background: 'rgba(255, 229, 229, 0.95)',
                            padding: '10px',
                            borderRadius: '50%',
                            marginBottom: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 8px rgba(229, 62, 62, 0.2)'
                        }}>
                            <Lock size={20} color="#e53e3e" />
                        </div>

                        <div style={{
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            color: '#e53e3e',
                            marginBottom: '6px',
                            textShadow: '0 1px 2px rgba(255, 255, 255, 0.8)'
                        }}>
                            Account Suspended
                        </div>

                        <div style={{
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            color: '#1a202c',
                            lineHeight: 1.4,
                            maxWidth: '85%',
                            background: 'rgba(255, 255, 255, 0.85)',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                        }}>
                            {suspensionReason}
                        </div>
                    </div>
                )}

                {/* BOTTOM ACTION BAR */}
                {!isSuspended && (
                    <div style={{
                        position: 'absolute',
                        bottom: '10px',
                        left: '10px',
                        right: '10px',
                        zIndex: 1000,
                        background: 'rgba(255, 255, 255, 0.75)',
                        backdropFilter: 'blur(4px)',
                        padding: '10px 12px',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px'
                    }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                                {formattedDistance && (
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isWithinGeofence ? '#008751' : '#e53e3e' }}>
                                        📍 {formattedDistance}
                                    </span>
                                )}

                                <span style={{
                                    fontSize: '0.62rem',
                                    fontWeight: 700,
                                    background: isLate ? '#fff8e6' : '#e6f4ee',
                                    color: isLate ? '#d4900a' : '#008751',
                                    padding: '2px 6px',
                                    borderRadius: '6px'
                                }}>
                                    {totalCost} Token{totalCost !== 1 ? 's' : ''}
                                </span>
                            </div>

                            <div style={{ fontSize: '0.65rem', color: '#8fa396' }}>
                                Closes at {formatTime(signInClose)}
                            </div>
                        </div>

                        <button
                            onClick={handleSignIn}
                            disabled={member.token_balance < totalCost || signingIn || !(activeLocation && isWithinGeofence)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '10px 16px',
                                borderRadius: '8px',
                                background: member.token_balance < totalCost || !(activeLocation && isWithinGeofence)
                                    ? '#c2e0cf' : '#008751',
                                color: '#ffffff',
                                border: 'none',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                cursor: member.token_balance < totalCost || signingIn || !activeLocation ? 'not-allowed' : 'pointer',
                                boxShadow: '0 2px 8px rgba(0,135,81,0.25)'
                            }}
                        >
                            <MapPin size={16} color="white" />
                            {signingIn ? 'Signing in...'
                                : member.token_balance < totalCost ? 'No Tokens'
                                : !activeLocation ? 'Locating...'
                                : 'Sign In'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default VenueMap