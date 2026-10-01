import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import NewCallScreen from './src/screens/NewCallScreen';
import CallListScreen from './src/screens/CallListScreen';
import CallDetailScreen from './src/screens/CallDetailScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootStackParamList } from './src/navigation';
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="auto" />

        <Stack.Navigator initialRouteName="CallList">
          <Stack.Screen
            name="CallList"
            component={CallListScreen}
            options={{
              title: 'Chamados',
            }}
          />

          <Stack.Screen
            name="CallDetail"
            component={CallDetailScreen}
            options={{
              title: 'Detalhes do Chamado',
            }}
          />

          <Stack.Screen
            name="NewCall"
            component={NewCallScreen}
            options={{
              title: 'Novo Chamado',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
