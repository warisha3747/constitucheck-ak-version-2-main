// Services/AuthService.js

/*import firebase, { auth, db, storage } from "../config/Firebase";

/**
 * USER REGISTRATION
 * Creates Firebase Auth user + Firestore user profile
 *
export async function registerUser({ name, email, password, username, phone }) {
  // Create Auth user
  const result = await auth.createUserWithEmailAndPassword(email, password);
  const uid = result.user.uid;

  // Check if username is unique
  const usernameDoc = await db.collection("usernames").doc(username).get();
  if (usernameDoc.exists) {
    throw new Error("Username already taken.");
  }

  // Reserve username
  await db.collection("usernames").doc(username).set({ uid });

  // Create Firestore profile
  await db.collection("users").doc(uid).set({
    uid,
    name,
    email,
    phone: phone || "",
    username,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    avatarUrl: "",
    country: "",
    recentScenarios: [],
    settings: {
      theme: "system",
      modelPreference: "go fast",
    },
  });

  return uid;
}

/**
 * LOGIN — email + password
 *
export async function loginUser(email, password) {
  const { user } = await auth.signInWithEmailAndPassword(email, password);
  const uid = user.uid;

  // Fetch Firestore user profile
  const snapshot = await db.collection("users").doc(uid).get();
  if (!snapshot.exists) {
    throw new Error("Profile not found in Firestore");
  }

  return snapshot.data();
}

/**
 * LOGOUT
 *
export async function logoutUser() {
  return auth.signOut();
}

/**
 * UPDATE USER PROFILE (Firestore)
 *
export async function updateUserProfile(uid, data) {
  await db.collection("users").doc(uid).set(data, { merge: true });
}

/**
 * CHANGE PASSWORD (with re-authentication)
 *
export async function changePassword(oldPassword, newPassword) {
  const user = auth.currentUser;
  const cred = firebase.auth.EmailAuthProvider.credential(
    user.email,
    oldPassword
  );

  // Reauthenticate
  await user.reauthenticateWithCredential(cred);

  // Update password
  await user.updatePassword(newPassword);

  return true;
}

/**
 * UPLOAD PROFILE PHOTO → Firebase Storage
 *
export async function uploadProfilePhoto(uid, uri) {
  const response = await fetch(uri);
  const blob = await response.blob();

  const ref = storage.ref().child(`avatars/${uid}.jpg`);
  await ref.put(blob);

  const downloadURL = await ref.getDownloadURL();

  // Save in user profile
  await db.collection("users").doc(uid).set(
    { avatarUrl: downloadURL },
    { merge: true }
  );

  return downloadURL;
}

/**
 * GET USER PROFILE (Firestore)
 *
export async function getUserProfile(uid) {
  const snapshot = await db.collection("users").doc(uid).get();
  return snapshot.data();
}
*/
// Services/AuthService.js

// src/Services/AuthService.js
import AsyncStorage from "@react-native-async-storage/async-storage";

const CONVERSATIONS_KEY = "CONSTITUCHECK_CONVERSATIONS";
const CURRENT_USER_KEY = "CONSTITUCHECK_CURRENT_USER";

/**
 * Simple local auth implementation for demo.
 * Data persisted to AsyncStorage under keys:
 * - "USERS" => array of user objects
 * - "CURRENT_USER" => uid string
 *
 * NOTE: Passwords stored in plain text here for demo only.
 */

const USERS_KEY = "USERS";
//const CURRENT_USER_KEY = "CURRENT_USER";

let currentUser = null;
const subscribers = new Set();

function notify() {
  subscribers.forEach((cb) => {
    try { cb(currentUser); } catch (e) {}
  });
}

async function readUsers() {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}
async function writeUsers(users) {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}
async function setCurrentUid(uid) {
  currentUser = uid ? await getUserProfile(uid) : null;
  if (uid) await AsyncStorage.setItem(CURRENT_USER_KEY, uid);
  else await AsyncStorage.removeItem(CURRENT_USER_KEY);
  notify();
}

export async function bootstrapAuth() {
  // call on app start to populate currentUser
  const uid = await AsyncStorage.getItem(CURRENT_USER_KEY);
  if (uid) {
    currentUser = await getUserProfile(uid);
  } else {
    currentUser = null;
  }
  notify();
}

export function subscribeAuthState(cb) {
  subscribers.add(cb);
  // immediately call with current state
  cb(currentUser);
  return () => subscribers.delete(cb);
}

export function getCurrentUser() {
  return currentUser;
}

/**
 * registerUser({name,email,password,username,phone})
 * Returns uid on success
 */
export async function registerUser({ name, email, password, username, phone }) {
  const users = await readUsers();

  // unique email check
  if (users.find((u) => u.email.toLowerCase() === (email || "").toLowerCase())) {
    throw new Error("Email already registered.");
  }

  // unique username check
  if (username && users.find((u) => u.username === username)) {
    throw new Error("Username already taken.");
  }

  const uid = Date.now().toString();
  const now = new Date().toISOString();

  const profile = {
    uid,
    name: name || "",
    email: email || "",
    password: password || "", // demo only
    phone: phone || "",
    username: username || "",
    createdAt: now,
    joinedAt: now,
    avatarUrl: "", // local uri if user picks
    country: "",
    recentScenarios: [],
    settings: { theme: "system", modelPreference: "go fast" },
  };

  users.push(profile);
  await writeUsers(users);

  // set as logged in
  await AsyncStorage.setItem(CURRENT_USER_KEY, uid);
  currentUser = profile;
  notify();

  return uid;
}

/**
 * loginUser(email, password)
 * Returns user profile object (without password)
 */
export async function loginUser(email, password) {
  const users = await readUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === (email || "").toLowerCase()
  );
  if (!user) throw new Error("No user found with that email.");
  if (user.password !== password) throw new Error("Invalid password.");
  await AsyncStorage.setItem(CURRENT_USER_KEY, user.uid);
  currentUser = { ...user };
  delete currentUser.password;
  notify();
  return currentUser;
}

/**
 * logoutUser()
 */
export async function logoutUser() {
  await AsyncStorage.removeItem(CURRENT_USER_KEY);
  currentUser = null;
  notify();
}

/**
 * getUserProfile(uid)
 */
export async function getUserProfile(uid) {
  const users = await readUsers();
  const user = users.find((u) => u.uid === uid);
  if (!user) return null;
  const safe = { ...user };
  delete safe.password;
  return safe;
}

/**
 * updateUserProfile(uid, data) — merges
 */
export async function updateUserProfile(uid, data) {
  const users = await readUsers();
  const idx = users.findIndex((u) => u.uid === uid);
  if (idx === -1) throw new Error("User not found.");
  users[idx] = { ...users[idx], ...data };
  await writeUsers(users);

  // if current user updated, update in-memory
  const currUid = await AsyncStorage.getItem(CURRENT_USER_KEY);
  if (currUid === uid) {
    currentUser = { ...users[idx] };
    delete currentUser.password;
    notify();
  }
  return true;
}

/**
 * changePassword(oldPassword, newPassword)
 */
export async function changePassword(oldPassword, newPassword) {
  const currUid = await AsyncStorage.getItem(CURRENT_USER_KEY);
  if (!currUid) throw new Error("Not logged in.");
  const users = await readUsers();
  const idx = users.findIndex((u) => u.uid === currUid);
  if (idx === -1) throw new Error("User not found.");
  if (users[idx].password !== oldPassword) throw new Error("Old password incorrect.");
  users[idx].password = newPassword;
  await writeUsers(users);
  return true;
}

/**
 * uploadProfilePhoto(uid, uri)
 * For demo: just store the local URI string in user profile.
 */
export async function uploadProfilePhoto(uid, uri) {
  if (!uri) throw new Error("No uri provided.");
  await updateUserProfile(uid, { avatarUrl: uri });
  return uri;
}

// -------------------------------
// READ ALL CONVERSATIONS
// -------------------------------
export async function loadSessionConversations() {
  const data = await AsyncStorage.getItem(CONVERSATIONS_KEY);
  return data ? JSON.parse(data) : [];
}

// -------------------------------
// SAVE ALL CONVERSATIONS
// -------------------------------
export async function saveSessionConversations(conversations) {
  await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
}

// -------------------------------
// ADD A NEW CONVERSATION
// -------------------------------
export async function addConversation({ scenario, messages }) {
  const convs = await loadSessionConversations();

  const newConv = {
    id: Date.now().toString(),
    scenario: scenario || "",
    messages: messages || [],
    updatedAt: new Date().toISOString(),
  };

  const updated = [newConv, ...convs];
  await saveSessionConversations(updated);

  return newConv;
}

// -------------------------------
// UPDATE A CONVERSATION
// (e.g., when adding more messages)
// -------------------------------
export async function updateConversation(convId, messages) {
  const convs = await loadSessionConversations();
  const idx = convs.findIndex((c) => c.id === convId);
  if (idx === -1) return false;

  convs[idx].messages = messages;
  convs[idx].updatedAt = new Date().toISOString();

  await saveSessionConversations(convs);
  return true;
}

// -------------------------------
// GET LATEST CONVERSATION
// -------------------------------
export async function getLatestConversation() {
  const convs = await loadSessionConversations();
  if (convs.length === 0) return null;
  return convs[0];
}

// -------------------------------
// COUNT TOTAL CONVERSATIONS
// -------------------------------
export async function getTotalConversations() {
  const convs = await loadSessionConversations();
  return convs.length;
}