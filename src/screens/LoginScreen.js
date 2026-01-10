import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenBackground from '../components/ScreenBackground';
import GlassCard from '../components/GlassCard';
import { useAuth } from '../store/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleLogin = async () => {
    setLoading(true);
    try {
      await login({ identifier, password });
      setSuccessMessage('Connexion réussie');
      setTimeout(() => {
        navigation.navigate('Home');
      }, 600);
    } catch (e) {
      Alert.alert('Erreur', e?.message || 'Connexion impossible');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.form}>
          <GlassCard style={styles.card} intensity={35}>
            {successMessage ? <Text style={styles.successBanner}>{successMessage}</Text> : null}
            <View style={styles.logoWrap}>
              <Image source={require('../../assets/logo_meteo.png')} style={styles.logo} />
            </View>
            <Text style={styles.title}>Smart Weather</Text>
            <Text style={styles.subtitle}>Connectez-vous</Text>

            <TextInput
              style={styles.input}
              placeholder="Username or email"
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
            />

            <TextInput
              style={styles.input}
              placeholder="Mot de passe"
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginButtonText}>Se connecter</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.linkButton}>
              <Text style={styles.linkText}>Pas de compte ? S'inscrire</Text>
            </TouchableOpacity>
          </GlassCard>
        </View>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  form: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  card: {
    padding: 18,
  },
  successBanner: {
    backgroundColor: 'rgba(34,197,94,0.15)',
    color: 'rgba(34,197,94,0.95)',
    borderColor: 'rgba(34,197,94,0.35)',
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    textAlign: 'center',
    marginBottom: 10,
    fontSize: 16,
    fontWeight: '600',
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 10,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.98)',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.82)',
    textAlign: 'center',
    marginBottom: 30,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.10)',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    marginBottom: 12,
    fontSize: 16,
    color: 'rgba(255,255,255,0.92)',
  },
  loginButton: {
    backgroundColor: 'rgba(59,130,246,0.95)',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  linkButton: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  linkText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 16,
  },
});
