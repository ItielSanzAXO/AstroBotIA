import React from 'react'
import { StyleSheet, View, ViewProps } from 'react-native'

export const ThemedView = ({ style, children, ...rest }: ViewProps) => {
  return (
    <View style={[styles.container, style]} {...rest}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
})

export default ThemedView
