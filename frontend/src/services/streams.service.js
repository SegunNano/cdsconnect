import api from './api.js'

export const getActiveStreams = async () => {
    const response = await api.get('/streams/active')
    return response.data
}

export const getStreamById = async (id) => {
    const response = await api.get(`/streams/${id}`)
    return response.data?.data ?? response.data
}