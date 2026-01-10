
import React, { useMemo, useRef } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import GlassCard from './GlassCard';

export default function SearchBar({ value, onChangeValue, loading, results, onSelectResult }) {
  const inputRef = useRef(null);
  const hasResults = (results || []).length > 0;
  const showDropdown = useMemo(() => Boolean(value?.trim()) && (loading || hasResults), [hasResults, loading, value]);

  return (
    <View style={styles.wrapper}>
      <GlassCard style={styles.inputCard} intensity={30}>
        <View style={styles.inputRow}>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeValue}
          placeholder="Rechercher une ville…"
          autoCapitalize="words"
          style={styles.input}
          placeholderTextColor="rgba(255,255,255,0.65)"
        />
        {loading ? <ActivityIndicator style={styles.spinner} /> : null}
        </View>
      </GlassCard>
      {showDropdown ? (
        <GlassCard style={styles.dropdown} intensity={35}>
          {hasResults ? (
            <FlatList
              keyboardShouldPersistTaps="handled"
              data={results}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const subtitle = [item.admin1, item.country].filter(Boolean).join(', ');
                return (
                  <TouchableOpacity onPress={() => onSelectResult(item)} style={styles.item}>
                    <Text style={styles.itemTitle}>{item.name}</Text>
                    {subtitle ? <Text style={styles.itemSubtitle}>{subtitle}</Text> : null}
                  </TouchableOpacity>
                );
              }}
            />
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Aucun résultat</Text>
            </View>
          )}
        </GlassCard>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 14,
  },
  inputCard: {
    marginTop: 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 2,
    color: 'rgba(255,255,255,0.92)',
  },
  spinner: {
    marginLeft: 10,
  },
  dropdown: {
    marginTop: 8,
    maxHeight: 260,
    padding: 0,
  },
  item: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.10)',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.95)',
  },
  itemSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: 'rgba(255,255,255,0.72)',
  },
  empty: {
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  emptyText: {
    color: 'rgba(255,255,255,0.72)',
  },
});
