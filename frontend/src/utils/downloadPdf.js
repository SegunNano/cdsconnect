import api from '../services/api'

export async function downloadPdf(endpoint, filename) {
    try {
        const response = await api.get(endpoint, {
            responseType: 'blob'
        })

        const blobUrl = window.URL.createObjectURL(
            new Blob([response.data], {
                type: 'application/pdf'
            })
        )

        const link = document.createElement('a')
        link.href = blobUrl
        link.download = filename
        document.body.appendChild(link)
        link.click()
        link.remove()

        setTimeout(() => {
            window.URL.revokeObjectURL(blobUrl)
        }, 1000)
    } catch (error) {
        console.error('PDF download failed:', error)
        alert('Unable to download PDF. Please try again.')
    }
}