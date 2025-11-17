// src/App.js
/*
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";

import AppNavigator from "./navigation/AppNavigator";
import "./config/Firebase"; // Initialize Firebase

import { auth, db } from "./config/Firebase";

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profileComplete, setProfileComplete] = useState(false);

  useEffect(() => {
    // 🔥 Listen to Firebase Auth State
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        setIsLoggedIn(true);

        // 🔥 Fetch user profile from Firestore
        const doc = await db.collection("users").doc(user.uid).get();

        if (doc.exists) {
          const data = doc.data();

          // 🔥 Profile completion check
          if (data.name && data.username) {
            setProfileComplete(true);
          } else {
            setProfileComplete(false);
          }
        } else {
          // No profile = incomplete
          setProfileComplete(false);
        }
      } else {
        setIsLoggedIn(false);
        setProfileComplete(false);
      }

      if (initializing) setInitializing(false);
    });

    return unsubscribe; // Cleanup
  }, []);

  // ---------------------------
  // Loading state while Firebase initializes
  // ---------------------------
  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#fff",
        }}
      >
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppNavigator
        isLoggedIn={isLoggedIn}
        profileComplete={profileComplete}
      />
    </NavigationContainer>
  );
}
*/
// src/App.js

// src/App.js
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";

import AppNavigator from "./navigation/AppNavigator";
import { bootstrapAuth, subscribeAuthState, getCurrentUser } from "./Services/AuthService";
import { SessionStore } from "./Services/SessionStore";

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profileComplete, setProfileComplete] = useState(false);

  useEffect(() => {
    (async () => {
      await bootstrapAuth();
      setInitializing(false);
    })();
    const unsub = subscribeAuthState((user) => {
      if (user) {
        setIsLoggedIn(true);
        // profile complete check
        if (user.name && user.username) setProfileComplete(true);
        else setProfileComplete(false);
      } else {
        setIsLoggedIn(false);
        setProfileComplete(false);
        SessionStore.clear();
      }
    });

    return () => {
      unsub();
    };
  }, []);

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppNavigator isLoggedIn={isLoggedIn} profileComplete={profileComplete} />
    </NavigationContainer>
  );
}
