import { Asset } from 'expo-asset'
import { useRouter } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import React, { useEffect, useRef, useState } from 'react'
import { Animated, Image, ImageBackground, StyleSheet, View } from 'react-native'

// Pantalla de splash animada: carga los assets, muestra avatar centrado
// y anima su elevación hacia arriba antes de navegar a la pantalla principal.

export default function AnimatedSplash() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const translateY = useRef(new Animated.Value(0)).current
  const scale = useRef(new Animated.Value(1)).current
  const opacity = useRef(new Animated.Value(1)).current

  useEffect(() => {
    let mounted = true

    async function prepare() {
      try {
        // Evitar que el splash nativo se oculte hasta estar listos
        await SplashScreen.preventAutoHideAsync()
        // Cargar imagenes necesarias
        await Asset.loadAsync([
          require('../assets/images/wallpaper.png'),
          require('../assets/images/AstroBot.png'),
        ])
        if (!mounted) return
        setReady(true)
        // Dar un pequeño delay para que el usuario vea el splash nativo
        setTimeout(runIntro, 500)
      } catch (e) {
        console.warn(e)
      }
    }

    prepare()

    return () => {
      mounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function runIntro() {
    // Animación: pequeño pulso, luego elevar y reducir opacidad
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.05, duration: 300, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(translateY, { toValue: -400, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 700, useNativeDriver: true }),
      ]),
    ]).start(async () => {
      try {
        await SplashScreen.hideAsync()
      } catch (e) {
        // ignore
      }
      // Reemplazar la ruta por la principal (ruta raíz '/').
      // Usar '/' evita errores de tipos en expo-router.
      router.replace('/')
    })
  }

  if (!ready) {
    // mientras se cargan los assets, renderizamos null para mantener el splash nativo
    return null
  }

  return (
    <ImageBackground source={require('../assets/images/wallpaper.png')} style={styles.container}>
      <View style={styles.center} pointerEvents="none">
        <Animated.View style={[styles.avatarWrap, { transform: [{ translateY }, { scale }], opacity }]}>
          <Image source={require('../assets/images/AstroBot.png')} style={styles.avatar} />
        </Animated.View>
      </View>
    </ImageBackground>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#001a2d' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  avatarWrap: { alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 260, height: 260, borderRadius: 130 },
})
