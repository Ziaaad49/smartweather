import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import GlassCard from './GlassCard';
import { formatTemperature, formatSpeed, formatPrecipitation, formatWindDirection, getUVIndexLabel } from '../utils/helpers';

export default function WeatherDetailsCard({ weather }) {
  if (!weather) return null;

  const uvIndex = weather.uvIndex ?? null;
  const uvLabel = getUVIndexLabel(uvIndex);
  const uvPercent = uvIndex !== null ? Math.min((uvIndex / 11) * 100, 100) : 0;

  // Couleurs pour l'indice UV (gradient)
  const getUVColor = (percent) => {
    if (percent < 27) return '#4ade80'; // Vert (faible)
    if (percent < 45) return '#fbbf24'; // Jaune (modéré)
    if (percent < 64) return '#fb923c'; // Orange (élevé)
    if (percent < 82) return '#f87171'; // Rouge (très élevé)
    return '#dc2626'; // Rouge foncé (extrême)
  };

  return (
    <View style={styles.container}>
      {/* Barre de précipitations */}
      <GlassCard style={styles.precipitationBar}>
        <Text style={styles.precipitationLabel}>PRÉCIPITATIONS</Text>
      </GlassCard>

      {/* Grille de cartes détaillées */}
      <View style={styles.grid}>
        {/* Ressenti */}
        <GlassCard style={styles.detailCard}>
          <Text style={styles.detailTitle}>RESSENTI</Text>
          <Text style={styles.detailValue}>{formatTemperature(weather.feelsLike)}</Text>
          <Text style={styles.detailDescription}>Ressenti moins élevé à cause du vent.</Text>
        </GlassCard>

        {/* Indice UV */}
        <GlassCard style={styles.detailCard}>
          <Text style={styles.detailTitle}>INDICE UV</Text>
          <Text style={styles.detailValue}>{uvIndex !== null ? Math.round(uvIndex) : '—'}</Text>
          <Text style={styles.detailDescription}>{uvLabel}</Text>
          <View style={styles.uvBarContainer}>
            <View style={styles.uvBarBackground}>
              <View
                style={[
                  styles.uvBarFill,
                  {
                    width: `${uvPercent}%`,
                    backgroundColor: getUVColor(uvPercent),
                  },
                ]}
              />
              {uvIndex !== null && (
                <View
                  style={[
                    styles.uvBarDot,
                    { left: `${uvPercent}%` },
                  ]}
                />
              )}
            </View>
          </View>
          <Text style={styles.detailDescription}>Niveaux {uvLabel.toLowerCase()} toute la journée.</Text>
        </GlassCard>

        {/* Vent */}
        <GlassCard style={[styles.detailCard, styles.windCard]}>
          <Text style={styles.detailTitle}>VENT</Text>
          <View style={styles.windInfo}>
            <View style={styles.windText}>
              <Text style={styles.windLabel}>Vent</Text>
              <Text style={styles.windValue}>{formatSpeed(weather.windSpeed)}</Text>
            </View>
            <View style={styles.windText}>
              <Text style={styles.windLabel}>Rafales</Text>
              <Text style={styles.windValue}>{formatSpeed(weather.windGusts)}</Text>
            </View>
            <View style={styles.windText}>
              <Text style={styles.windLabel}>Direction</Text>
              <Text style={styles.windValue}>{formatWindDirection(weather.windDirection)}</Text>
            </View>
          </View>
          {/* Compass simplifié */}
          <View style={styles.compass}>
            <View style={styles.compassCircle}>
              <Text style={styles.compassLabelN}>N</Text>
              <Text style={styles.compassLabelE}>E</Text>
              <Text style={styles.compassLabelS}>S</Text>
              <Text style={styles.compassLabelW}>W</Text>
              {weather.windSpeed !== null && (
                <Text style={styles.compassSpeed}>{Math.round(weather.windSpeed)}</Text>
              )}
              {weather.windDirection !== null && (
                <View
                  style={[
                    styles.compassArrow,
                    {
                      transform: [{ rotate: `${weather.windDirection}deg` }],
                    },
                  ]}
                />
              )}
            </View>
          </View>
        </GlassCard>

        {/* Coucher de soleil */}
        <GlassCard style={styles.detailCard}>
          <Text style={styles.detailTitle}>COUCHER</Text>
          <Text style={styles.detailValue}>{weather.sunset || '—'}</Text>
          <View style={styles.sunsetGraph}>
            <View style={styles.sunsetLine} />
            <View style={styles.sunsetDot} />
          </View>
        </GlassCard>

        {/* Précipitations */}
        <GlassCard style={styles.detailCard}>
          <Text style={styles.detailTitle}>PRÉCIPITATIONS</Text>
          <Text style={styles.detailValue}>{formatPrecipitation(weather.precipitationSum)}</Text>
          <Text style={styles.detailDescription}>Aujourd'hui</Text>
          <Text style={styles.detailDescription}>Prochaines</Text>
        </GlassCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginBottom: 12,
  },
  precipitationBar: {
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  precipitationLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  detailCard: {
    width: '48%',
    marginHorizontal: '1%',
    marginBottom: 12,
    padding: 14,
  },
  windCard: {
    width: '98%',
  },
  detailTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 20,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.96)',
    marginBottom: 6,
  },
  detailDescription: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 4,
    lineHeight: 14,
  },
  uvBarContainer: {
    marginTop: 8,
    marginBottom: 4,
  },
  uvBarBackground: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    position: 'relative',
    overflow: 'visible',
  },
  uvBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  uvBarDot: {
    position: 'absolute',
    top: -3,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#fff',
    marginLeft: -6,
  },
  windInfo: {
    marginBottom: 12,
  },
  windText: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  windLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  windValue: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  compass: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  compassCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  compassLabelN: {
    position: 'absolute',
    top: 2,
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  compassLabelE: {
    position: 'absolute',
    right: 2,
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  compassLabelS: {
    position: 'absolute',
    bottom: 2,
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  compassLabelW: {
    position: 'absolute',
    left: 2,
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  compassArrow: {
    position: 'absolute',
    width: 3,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.9)',
    top: '50%',
    left: '50%',
    marginLeft: -1.5,
    marginTop: -14,
    borderRadius: 1.5,
    transformOrigin: 'center bottom',
  },
  compassSpeed: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  sunsetGraph: {
    marginTop: 8,
    height: 40,
    position: 'relative',
  },
  sunsetLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 1,
  },
  sunsetDot: {
    position: 'absolute',
    bottom: -4,
    right: '30%',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
  },
});
