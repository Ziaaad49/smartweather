import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenBackground from '../components/ScreenBackground';
import SearchBar from '../components/SearchBar';
import WeatherCard from '../components/WeatherCard';
import { fetchCurrentWeather, searchCities } from '../services/weatherService';
import { fetchSearchedCities, saveSearchedCity } from '../services/authService';
import { useAuth } from '../store/AuthContext';
import { DEFAULT_CITIES } from '../utils/constants';

export default function HomeScreen({ navigation }) {
  const { initializing, user, favorites, logout, toggleFavoriteCity } = useAuth();
  const [weatherByCityId, setWeatherByCityId] = useState({});
  const [loadingByCityId, setLoadingByCityId] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [customCities, setCustomCities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);

  const defaultCities = useMemo(() => DEFAULT_CITIES, []);

  // Fetch search history on login
  useEffect(() => {
    if (user) {
      fetchSearchedCities().then((history) => {
        if (Array.isArray(history)) setSearchHistory(history);
      });
    } else {
      setSearchHistory([]);
    }
  }, [user]);

  const allCities = useMemo(() => {
    const byId = new Map();
    for (const c of defaultCities) byId.set(c.id, c);
    for (const c of favorites) byId.set(c.id, c);
    for (const c of searchHistory) byId.set(c.id, c);
    for (const c of customCities) byId.set(c.id, c);
    return Array.from(byId.values());
  }, [customCities, defaultCities, favorites, searchHistory]);

  const isFavorite = useCallback((cityId) => favorites.some((c) => c.id === cityId), [favorites]);

  const loadWeatherForCities = useCallback(async (cities) => {
    const nextLoading = {};
    for (const c of cities) nextLoading[c.id] = true;
    setLoadingByCityId((prev) => ({ ...prev, ...nextLoading }));

    try {
      const results = await Promise.all(
        cities.map(async (city) => {
          const weather = await fetchCurrentWeather(city);
          return { cityId: city.id, weather };
        })
      );

      setWeatherByCityId((prev) => {
        const next = { ...prev };
        for (const r of results) next[r.cityId] = r.weather;
        return next;
      });
    } catch {
      // Silent error for weather fetch
    } finally {
      setLoadingByCityId((prev) => {
        const next = { ...prev };
        for (const c of cities) next[c.id] = false;
        return next;
      });
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadWeatherForCities(allCities);
    } finally {
      setRefreshing(false);
    }
  }, [allCities, loadWeatherForCities]);

  useEffect(() => {
    if (initializing) return;
    loadWeatherForCities(allCities);
  }, [allCities, initializing, loadWeatherForCities]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchLoading(false);
      setSearchResults([]);
      return;
    }

    let cancelled = false;
    setSearchLoading(true);

    const t = setTimeout(async () => {
      try {
        const results = await searchCities(q);
        if (!cancelled) setSearchResults(results);
      } catch {
        if (!cancelled) setSearchResults([]);
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [searchQuery]);

  const handleSelectCity = useCallback(
    async (city) => {
      setSearchQuery('');
      setSearchResults([]);

      // Save to backend if logged in
      if (user) {
        saveSearchedCity(city).then(() => {
            // Refresh history after save
            return fetchSearchedCities();
        }).then((history) => {
             if (Array.isArray(history)) setSearchHistory(history);
        });
      }

      setCustomCities((prev) => {
        if (prev.some((c) => c.id === city.id)) return prev;
        return [city, ...prev].slice(0, 10);
      });

      await loadWeatherForCities([city]);
    },
    [loadWeatherForCities, user]
  );

  const handleToggleFavorite = useCallback(
    async (city) => {
      if (!user) {
        navigation.navigate('Login');
        return;
      }
      const result = await toggleFavoriteCity(city);
      if (!result?.ok && result?.reason === 'requires_login') {
        navigation.navigate('Login');
      }
    },
    [navigation, toggleFavoriteCity, user]
  );

  const handleLogout = useCallback(async () => {
    await logout();
  }, [logout]);

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <View style={styles.headerTitle}>
              <Text style={styles.title}>Smart Weather</Text>
              <Text style={styles.subtitle}>Votre météo intelligente</Text>
            </View>
            {user ? (
              <TouchableOpacity onPress={handleLogout} style={styles.headerButton}>
                <Text style={styles.headerButtonText}>Se déconnecter</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.headerButton}>
                <Text style={styles.headerButtonText}>Log in</Text>
              </TouchableOpacity>
            )}
          </View>
          {user ? <Text style={styles.userText}>{user.username || user.email}</Text> : null}
          <SearchBar
            value={searchQuery}
            onChangeValue={setSearchQuery}
            loading={searchLoading}
            results={searchResults}
            onSelectResult={handleSelectCity}
          />
        </View>

        {initializing ? (
          <View style={styles.center}>
            <ActivityIndicator color="rgba(255,255,255,0.9)" />
          </View>
        ) : (
          <FlatList
            contentContainerStyle={styles.listContent}
            data={defaultCities}
            keyExtractor={(item) => item.id}
            refreshing={refreshing}
            onRefresh={refreshAll}
            ListHeaderComponent={
              <>
                {user ? (
                  <>
                    <Text style={styles.sectionTitle}>Favoris</Text>
                    {favorites.length === 0 ? (
                      <Text style={styles.sectionHint}>Ajoutez une ville en favori avec l’étoile ★</Text>
                    ) : (
                      favorites.map((city) => (
                        <WeatherCard
                          key={city.id}
                          city={city}
                          weather={weatherByCityId[city.id]}
                          loading={!!loadingByCityId[city.id]}
                          isFavorite
                          onToggleFavorite={() => handleToggleFavorite(city)}
                          showDetails={true}
                        />
                      ))
                    )}
                    
                    {/* Display Search History from Backend */}
                    <Text style={styles.sectionTitle}>Dernières recherches</Text>
                    {searchHistory.length === 0 ? (
                        <Text style={styles.sectionHint}>Vos recherches apparaîtront ici</Text>
                    ) : (
                        searchHistory.map((city) => (
                        <WeatherCard
                            key={city.id}
                            city={city}
                            weather={weatherByCityId[city.id]}
                            loading={!!loadingByCityId[city.id]}
                            isFavorite={isFavorite(city.id)}
                            onToggleFavorite={() => handleToggleFavorite(city)}
                        />
                        ))
                    )}
                  </>
                ) : (
                  <>
                    <Text style={styles.sectionTitle}>Favoris</Text>
                    <Text style={styles.sectionHint}>Connectez-vous pour enregistrer vos villes</Text>
                  </>
                )}
                
                {/* Only show session custom cities if not logged in or as supplement */}
                {!user && customCities.length > 0 && (
                    <>
                    <Text style={styles.sectionTitle}>Villes recherchées (Session)</Text>
                    {customCities.map((city) => (
                        <WeatherCard
                        key={city.id}
                        city={city}
                        weather={weatherByCityId[city.id]}
                        loading={!!loadingByCityId[city.id]}
                        isFavorite={isFavorite(city.id)}
                        onToggleFavorite={() => handleToggleFavorite(city)}
                        />
                    ))}
                    </>
                )}
                
                <Text style={styles.sectionTitle}>Villes par défaut</Text>
              </>
            }
            renderItem={({ item }) => (
              <WeatherCard
                city={item}
                weather={weatherByCityId[item.id]}
                loading={!!loadingByCityId[item.id]}
                isFavorite={isFavorite(item.id)}
                onToggleFavorite={() => handleToggleFavorite(item)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    flex: 1,
  },
  headerButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginLeft: 10,
  },
  headerButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  userText: {
    color: 'rgba(255,255,255,0.9)',
    marginTop: 10,
    fontSize: 15,
    fontStyle: 'italic',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 24,
    marginBottom: 12,
  },
  sectionHint: {
    color: 'rgba(255,255,255,0.6)',
    fontStyle: 'italic',
    marginBottom: 10,
  },
});
