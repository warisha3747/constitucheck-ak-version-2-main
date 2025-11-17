/*import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "../theme/colors";
import { registerUser } from "../Services/AuthService";  // 🔥 NEW METHOD

export default function SignupScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  async function handleSignup() {
    setError("");

    if (!email || !password || !confirm) {
      setError("Please fill all fields");
      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    try {
      // 🔥 STEP 1: Create account in Firebase Auth
      const uid = await registerUser({name, email, password, username, phone });

      // 🔥 STEP 2: Navigate user to CompleteProfileScreen
      navigation.replace("CompleteProfile", { uid });

    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to ConstituCheck</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor={Colors.placeholder}
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        style={styles.input}
        placeholder="Name"
        placeholderTextColor={Colors.placeholder}
        autoCapitalize="none"
        value={name}
        onChangeText={setName}
      />


      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={Colors.placeholder}
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={Colors.placeholder}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        placeholderTextColor={Colors.placeholder}
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
      />

      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        placeholderTextColor={Colors.placeholder}
        autoCapitalize="none"
        value={phone}
        onChangeText={setPhone}
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Sign Up</Text>
      </TouchableOpacity>

      <View style={{ flexDirection: "row", marginTop: 16 }}>
        <Text style={{ color: Colors.text }}>Already have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={{ color: Colors.accent, fontWeight: "bold" }}>Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Styles unchanged
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  title: {
    fontSize: 24,
    marginBottom: 24,
    color: Colors.text,
    fontWeight: "bold",
  },
  input: {
    width: "100%",
    height: 48,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderColor: Colors.accent,
    borderWidth: 1,
  },
  errorText: {
    color: Colors.error,
    marginBottom: 12,
  },
  button: {
    width: "100%",
    height: 48,
    backgroundColor: Colors.accent,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
*/
// screens/SignupScreen.js

// src/screens/SignupScreen.js
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "../theme/colors";
import { registerUser } from "../Services/AuthService";

export default function SignupScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  async function handleSignup() {
    setError("");
    if (!email || !password || !confirm) {
      setError("Please fill all fields");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    try {
      const uid = await registerUser({ name, email, password, username, phone });
      navigation.replace("CompleteProfile", { uid });
    } catch (e) {
      setError(e.message || String(e));
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to ConstituCheck</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor={Colors.placeholder}
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        style={styles.input}
        placeholder="Name"
        placeholderTextColor={Colors.placeholder}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={Colors.placeholder}
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={Colors.placeholder}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        placeholderTextColor={Colors.placeholder}
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
      />

      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        placeholderTextColor={Colors.placeholder}
        autoCapitalize="none"
        value={phone}
        onChangeText={setPhone}
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Sign Up</Text>
      </TouchableOpacity>

      <View style={{ flexDirection: "row", marginTop: 16 }}>
        <Text style={{ color: Colors.text }}>Already have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={{ color: Colors.accent, fontWeight: "bold" }}>Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  title: { fontSize: 24, marginBottom: 24, color: Colors.text, fontWeight: "bold" },
  input: {
    width: "100%", height: 48, backgroundColor: "#fff", borderRadius: 8,
    paddingHorizontal: 12, marginBottom: 12, borderColor: Colors.accent, borderWidth: 1,
  },
  errorText: { color: Colors.error, marginBottom: 12 },
  button: { width: "100%", height: 48, backgroundColor: Colors.accent, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
