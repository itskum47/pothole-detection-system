import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LoginScreen } from './screens/LoginScreen';
import { ReportPotholeScreen } from './screens/ReportPotholeScreen';
import { MapViewScreen } from './screens/MapViewScreen';
import { MyReportsScreen } from './screens/MyReportsScreen';
import { PotholeDetailsScreen } from './screens/PotholeDetailsScreen';
import theme from './utils/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: theme.colors.glassBackground,
          borderTopColor: theme.colors.glassBorder,
          borderTopWidth: 1,
          height: theme.layout.tabBarHeight,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        headerStyle: {
          backgroundColor: theme.colors.background,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.glassBorder,
        },
        headerTitleStyle: {
          color: theme.colors.textPrimary,
          fontSize: theme.typography.sizes.lg,
          fontWeight: theme.typography.weights.semibold,
        },
      }}
    >
      <Tab.Screen
        name="Map"
        component={MapViewScreen}
        options={{
          tabBarLabel: 'Map',
          tabBarIcon: ({ color, size }) => '🗺️',
          headerTitle: '🕳️ Pothole Map',
        }}
      />
      <Tab.Screen
        name="ReportPothole"
        component={ReportPotholeScreen}
        options={{
          tabBarLabel: 'Report',
          tabBarIcon: ({ color, size }) => '📷',
          headerTitle: 'Report Pothole',
        }}
      />
      <Tab.Screen
        name="MyReports"
        component={MyReportsScreen}
        options={{
          tabBarLabel: 'My Reports',
          tabBarIcon: ({ color, size }) => '📋',
          headerTitle: 'My Reports',
        }}
      />
    </Tab.Navigator>
  );
};

const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.background,
          },
          headerTitleStyle: {
            color: theme.colors.textPrimary,
            fontSize: theme.typography.sizes.lg,
            fontWeight: theme.typography.weights.semibold,
          },
          headerTintColor: theme.colors.primary,
        }}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Main"
          component={MainTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="PotholeDetails"
          component={PotholeDetailsScreen}
          options={{
            headerTitle: 'Pothole Details',
            headerBackTitle: 'Back',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;
