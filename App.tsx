import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    Image,
    ImageBackground,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

// Asegúrate de que esta ruta sea correcta
import RecordButton from './components/RecordButton';
import { sendAudio } from './services/api';

const { width } = Dimensions.get('window');

// --- 1. FUNCIÓN PARA QUITAR EMOJIS (Agregada Aquí) ---
const removeEmojis = (str: string) => {
  if (!str) return "";
  return str
    .replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '')
    .replace(/\s+/g, ' ') // Quita espacios dobles extra
    .trim();
};

export default function App() {
  // --- ESTADOS ---
  const [responseText, setResponseText] = useState(
    '¡Hola! Soy AstroBot 🚀 ¿Qué quieres aprender del espacio?'
  );
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [fontSize, setFontSize] = useState(24);

  // --- ANIMACIONES ---
  const speakingAnim = useRef(new Animated.Value(0)).current;

  // --- EFECTOS ---

  // 1. Permisos
  useEffect(() => {
    async function getPermissions() {
      try {
        const { status } = await Audio.requestPermissionsAsync();
        if (status !== 'granted') alert('Permiso de micrófono requerido');
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
      } catch (e) {
        console.error('Error permisos:', e);
      }
    }
    getPermissions();
  }, []);

  // 2. Tamaño de fuente (Protegido contra crash)
  useEffect(() => {
    if (!responseText) return; // Protección
    if (responseText.length < 50) setFontSize(28);
    else if (responseText.length < 100) setFontSize(24);
    else setFontSize(20);
  }, [responseText]);

  // 3. Animación Avatar
  useEffect(() => {
    if (speaking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(speakingAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.timing(speakingAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      speakingAnim.setValue(0);
    }
  }, [speaking]);

  // --- FUNCIONES ---

  const handleRecordingComplete = async (uri: string) => {
    setLoading(true);
    // Limpiamos estados antes de la nueva petición
    setResponseText("Procesando..."); 
    setImageUrl(null); 
    
    try {
      // 1. Enviar al servidor
      const response = await sendAudio(uri);
      
      console.log("📦 Datos recibidos del servidor:", Object.keys(response)); // Debug

      // 2. CORRECCIÓN CLAVE: Usamos 'speech' en vez de 'text'
      // El backend manda { speech: "...", imageUrl: "..." }
      const serverText = response.speech || response.text || "No entendí, intenta de nuevo.";
      setResponseText(serverText);

      // 3. Manejar Imagen
      if (response.imageUrl) {
        console.log("📸 Imagen recibida (longitud):", response.imageUrl.length);
        setImageUrl(response.imageUrl);
      }

      // 4. Hablar (Solo si hay texto válido)
      if (serverText) {
        setSpeaking(true);
        Speech.speak(serverText, {
          language: 'es-MX', // O 'es-ES'
          pitch: 1.0,
          rate: 0.9,
          onDone: () => setSpeaking(false),
          onError: (e) => {
            console.log('Error TTS:', e);
            setSpeaking(false);
          },
        });
      }

    } catch (error) {
      console.error('🔥 Error en App:', error);
      setResponseText('Error de conexión 🔌');
      setSpeaking(false);
    } finally {
      setLoading(false);
      // Borrar audio temporal sin usar FileSystem.deleteAsync si da problemas
      // O simplemente ignorar el error
    }
  };

  return (
    <ImageBackground 
      source={require('./assets/images/wallpaper.png')} 
      style={styles.container} 
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>

        {/* 1. AVATAR (Limpio) */}
        <View style={styles.avatarContainer}>
          <Animated.Image
            source={require('./assets/images/AstroBot.png')}
            style={[
              styles.avatar,
              { transform: [{ scale: speakingAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }] },
            ]}
          />
        </View>

        {/* 2. TEXTO (Arriba) */}
        <View style={styles.bubbleContainer}>
          <ScrollView 
            contentContainerStyle={styles.bubbleContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.text, { fontSize }]}>
              {loading ? 'Consultando a la NASA...' : responseText}
            </Text>
          </ScrollView>
        </View>

        {/* 3. IMAGEN (Abajo - Con Borde Brillante) */}
        <View style={styles.imagePlaceholderContainer}>
          {loading ? (
            <ActivityIndicator size="large" color="#00ffcc" />
          ) : imageUrl ? (
            <Image
              key={imageUrl} // Truco para forzar recarga
              source={{ uri: imageUrl }}
              style={styles.spaceImage}
              resizeMode="contain"
            />
          ) : null} 
          {/* Si no hay imagen ni loading, no muestra nada (limpio) */}
        </View>
        
        {/* Espacio flexible */}
        <View style={{ flex: 1 }} />

        {/* 4. BOTÓN */}
        <View style={styles.footerContainer}>
          <View style={styles.connectorLine} />
          <RecordButton onRecordingComplete={handleRecordingComplete} disabled={speaking || loading} />
          <Text style={styles.footerText}>Presiona para hablar</Text>
        </View>

      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? 40 : 0,
  },
  
  // Avatar
  avatarContainer: {
    marginTop: 10,
    width: width * 0.5, 
    height: width * 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },

  // Texto
  bubbleContainer: {
    width: '90%',
    height: 140, 
    backgroundColor: 'rgba(23, 26, 60, 0.85)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    marginBottom: 15,
    padding: 15,
  },
  bubbleContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#ffffff',
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 255, 204, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },

  // Imagen
  imagePlaceholderContainer: {
    width: '90%',
    height: 220, 
    backgroundColor: 'rgba(0,0,0,0.3)', // Fondo sutil
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00ffcc', // Borde NEÓN para que se vea
  },
  spaceImage: {
    width: '100%',
    height: '100%',
    backgroundColor: 'white', // Fondo blanco para imágenes transparentes
  },

  // Footer
  footerContainer: {
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  connectorLine: {
    height: 30,
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginBottom: 0,
  },
  footerText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 8,
  },
});