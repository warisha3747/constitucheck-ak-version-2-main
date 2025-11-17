// navigation/AppNavigator.js
/*
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AuthStack from "./AuthStack";
import MainDrawer from "./MainDrawer";

import ChatScreen from "../screens/ChatScreen";
import CompleteProfileScreen from "../screens/CompleteProfileScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator({ isLoggedIn, profileComplete }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isLoggedIn ? (
        <>
          <Stack.Screen name="Auth" component={AuthStack} />
        </>
      ) : !profileComplete ? (
        <>
          <Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="MainDrawer" component={MainDrawer} />
          <Stack.Screen name="Chat" component={ChatScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
*/

// navigation/AppNavigator.js

// src/navigation/AppNavigator.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AuthStack from "./AuthStack";
import MainDrawer from "./MainDrawer";

import ChatScreen from "../screens/ChatScreen";
import CompleteProfileScreen from "../screens/CompleteProfileScreen";
import LandingScreen from "../screens/LandingScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator({ isLoggedIn, profileComplete }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isLoggedIn ? (
        <Stack.Screen name="Auth" component={AuthStack} />
      ) : !profileComplete ? (
        <Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
      ) : (
        <>
          <Stack.Screen name="MainDrawer" component={MainDrawer} />
          <Stack.Screen name="Chat" component={ChatScreen} />
          <Stack.Screen name="Landing" component={LandingScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
