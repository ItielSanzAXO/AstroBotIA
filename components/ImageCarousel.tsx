import React from 'react'
import { View, ScrollView, Image, StyleSheet, Dimensions, Text } from 'react-native'

const { width } = Dimensions.get('window')

type Props = { images: string[] }

export default function ImageCarousel({ images }: Props) {
  if (!images || images.length === 0) return null

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {images.map((src, idx) => (
          <View key={idx} style={styles.item}>
            <Image source={{ uri: src }} style={styles.image} resizeMode="cover" />
          </View>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { marginVertical: 12 },
  row: { paddingHorizontal: 8 },
  item: { width: Math.min(320, width - 80), height: 180, marginRight: 12, borderRadius: 12, overflow: 'hidden', backgroundColor: '#001428' },
  image: { width: '100%', height: '100%' },
})
