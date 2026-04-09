import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, Alert, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';

const COLORS = {
  bg: '#0D0D14',
  card: '#16161F',
  accent: '#7C6AFF',
  text: '#FFFFFF',
  muted: '#5A5A72',
  border: '#1E1E2E',
};

const CATEGORIES = [
  { key: 'concert',   emoji: '🎵', label: 'Concert',   color: '#FF6BCB' },
  { key: 'trip',      emoji: '✈️', label: 'Trip',      color: '#6BCDFF' },
  { key: 'school',    emoji: '📚', label: 'School',    color: '#FFD96B' },
  { key: 'milestone', emoji: '⭐', label: 'Milestone', color: '#6BFF9E' },
  { key: 'other',     emoji: '📅', label: 'Other',     color: '#A0A0C0' },
];

function formatDate(d) {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(d) {
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export default function AddEventScreen({ navigation }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(12, 0, 0, 0);

  const [selectedDate, setSelectedDate] = useState(tomorrow);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const onDateChange = (event, date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (date) {
      const updated = new Date(selectedDate);
      updated.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      setSelectedDate(updated);
      if (Platform.OS === 'android') setShowTimePicker(true);
    }
  };

  const onTimeChange = (event, time) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (time) {
      const updated = new Date(selectedDate);
      updated.setHours(time.getHours(), time.getMinutes(), 0, 0);
      setSelectedDate(updated);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) return Alert.alert('Missing info', 'Please enter an event name.');
    if (!category) return Alert.alert('Missing info', 'Please select a category.');
    if (selectedDate <= new Date()) return Alert.alert('Past date', 'Please choose a future date and time.');

    const newEvent = {
      id: Date.now().toString(),
      name: name.trim(),
      date: selectedDate.toISOString(),
      category,
    };

    try {
      const raw = await AsyncStorage.getItem('events');
      const all = raw ? JSON.parse(raw) : [];
      all.push(newEvent);
      await AsyncStorage.setItem('events', JSON.stringify(all));
      setName('');
      setCategory('');
      setSelectedDate(tomorrow);
      Alert.alert('Added!', `"${newEvent.name}" is on the countdown.`, [
        { text: 'View', onPress: () => navigation.navigate('Home') },
        { text: 'Add another', style: 'cancel' },
      ]);
    } catch (e) {
      Alert.alert('Error', 'Could not save event.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>New Countdown</Text>
        <Text style={styles.sub}>What are you looking forward to?</Text>

        <Text style={styles.label}>Event Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Coachella, Spring Break..."
          placeholderTextColor={COLORS.muted}
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Date</Text>
        <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowDatePicker(true)} activeOpacity={0.75}>
          <Text style={styles.pickerIcon}>📅</Text>
          <Text style={styles.pickerText}>{formatDate(selectedDate)}</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Time</Text>
        <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowTimePicker(true)} activeOpacity={0.75}>
          <Text style={styles.pickerIcon}>🕐</Text>
          <Text style={styles.pickerText}>{formatTime(selectedDate)}</Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            minimumDate={new Date()}
            onChange={onDateChange}
            themeVariant="dark"
            accentColor="#7C6AFF"
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onTimeChange}
            themeVariant="dark"
            accentColor="#7C6AFF"
          />
        )}

        {Platform.OS === 'ios' && (showDatePicker || showTimePicker) && (
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => { setShowDatePicker(false); setShowTimePicker(false); }}
          >
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.key}
              onPress={() => setCategory(cat.key)}
              style={[
                styles.catBtn,
                category === cat.key && { borderColor: cat.color, backgroundColor: cat.color + '18' }
              ]}
              activeOpacity={0.75}
            >
              <Text style={styles.catEmoji}>{cat.emoji}</Text>
              <Text style={[styles.catLabel, category === cat.key && { color: cat.color }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
          <Text style={styles.saveBtnText}>Start Countdown</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 24, paddingBottom: 60 },
  heading: { fontSize: 32, fontWeight: '700', color: COLORS.text, letterSpacing: -0.5 },
  sub: { fontSize: 15, color: COLORS.muted, marginTop: 4, marginBottom: 32 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.muted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 24,
  },
  pickerBtn: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  pickerIcon: { fontSize: 18, marginRight: 10 },
  pickerText: { fontSize: 16, color: COLORS.text, fontWeight: '500' },
  doneBtn: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginBottom: 16,
    marginTop: -12,
  },
  doneBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 36 },
  catBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
  },
  catEmoji: { fontSize: 16, marginRight: 6 },
  catLabel: { fontSize: 14, fontWeight: '600', color: COLORS.muted },
  saveBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14, paddingVertical: 16, alignItems: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
});