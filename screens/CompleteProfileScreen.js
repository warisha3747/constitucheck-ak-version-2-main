// screens/CompleteProfileScreen.js

// src/screens/CompleteProfileScreen.js
import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { Colors } from "../theme/colors";

import {
  updateUserProfile, uploadProfilePhoto
} from "../Services/AuthService";

export default function CompleteProfileScreen({ route, navigation }) {
  const { uid } = route.params;

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [avatar, setAvatar] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      const loc = await Location.getCurrentPositionAsync({});
      const geo = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (geo.length > 0 && geo[0].country) setCountry(geo[0].country);
    })();
  }, []);

  const pickAvatar = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true, quality: 0.7, base64: false,
    });
    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !username.trim()) {
      Alert.alert("Missing Fields", "Name and username are required.");
      return;
    }
    try {
      setLoading(true);
      let avatarUrl = "";
      if (avatar) {
        avatarUrl = await uploadProfilePhoto(uid, avatar);
      }
      await updateUserProfile(uid, {
        name, username, phone, country, avatarUrl,
      });
      Alert.alert("Success", "Profile completed!");
      navigation.replace("Landing");
    } catch (e) {
      Alert.alert("Error", e.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Complete Your Profile</Text>

      <TouchableOpacity onPress={pickAvatar} style={styles.avatarWrapper}>
        {avatar ? <Image source={{ uri: avatar }} style={styles.avatar} /> : (
          <View style={styles.avatarPlaceholder}><Text style={{ color: Colors.textLight }}>Pick Photo</Text></View>
        )}
      </TouchableOpacity>

      <TextInput placeholder="Full Name" style={styles.input} value={name} onChangeText={setName} />
      <TextInput placeholder="Username (unique)" style={styles.input} value={username} onChangeText={setUsername} autoCapitalize="none" />
      <TextInput placeholder="Phone Number" style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <TextInput placeholder="Country" style={styles.input} value={country} editable={false} />

      <TouchableOpacity onPress={handleSave} style={styles.button}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Finish</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: 20, alignItems: "center" },
  title: { fontSize: 22, fontWeight: "700", color: Colors.text, marginBottom: 20 },
  avatarWrapper: { marginBottom: 20 },
  avatar: { width: 110, height: 110, borderRadius: 55 },
  avatarPlaceholder: { width: 110, height: 110, borderRadius: 55, backgroundColor: Colors.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: Colors.border },
  input: { width: "100%", height: 48, backgroundColor: "#fff", borderRadius: 8, paddingHorizontal: 12, marginBottom: 12, borderColor: Colors.accent, borderWidth: 1 },
  button: { width: "100%", height: 48, backgroundColor: Colors.accent, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 12 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
