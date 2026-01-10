
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import GlassCard from '../components/GlassCard';
import ScreenBackground from '../components/ScreenBackground';
import { useAuth } from '../store/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleRegister = async () => {
    if (!username || !password || !confirmPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);
    try {
      await register({ username, email, password });
      // Stop loading immediately after registration succeeds
      setLoading(false);
      setSuccessMessage('Inscription réussie');
      // Navigate immediately - don't wait
      // The auth state will update in the background
        navigation.navigate('Home');
    } catch (e) {
      setLoading(false);
      Alert.alert('Erreur', e?.message || "Impossible de s'inscrire");
    }
  };

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.form}>
          <GlassCard style={styles.card} intensity={35}>
            {successMessage ? <Text style={styles.successBanner}>{successMessage}</Text> : null}
            <Text style={styles.title}>Smart Weather</Text>
            <Text style={styles.subtitle}>Créer un compte</Text>

            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />

            <TextInput
              style={styles.input}
              placeholder="Email (optional)"
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <TextInput
              style={styles.input}
              placeholder="Mot de passe (min. 6)"
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TextInput
              style={styles.input}
              placeholder="Confirmer le mot de passe"
              placeholderTextColor="rgba(255,255,255,0.65)"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />

            <TouchableOpacity style={styles.primaryButton} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>S'inscrire</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkButton}>
              <Text style={styles.linkText}>Déjà un compte ? Se connecter</Text>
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
  primaryButton: {
    backgroundColor: 'rgba(59,130,246,0.95)',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  primaryText: {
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
