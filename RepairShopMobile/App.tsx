import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { AppProvider } from './context/AppContext';
import LoginScreen from './components/LoginScreen';
import DashboardScreen from './components/DashboardScreen';
import WorkOrderListScreen from './components/WorkOrderListScreen';

const Tab = createBottomTabNavigator();

const prefix = Linking.createURL('/');
export default function App() {
  const linking = {
    prefixes: [prefix, 'repairshop://'],
    config: {
      screens: {
        Dashboard: 'dashboard',
        'Work Orders': 'workorders',
      },
    },
  };

  return (
    <AppProvider>
      <NavigationContainer linking={linking}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName: keyof typeof Ionicons.glyphMap;

              if (route.name === 'Dashboard') {
                iconName = focused ? 'home' : 'home-outline';
              } else if (route.name === 'Work Orders') {
                iconName = focused ? 'list' : 'list-outline';
              } else {
                iconName = 'help-outline';
              }

              return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#3B82F6',
            tabBarInactiveTintColor: 'gray',
            headerShown: false,
          })}
        >
          <Tab.Screen name="Dashboard" component={DashboardScreen} />
          <Tab.Screen name="Work Orders" component={WorkOrderListScreen} />
        </Tab.Navigator>
        <StatusBar style="auto" />
      </NavigationContainer>
    </AppProvider>
  );
}