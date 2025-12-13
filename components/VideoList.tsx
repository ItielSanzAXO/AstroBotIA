import { Video } from 'expo-av'
import React, { useRef, useState } from 'react'
import { Dimensions, FlatList, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

type Props = { videos: string[] }

export default function VideoList({ videos }: Props) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState<string | null>(null)
  const videoRef = useRef<Video | null>(null)

  if (!videos || videos.length === 0) return null

  function openVideo(uri: string) {
    setCurrent(uri)
    setOpen(true)
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Videos relacionados</Text>
      <FlatList
        horizontal
        data={videos}
        keyExtractor={(i) => i}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => openVideo(item)} style={styles.thumbWrap}>
            {/* Usamos una mini-cara de video: tratar de mostrar poster como imagen si disponible */}
            <Image source={{ uri: item }} style={styles.thumb} />
            <View style={styles.playOverlay}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.modalContainer}>
          <TouchableOpacity onPress={() => setOpen(false)} style={styles.closeBtn}>
            <Text style={styles.closeText}>Cerrar</Text>
          </TouchableOpacity>
          {current ? (
            <Video
              ref={videoRef}
              source={{ uri: current }}
              style={styles.video}
              useNativeControls
              resizeMode={'contain' as any}
              shouldPlay={false}
            />
          ) : null}
        </View>
      </Modal>
    </View>
  )
}

const { width, height } = Dimensions.get('window')

const styles = StyleSheet.create({
  container: { marginTop: 12 },
  label: { color: '#cfe8ff', marginBottom: 8 },
  thumbWrap: { width: 160, height: 90, marginRight: 12, borderRadius: 8, overflow: 'hidden', backgroundColor: '#001428' },
  thumb: { width: '100%', height: '100%' },
  playOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  playIcon: { fontSize: 28, color: '#fff', opacity: 0.9 },
  modalContainer: { flex: 1, backgroundColor: '#000', paddingTop: 40 },
  closeBtn: { padding: 12, backgroundColor: '#111', alignSelf: 'flex-end', marginRight: 12, borderRadius: 8 },
  closeText: { color: '#fff' },
  video: { width: width, height: Math.min(400, height * 0.6) },
})
