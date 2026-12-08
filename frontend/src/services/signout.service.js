import api from './api'

export const getTodaySignOutMeeting = async () => {
  const res = await api.get('/signout/today')
  return res.data?.data ?? null
}

export const getSignOutList = async (meetingId) => {
  const res = await api.get(`/signout/list/${meetingId}`)
  return res.data?.data?.attendance ?? []
}

export const confirmSignOut = async (payload) => {
  const res = await api.post('/signout/confirm', payload)
  return res.data
}

export const enableSelfSignOut = async (meetingId) => {
  const res = await api.post('/signout/enable-self', { meetingId })
  return res.data?.data ?? res.data
}