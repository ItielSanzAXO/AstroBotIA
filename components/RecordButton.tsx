import { Audio } from 'expo-av'
import React, { useRef, useState } from 'react'
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

type Props = {
  onRecordingStart?: () => void
  onRecordingStop?: () => void
  onRecordingComplete: (uri: string) => void
  disabled?: boolean
}

export default function RecordButton({ onRecordingStart, onRecordingStop, onRecordingComplete, disabled }: Props) {
  const recordingRef = useRef<Audio.Recording | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const startingRef = useRef(false)

  async function startRecording() {
    if (disabled) return
    if (startingRef.current) return
    if (isRecording) return
    startingRef.current = true
    try {
      const permission = await Audio.requestPermissionsAsync()
      if (permission.status !== 'granted') {
        Alert.alert('Permiso requerido', 'Necesitamos permiso al micrófono para grabar.')
        startingRef.current = false
        return
      }

      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true })

      // Si ya existe un Recording preparado por alguna razón, limpiarlo primero.
      if (recordingRef.current) {
        try {
          await recordingRef.current.stopAndUnloadAsync()
        } catch (e) {
          // ignore
        }
        recordingRef.current = null
      }

      const recording = new Audio.Recording()
      // Algunas versiones de `expo-av` no exportan el preset en las definiciones TS.
      // Hacemos un cast seguro a `any` para mantener compatibilidad en tiempo de ejecución.
      const preset = (Audio as any).RECORDING_OPTIONS_PRESET_HIGH_QUALITY || undefined
      if (preset) {
        await recording.prepareToRecordAsync(preset)
      } else {
        await recording.prepareToRecordAsync()
      }
      await recording.startAsync()
      recordingRef.current = recording
      setIsRecording(true)
      onRecordingStart && onRecordingStart()
      startingRef.current = false
    } catch (err) {
      console.error('startRecording error', err)
      Alert.alert('Error', 'No se pudo iniciar la grabación.')
      startingRef.current = false
    }
  }

  async function stopRecording() {
    if (!recordingRef.current) return
    try {
      onRecordingStop && onRecordingStop()
      await recordingRef.current.stopAndUnloadAsync()
      const uri = recordingRef.current.getURI()
      recordingRef.current = null
      setIsRecording(false)
      if (uri) onRecordingComplete(uri)
    } catch (err) {
      console.error('stopRecording error', err)
      Alert.alert('Error', 'No se pudo detener la grabación.')
      setIsRecording(false)
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          isRecording ? styles.recording : undefined,
          disabled ? styles.disabled : undefined,
        ]}
        activeOpacity={0.9}
        onPressIn={startRecording}
        onPressOut={stopRecording}
        disabled={disabled}
        accessibilityLabel="Botón de grabación"
      >
        <View style={styles.iconWrap}>
          <Image
            source={require('../assets/images/mic.png')}
            style={[styles.mic, { tintColor: isRecording ? '#2ecc71' : '#6a2fb3' }]}
          />
        </View>
      </TouchableOpacity>
      <Text style={styles.hint}>Mantén presionado para hablar</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  button: {
    width: 110,
    height: 110,
    borderRadius: 110 / 2,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
    borderWidth: 6,
    borderColor: '#6a2fb3',
  },
  recording: { borderColor: '#9b4cff' },
  disabled: { opacity: 0.5 },
  iconWrap: { alignItems: 'center', justifyContent: 'center' },
  mic: { width: 44, height: 44, tintColor: undefined },
  hint: { color: '#fff', marginTop: 8 },
})
