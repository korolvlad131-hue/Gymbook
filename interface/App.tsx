import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import Menu from "./app/menu";
import Calendar from "./app/calendar";
import Tracker from "./app/tracker";

import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Menu"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Menu" component={Menu} />
        <Stack.Screen name="Calendar" component={Calendar}/>
        <Stack.Screen name="Tracker" component={Tracker}/>
      </Stack.Navigator>
    </NavigationContainer>
  )
}
