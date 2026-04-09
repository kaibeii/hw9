import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TouchableOpacity, View, StyleSheet, AppRegistry } from 'react-native';
import HomeScreen from './screens/HomeScreen';
import AddEventScreen from './screens/AddEventScreen';
import PastEventsScreen from './screens/PastEventsScreen';

const Tab = createBottomTabNavigator();

const COLORS = {
  bg: '#0D0D14',
  card: '#16161F',
  accent: '#7C6AFF',
  text: '#FFFFFF',
  muted: '#5A5A72',
  border: '#1E1E2E',
};

function PlusButton({ onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.plusWrap} activeOpacity={0.85}>
      <View style={styles.plusBtn}>
        <View style={styles.plusH} />
        <View style={styles.plusV} />
      </View>
    </TouchableOpacity>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: COLORS.card,
            borderTopColor: COLORS.border,
            borderTopWidth: 1,
            height: 80,
            paddingBottom: 16,
            paddingTop: 8,
          },
          tabBarActiveTintColor: COLORS.accent,
          tabBarInactiveTintColor: COLORS.muted,
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600', letterSpacing: 0.5 },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Upcoming',
            tabBarIcon: ({ color }) => (
              <View style={{ width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: color }} />
                <View style={{ position: 'absolute', width: 1.5, height: 8, backgroundColor: color, top: 2 }} />
                <View style={{ position: 'absolute', width: 5, height: 1.5, backgroundColor: color, top: 9, left: 11 }} />
              </View>
            ),
          }}
        />
        <Tab.Screen
          name="Add"
          component={AddEventScreen}
          options={{
            tabBarLabel: '',
            tabBarButton: (props) => <PlusButton onPress={props.onPress} />,
          }}
        />
        <Tab.Screen
          name="Past"
          component={PastEventsScreen}
          options={{
            tabBarLabel: 'Past',
            tabBarIcon: ({ color }) => (
              <View style={{ width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 18, height: 18, borderRadius: 2, borderWidth: 2, borderColor: color }} />
                <View style={{ position: 'absolute', width: 10, height: 1.5, backgroundColor: color, top: 6 }} />
                <View style={{ position: 'absolute', width: 10, height: 1.5, backgroundColor: color, top: 10 }} />
                <View style={{ position: 'absolute', width: 6, height: 1.5, backgroundColor: color, top: 14 }} />
              </View>
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  plusWrap: {
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#7C6AFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7C6AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  plusH: {
    position: 'absolute',
    width: 24,
    height: 2.5,
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  plusV: {
    position: 'absolute',
    width: 2.5,
    height: 24,
    backgroundColor: '#fff',
    borderRadius: 2,
  },
});

AppRegistry.registerComponent('main', () => App);