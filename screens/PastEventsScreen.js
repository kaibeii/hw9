import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const COLORS = {
  bg: '#0D0D14',
  card: '#16161F',
  accent: '#7C6AFF',
  text: '#FFFFFF',
  muted: '#5A5A72',
  border: '#1E1E2E',
};

const CATEGORY_META = {
  concert:   { emoji: '🎵', color: '#FF6BCB' },
  trip:      { emoji: '✈️', color: '#6BCDFF' },
  school:    { emoji: '📚', color: '#FFD96B' },
  milestone: { emoji: '⭐', color: '#6BFF9E' },
  other:     { emoji: '📅', color: '#A0A0C0' },
};

function timeAgo(dateStr) {
  const diff = new Date() - new Date(dateStr);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months === 1) return '1 month ago';
  return `${months} months ago`;
}

export default function PastEventsScreen() {
  const [events, setEvents] = useState([]);

  const loadEvents = async () => {
    try {
      const raw = await AsyncStorage.getItem('events');
      const all = raw ? JSON.parse(raw) : [];
      const past = all.filter(e => new Date(e.date) <= new Date());
      past.sort((a, b) => new Date(b.date) - new Date(a.date));
      setEvents(past);
    } catch (e) {
      console.error(e);
    }
  };

  useFocusEffect(useCallback(() => { loadEvents(); }, []));

  const deleteEvent = async (id) => {
    try {
      const raw = await AsyncStorage.getItem('events');
      const all = raw ? JSON.parse(raw) : [];
      const updated = all.filter(e => e.id !== id);
      await AsyncStorage.setItem('events', JSON.stringify(updated));
      loadEvents();
    } catch (e) {
      console.error(e);
    }
  };

  const handleLongPress = (event) => {
    Alert.alert('Remove', `Remove "${event.name}" from history?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteEvent(event.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Past Events</Text>
        <Text style={styles.headerSub}>{events.length} memories</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {events.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptyText}>Events will appear here after they've passed</Text>
          </View>
        ) : (
          events.map(event => {
            const meta = CATEGORY_META[event.category] || CATEGORY_META.other;
            return (
              <TouchableOpacity
                key={event.id}
                onLongPress={() => handleLongPress(event)}
                activeOpacity={0.8}
                style={styles.card}
              >
                <View style={styles.cardLeft}>
                  <View style={[styles.dot, { backgroundColor: meta.color }]} />
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.eventName}>{event.name}</Text>
                  <Text style={styles.eventDate}>
                    {new Date(event.date).toLocaleDateString('en-US', {
                      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                    })}
                  </Text>
                  <View style={styles.row}>
                    <Text style={styles.catEmoji}>{meta.emoji}</Text>
                    <Text style={[styles.catText, { color: meta.color }]}>{event.category}</Text>
                    <Text style={styles.agoText}>{timeAgo(event.date)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  headerTitle: { fontSize: 32, fontWeight: '700', color: COLORS.text, letterSpacing: -0.5 },
  headerSub: { fontSize: 14, color: COLORS.muted, marginTop: 2 },
  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardLeft: { paddingTop: 6, marginRight: 14 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  cardBody: { flex: 1 },
  eventName: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 3 },
  eventDate: { fontSize: 13, color: COLORS.muted, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center' },
  catEmoji: { fontSize: 12, marginRight: 4 },
  catText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize', marginRight: 10 },
  agoText: { fontSize: 12, color: COLORS.muted },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: COLORS.muted, textAlign: 'center', lineHeight: 22 },
});
