import { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  SafeAreaView, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const COLORS = {
  bg: '#0D0D14',
  card: '#16161F',
  accent: '#7C6AFF',
  accentSoft: '#2A2440',
  text: '#FFFFFF',
  muted: '#5A5A72',
  border: '#1E1E2E',
  urgent: '#FF6B6B',
  urgentSoft: '#2D1A1A',
};

const CATEGORY_META = {
  concert:   { emoji: '🎵', color: '#FF6BCB' },
  trip:      { emoji: '✈️', color: '#6BCDFF' },
  school:    { emoji: '📚', color: '#FFD96B' },
  milestone: { emoji: '⭐', color: '#6BFF9E' },
  other:     { emoji: '📅', color: '#A0A0C0' },
};

function getTimeLeft(dateStr) {
  const now = new Date();
  const target = new Date(dateStr);
  const diff = target - now;
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, mins, secs, totalMs: diff };
}

function CountdownCard({ event, onDelete }) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(event.date));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(event.date));
    }, 1000);
    return () => clearInterval(interval);
  }, [event.date]);

  const meta = CATEGORY_META[event.category] || CATEGORY_META.other;
  const isUrgent = timeLeft && timeLeft.totalMs < 24 * 60 * 60 * 1000;

  const handleLongPress = () => {
    Alert.alert('Delete Event', `Remove "${event.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(event.id) },
    ]);
  };

  return (
    <TouchableOpacity
      onLongPress={handleLongPress}
      activeOpacity={0.8}
      style={[styles.card, isUrgent && styles.cardUrgent]}
    >
      <View style={styles.cardTop}>
        <View style={[styles.badge, { backgroundColor: meta.color + '22' }]}>
          <Text style={styles.badgeEmoji}>{meta.emoji}</Text>
          <Text style={[styles.badgeText, { color: meta.color }]}>
            {event.category}
          </Text>
        </View>
        {isUrgent && (
          <View style={styles.urgentBadge}>
            <Text style={styles.urgentText}>soon</Text>
          </View>
        )}
      </View>

      <Text style={styles.eventName}>{event.name}</Text>
      <Text style={styles.eventDate}>
        {new Date(event.date).toLocaleDateString('en-US', {
          weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
        })}
      </Text>

      {timeLeft ? (
        <View style={styles.timerRow}>
          <TimeUnit value={timeLeft.days} label="days" urgent={isUrgent} />
          <Text style={[styles.timerSep, isUrgent && { color: COLORS.urgent }]}>:</Text>
          <TimeUnit value={timeLeft.hours} label="hrs" urgent={isUrgent} />
          <Text style={[styles.timerSep, isUrgent && { color: COLORS.urgent }]}>:</Text>
          <TimeUnit value={timeLeft.mins} label="min" urgent={isUrgent} />
          <Text style={[styles.timerSep, isUrgent && { color: COLORS.urgent }]}>:</Text>
          <TimeUnit value={timeLeft.secs} label="sec" urgent={isUrgent} />
        </View>
      ) : (
        <Text style={styles.happeningNow}>Happening now!</Text>
      )}
    </TouchableOpacity>
  );
}

function TimeUnit({ value, label, urgent }) {
  return (
    <View style={styles.timeUnit}>
      <Text style={[styles.timeValue, urgent && { color: COLORS.urgent }]}>
        {String(value).padStart(2, '0')}
      </Text>
      <Text style={styles.timeLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const [events, setEvents] = useState([]);

  const loadEvents = async () => {
    try {
      const raw = await AsyncStorage.getItem('events');
      const all = raw ? JSON.parse(raw) : [];
      const upcoming = all.filter(e => new Date(e.date) > new Date());
      upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));
      setEvents(upcoming);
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

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Countdowns</Text>
        <Text style={styles.headerSub}>{events.length} upcoming</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {events.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>⏳</Text>
            <Text style={styles.emptyTitle}>Nothing yet</Text>
            <Text style={styles.emptyText}>Tap the + button to add your first countdown</Text>
          </View>
        ) : (
          events.map(event => (
            <CountdownCard key={event.id} event={event} onDelete={deleteEvent} />
          ))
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
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardUrgent: {
    backgroundColor: COLORS.urgentSoft,
    borderColor: COLORS.urgent + '44',
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  badge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20,
  },
  badgeEmoji: { fontSize: 12, marginRight: 4 },
  badgeText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  urgentBadge: {
    backgroundColor: COLORS.urgent + '22',
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  urgentText: { color: COLORS.urgent, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  eventName: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  eventDate: { fontSize: 13, color: COLORS.muted, marginBottom: 16 },
  timerRow: { flexDirection: 'row', alignItems: 'flex-end' },
  timerSep: { color: COLORS.accent, fontSize: 22, fontWeight: '700', marginHorizontal: 4, marginBottom: 12 },
  timeUnit: { alignItems: 'center', minWidth: 44 },
  timeValue: { fontSize: 28, fontWeight: '800', color: COLORS.accent, letterSpacing: -1 },
  timeLabel: { fontSize: 10, color: COLORS.muted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  happeningNow: { fontSize: 18, fontWeight: '700', color: '#6BFF9E' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: COLORS.muted, textAlign: 'center', lineHeight: 22 },
});
