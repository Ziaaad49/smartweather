
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GlassCard from './GlassCard';
import WeatherDetailsCard from './WeatherDetailsCard';
import { formatTemperature, getWeatherInfoFromCode } from '../utils/helpers';

export default function WeatherCard({ city, weather, loading, isFavorite, onToggleFavorite, showDetails = false }) {
  const info = getWeatherInfoFromCode(weather?.weatherCode);

  return (
    <View>
      <GlassCard style={styles.card}>
        <View style={styles.row}>
          <View style={styles.left}>
            <Text style={styles.cityName}>
              {city.name}
              {city.country ? `, ${city.country}` : ''}
            </Text>
            <Text style={styles.details}>{info.label}</Text>
          </View>

          <View style={styles.right}>
            {loading ? (
              <ActivityIndicator color="rgba(255,255,255,0.9)" />
            ) : (
              <Text style={styles.temp}>
                {info.emoji} {formatTemperature(weather?.temperature)}
              </Text>
            )}
            <TouchableOpacity onPress={onToggleFavorite} style={styles.favoriteButton}>
              <Text style={styles.favoriteText}>{isFavorite ? '★' : '☆'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </GlassCard>
      
      {/* Afficher les détails météo si demandé et que les données sont disponibles */}
      {showDetails && weather && !loading && (
        <WeatherDetailsCard weather={weather} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flex: 1,
    paddingRight: 12,
  },
  cityName: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.96)',
  },
  details: {
    marginTop: 4,
    fontSize: 13,
    color: 'rgba(255,255,255,0.78)',
  },
  right: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  temp: {
    fontSize: 18,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.96)',
  },
  favoriteButton: {
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  favoriteText: {
    fontSize: 18,
    color: '#ffd166',
  },
});
