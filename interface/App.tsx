import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import Menu from "./app/menu";
import Calendar from "./app/calendar";
import Tracker from "./app/tracker";

import type { RootStackParamList } from "./types";

import { AuthProvider } from "./context/auth-context";

import { StatusBar } from "expo-status-bar";
import { COLORS } from "./styles/global-style";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
    return (
        <AuthProvider>
            <SafeAreaProvider>
                <SafeAreaView
                    style={{
                        flex: 1,
                        backgroundColor: COLORS.primary,
                    }}
                    edges={[]}
                >
                    <NavigationContainer>
                        <Stack.Navigator
                        initialRouteName="Menu"
                            screenOptions={{
                                headerShown: false,
                            }}
                        >
                            <Stack.Screen name="Menu" component={Menu} />
                            <Stack.Screen name="Calendar" component={Calendar} />
                            <Stack.Screen name="Tracker" component={Tracker} />
                        </Stack.Navigator>
                    </NavigationContainer>
                </SafeAreaView>

            <StatusBar
                style="light"/>
          </SafeAreaProvider>

      </AuthProvider>
    );
}
