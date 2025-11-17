import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/LoginScreen";
import SignupScreen from "../screens/SignupScreen";
import CompleteProfileScreen from "../screens/CompleteProfileScreen";

const Stack = createNativeStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Signup first */}
      <Stack.Screen name="Signup" component={SignupScreen} />

      {/* Login */}
      <Stack.Screen name="Login" component={LoginScreen} />

      {/* NEW: Complete Profile Screen */}
      <Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
    </Stack.Navigator>
  );
}
