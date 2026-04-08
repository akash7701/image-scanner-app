import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import UploadScreen from './screens/UploadScreen';
import ResultScreen from './screens/ResultScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0f0f0f' },
          headerTintColor: '#00ff88',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen name="Upload" component={UploadScreen} options={{ title: '🔍 Image Scanner' }} />
        <Stack.Screen name="Result" component={ResultScreen} options={{ title: '📊 Scan Results' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}