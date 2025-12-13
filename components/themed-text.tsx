import React from 'react'
import { StyleSheet, Text, TextProps } from 'react-native'

type ThemedTextProps = TextProps & { type?: 'title' | 'subtitle' | 'defaultSemiBold' | 'link' | 'default' }

export const ThemedText = ({ type = 'default', style, children, ...rest }: ThemedTextProps) => {
  const stylesMap: any = {
    title: styles.title,
    subtitle: styles.subtitle,
    defaultSemiBold: styles.defaultSemiBold,
    link: styles.link,
    default: styles.default,
  }
  return (
    <Text style={[stylesMap[type] || styles.default, style]} {...rest}>
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '700', color: '#000' },
  subtitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  defaultSemiBold: { fontSize: 16, fontWeight: '600', color: '#222' },
  link: { fontSize: 16, color: '#0a84ff' },
  default: { fontSize: 16, color: '#111' },
})

export default ThemedText
