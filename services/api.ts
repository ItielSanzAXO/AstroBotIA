// services/api.ts
// Encapsula las llamadas HTTP al backend FastAPI.
// Nota: reemplaza `API_URL` con la URL real del backend.

const API_URL = 'http://192.168.1.242:3000/api/chat'

export async function sendAudio(fileUri: string) {
  // Enviar como multipart/form-data -> campo 'file'
  const form = new FormData()
  const filename = fileUri.split('/').pop() || 'recording.m4a'
  // RN/Expo requiere este objeto con uri, name, type
  // Type puede ser 'audio/m4a' o 'audio/mp4' según plataforma/backend
  form.append('file', { uri: fileUri, name: filename, type: 'audio/m4a' } as any)
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      body: form,
      headers: {
        Accept: 'application/json',
        // NOTA: no setear Content-Type; fetch lo hará con boundary
      },
    })

    if (!res.ok) {
      const text = await res.text()
      throw new Error(`API error: ${res.status} ${text}`)
    }

    const json = await res.json()
    return json
  } catch (err: any) {
    // Mejor mensaje para errores de red (p. ej. túnel caído / URL incorrecta)
    if (err.message && err.message.includes('Network request failed')) {
      throw new Error('Network request failed: verifica que `API_URL` sea accesible y que el túnel esté activo')
    }
    throw err
  }
}

export default { sendAudio }
