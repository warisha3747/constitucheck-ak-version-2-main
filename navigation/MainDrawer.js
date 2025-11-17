// navigation/MainDrawer.js
import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { View, Text, StyleSheet } from "react-native";
import LandingScreen from "../screens/LandingScreen";
import ProfileScreen from "../screens/ProfileScreen";
import SettingScreen from "../screens/SettingScreen";
import ChatThreadsScreen from "../screens/ChatThreadsScreen"; // NEW SCREEN (will create in next step)

const Drawer = createDrawerNavigator();

export default function MainDrawer() {
  return (
    <View style={{ flex: 1 }}>
      <Drawer.Navigator
        screenOptions={{
          drawerActiveBackgroundColor: "#e9ecef",
          drawerActiveTintColor: "#000",
          headerShown: false,
        }}
        drawerContent={(props) => (
          <CustomDrawerContent {...props} />
        )}
      >
        <Drawer.Screen name="Home" component={LandingScreen} />
        <Drawer.Screen name="Profile" component={ProfileScreen} />
        <Drawer.Screen name="Settings" component={SettingScreen} />
        <Drawer.Screen name="ChatThreads" component={ChatThreadsScreen} options={{ title: "Chat History" }} />
      </Drawer.Navigator>
    </View>
  );
}

// ⭐ CUSTOM DRAWER CONTENT
import { DrawerItemList, DrawerContentScrollView } from "@react-navigation/drawer";

function CustomDrawerContent(props) {
  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* FOOTER SECTION */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>ConstituCheck</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    alignItems: "center",
  },
  footerText: {
    color: "#888",
    fontSize: 14,
  },
});
