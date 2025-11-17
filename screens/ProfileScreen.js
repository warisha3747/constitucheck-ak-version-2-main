// screens/ProfileScreen.js (FULL ASYNCSTORAGE VERSION)

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import {
  Ionicons,
  MaterialIcons,
  FontAwesome5,
} from "@expo/vector-icons";

import {
  getCurrentUser,
  updateUserProfile,
} from "../Services/AuthService";

import {
  loadSessionConversations,
  getLatestConversation,
  getTotalConversations,
} from "../Services/ConversationService";

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";

// --------------------------------------------------
// Colors
// --------------------------------------------------
const Colors = {
  background: "#F8F9FA",
  text: "#212529",
  primary: "#3A5998",
  secondary: "#E63946",
  placeholder: "#9E9E9E",
  border: "#E0E0E0",
  error: "#B00020",
  success: "#4CAF50",
  white: "#FFFFFF",
  lightGray: "#F5F5F5",
  darkGray: "#757575",
  cardBg: "#FFFFFF",
};

export default function ProfileScreen({ navigation }) {
  // MAIN USER
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // EDIT MODAL
  const [showEditModal, setShowEditModal] = useState(false);
  const [editedUser, setEditedUser] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  // SETTINGS MODAL
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // PASSWORD MODAL
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // STATS
  const [totalChecks, setTotalChecks] = useState(0);
  const [latestConversation, setLatestConversation] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // SETTINGS STATES
  const [notifications, setNotifications] = useState(true);
  const [locationTracking, setLocationTracking] = useState(false);

  // -----------------------------------------------------
  // LOAD USER + CONVERSATION STATS
  // -----------------------------------------------------
  useEffect(() => {
    async function load() {
      setLoading(true);

      const u = getCurrentUser();

      if (!u) {
        Alert.alert("Error", "No user found — please log in again.");
        navigation.replace("Auth");
        return;
      }

      setUser(u);
      setEditedUser(u);

      // Load stats
      const total = await getTotalConversations();
      const latest = await getLatestConversation();

      setTotalChecks(total);
      setLatestConversation(latest);

      setStatsLoading(false);
      setLoading(false);
    }

    load();
  }, []);

  // -----------------------------------------------------
  // HELPER: Date Formatting
  // -----------------------------------------------------
  function formatDate(dateString) {
    if (!dateString) return "--";
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // -----------------------------------------------------
  // EDIT PROFILE
  // -----------------------------------------------------
  const openEditModal = () => {
    setEditedUser({ ...user });
    setShowEditModal(true);
  };

  const saveProfileChanges = async () => {
    if (!editedUser.name || !editedUser.username) {
      Alert.alert("Missing Details", "Name and username are required.");
      return;
    }

    try {
      setSavingProfile(true);

      await updateUserProfile(user.uid, editedUser);

      setUser({ ...editedUser });
      setShowEditModal(false);

      Alert.alert("Success", "Profile updated.");
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  // -----------------------------------------------------
  // AVATAR PICKER
  // -----------------------------------------------------
  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;

      // Update local user
      const updated = { ...user, avatarUrl: uri };
      setUser(updated);

      await updateUserProfile(user.uid, { avatarUrl: uri });
    }
  };

  // -----------------------------------------------------
  // CHANGE PASSWORD (local only)
  // -----------------------------------------------------
  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }

    if (oldPassword !== user.password) {
      Alert.alert("Error", "Old password is incorrect.");
      return;
    }

    try {
      setChangingPassword(true);

      await updateUserProfile(user.uid, { password: newPassword });

      Alert.alert("Success", "Password updated!");
      setShowPasswordModal(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } finally {
      setChangingPassword(false);
    }
  };

  // -----------------------------------------------------
  // LOGOUT (clear asyncstorage)
  // -----------------------------------------------------
  const handleLogout = async () => {
    await AsyncStorage.clear();
    navigation.replace("Login");
  };

  // -----------------------------------------------------
  // MAIN UI
  // -----------------------------------------------------
  if (loading || !user) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.white,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const u = user;

  // =====================================================
  // UI STARTS HERE — SAME AS YOUR ORIGINAL FILE
  // =====================================================

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.toggleDrawer?.()}>
          <Ionicons name="menu" size={28} color={Colors.text} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>My Profile</Text>

        <TouchableOpacity
          onPress={() => setShowSettingsModal(true)}
          style={styles.settingsButton}
        >
          <Ionicons name="settings-outline" size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      {/* MAIN CONTENT */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* PROFILE HEADER */}
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              {u.avatarUrl ? (
                <Image source={{ uri: u.avatarUrl }} style={styles.avatar} />
              ) : (
                <View style={styles.placeholderAvatar}>
                  <Text style={styles.avatarInitial}>
                    {u.name ? u.name.charAt(0) : "U"}
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.name}>{u.name || "Your Name"}</Text>
            <Text style={styles.username}>
              {u.username ? `@${u.username}` : "@username"}
            </Text>

            <View style={styles.planBadge}>
              <FontAwesome5 name="shield-alt" size={14} color="#fff" />
              <Text style={styles.planText}>Member</Text>
            </View>

            <TouchableOpacity
              style={styles.editProfileButton}
              onPress={openEditModal}
            >
              <Text style={styles.editProfileButtonText}>Edit Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={pickAvatar}
              style={{ marginTop: 8 }}
            >
              <Text style={{ color: Colors.primary, fontSize: 13 }}>
                Change Photo
              </Text>
            </TouchableOpacity>
          </View>

          {/* STATS */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{totalChecks}</Text>
              <Text style={styles.statLabel}>Total Checks</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {latestConversation
                  ? formatDate(latestConversation.updatedAt)
                  : "--"}
              </Text>
              <Text style={styles.statLabel}>Last Check</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Other</Text>
            </View>
          </View>

          {/* JURISDICTION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Jurisdiction</Text>

            <View style={styles.jurisdictionContainer}>
              <View style={styles.jurisdictionMain}>
                <FontAwesome5
                  name="flag"
                  size={24}
                  color={Colors.primary}
                  style={styles.jurisdictionIcon}
                />
                <Text style={styles.jurisdictionText}>
                  {u.country || "Unknown"}
                </Text>
              </View>
            </View>
          </View>

          {/* LATEST CONVERSATION */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Rights Check</Text>

              <TouchableOpacity
                onPress={() => navigation.navigate("ChatThreads")}
              >
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>

            {statsLoading ? (
              <ActivityIndicator />
            ) : latestConversation ? (
              <TouchableOpacity
                style={[styles.section, { padding: 12 }]}
                onPress={() =>
                  navigation.navigate("Chat", {
                    convId: latestConversation.id,
                  })
                }
              >
                <Text
                  style={{
                    color: Colors.placeholder,
                    fontSize: 12,
                    marginBottom: 6,
                  }}
                >
                  Last scenario
                </Text>

                <Text
                  numberOfLines={2}
                  style={{
                    fontSize: 15,
                    color: Colors.text,
                    marginBottom: 8,
                  }}
                >
                  {latestConversation.scenario ||
                    latestConversation.title ||
                    "View conversation"}
                </Text>

                <Text style={{ color: Colors.placeholder }}>
                  {formatDate(latestConversation.updatedAt)}
                </Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.emptyHistoryText}>No checks yet</Text>
            )}
          </View>

          {/* PERSONAL INFO */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>

            <View style={styles.infoItem}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={Colors.primary}
                style={styles.infoIcon}
              />
              <Text style={styles.infoText}>{u.email}</Text>
            </View>

            <View style={styles.infoItem}>
              <Ionicons
                name="call-outline"
                size={20}
                color={Colors.primary}
                style={styles.infoIcon}
              />
              <Text style={styles.infoText}>{u.phone || "-"}</Text>
            </View>

            <View style={styles.infoItem}>
              <Ionicons
                name="location-outline"
                size={20}
                color={Colors.primary}
                style={styles.infoIcon}
              />
              <Text style={styles.infoText}>{u.country || "-"}</Text>
            </View>

            <View style={styles.infoItem}>
              <Ionicons
                name="calendar-outline"
                size={20}
                color={Colors.primary}
                style={styles.infoIcon}
              />
              <Text style={styles.infoText}>
                Member since{" "}
                {u.joinedAt ? formatDate(u.joinedAt) : "--"}
              </Text>
            </View>
          </View>

          {/* ACTION BUTTONS */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setShowPasswordModal(true)}
            >
              <Ionicons
                name="key-outline"
                size={20}
                color={Colors.primary}
              />
              <Text style={styles.actionButtonText}>Change Password</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate("PrivacySettings")}
            >
              <Ionicons
                name="shield-outline"
                size={20}
                color={Colors.primary}
              />
              <Text style={styles.actionButtonText}>
                Privacy Settings
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate("HelpSupport")}
            >
              <Ionicons
                name="help-circle-outline"
                size={20}
                color={Colors.primary}
              />
              <Text style={styles.actionButtonText}>
                Help & Support
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.logoutButton]}
              onPress={handleLogout}
            >
              <Ionicons
                name="log-out-outline"
                size={20}
                color={Colors.error}
              />
              <Text
                style={[styles.actionButtonText, styles.logoutText]}
              >
                Logout
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ----------------------------------------------
         EDIT PROFILE MODAL 
      ---------------------------------------------- */}
      <Modal
        animationType="slide"
        transparent
        visible={showEditModal}
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity
                onPress={() => setShowEditModal(false)}
              >
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.textInput}
                  value={editedUser.name}
                  onChangeText={(t) =>
                    setEditedUser({ ...editedUser, name: t })
                  }
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Username</Text>
                <TextInput
                  style={styles.textInput}
                  value={editedUser.username}
                  onChangeText={(t) =>
                    setEditedUser({ ...editedUser, username: t })
                  }
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone</Text>
                <TextInput
                  style={styles.textInput}
                  value={editedUser.phone}
                  onChangeText={(t) =>
                    setEditedUser({ ...editedUser, phone: t })
                  }
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Country</Text>
                <TextInput
                  style={styles.textInput}
                  value={editedUser.country}
                  editable={false}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={saveProfileChanges}
              >
                {savingProfile ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ----------------------------------------------
         PASSWORD MODAL
      ---------------------------------------------- */}
      <Modal
        animationType="slide"
        transparent
        visible={showPasswordModal}
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Password</Text>
              <TouchableOpacity
                onPress={() => setShowPasswordModal(false)}
              >
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Old Password</Text>
                <TextInput
                  style={styles.textInput}
                  secureTextEntry
                  value={oldPassword}
                  onChangeText={setOldPassword}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>New Password</Text>
                <TextInput
                  style={styles.textInput}
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Confirm Password</Text>
                <TextInput
                  style={styles.textInput}
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowPasswordModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleChangePassword}
              >
                {changingPassword ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Change</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ----------------------------------------------
         SETTINGS MODAL
      ---------------------------------------------- */}
      <Modal
        animationType="slide"
        transparent
        visible={showSettingsModal}
        onRequestClose={() => setShowSettingsModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Settings</Text>
              <TouchableOpacity
                onPress={() => setShowSettingsModal(false)}
              >
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              {/* Notifications */}
              <Text style={styles.settingsGroupTitle}>Notifications</Text>

              <View style={styles.settingsItem}>
                <View style={styles.settingsItemLeft}>
                  <Ionicons
                    name="notifications-outline"
                    size={22}
                    color={Colors.text}
                    style={styles.settingsIcon}
                  />
                  <Text style={styles.settingsItemText}>
                    Push Notifications
                  </Text>
                </View>
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                />
              </View>

              {/* Location */}
              <Text style={styles.settingsGroupTitle}>Privacy</Text>

              <View style={styles.settingsItem}>
                <View style={styles.settingsItemLeft}>
                  <Ionicons
                    name="location-outline"
                    size={22}
                    color={Colors.text}
                    style={styles.settingsIcon}
                  />
                  <Text style={styles.settingsItemText}>
                    Location Services
                  </Text>
                </View>
                <Switch
                  value={locationTracking}
                  onValueChange={setLocationTracking}
                />
              </View>

              {/* App Settings */}
              <Text style={styles.settingsGroupTitle}>App Settings</Text>

              <TouchableOpacity
                style={styles.settingsButton}
                onPress={() => navigation.navigate("PrivacySettings")}
              >
                <View style={styles.settingsItemLeft}>
                  <Ionicons
                    name="shield-outline"
                    size={22}
                    color={Colors.text}
                  />
                  <Text style={styles.settingsItemText}>
                    Privacy Settings
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.settingsButton}
                onPress={() => navigation.navigate("HelpSupport")}
              >
                <View style={styles.settingsItemLeft}>
                  <Ionicons
                    name="information-circle-outline"
                    size={22}
                    color={Colors.text}
                  />
                  <Text style={styles.settingsItemText}>
                    Help & Support
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} />
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// --------------------------------------------------
// STYLES (UNCHANGED FROM YOUR CODE)
// --------------------------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.cardBg,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  settingsButton: {
    padding: 4,
  },

  /* Profile Header */
  content: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  profileHeader: {
    alignItems: "center",
    marginVertical: 20,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: "hidden",
    marginBottom: 15,
    backgroundColor: Colors.lightGray,
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  placeholderAvatar: {
    flex: 1,
    backgroundColor: Colors.lightGray,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitial: {
    fontSize: 42,
    fontWeight: "bold",
    color: Colors.darkGray,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text,
  },
  username: {
    fontSize: 14,
    color: Colors.placeholder,
    marginBottom: 8,
  },
  planBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  planText: {
    color: "#fff",
    fontSize: 12,
    marginLeft: 6,
  },
  editProfileButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 6,
  },
  editProfileButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  /* Stats */
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: Colors.cardBg,
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.placeholder,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 10,
  },

  /* Jurisdiction */
  section: {
    backgroundColor: Colors.cardBg,
    borderRadius: 12,
    padding: 15,
    elevation: 2,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 10,
  },
  jurisdictionContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  jurisdictionMain: {
    flexDirection: "row",
    alignItems: "center",
  },
  jurisdictionIcon: {
    marginRight: 10,
  },
  jurisdictionText: {
    fontSize: 16,
    color: Colors.text,
  },

  /* Recent Rights Check */
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  seeAllText: {
    color: Colors.primary,
    fontSize: 13,
  },
  emptyHistoryText: {
    textAlign: "center",
    color: Colors.placeholder,
    paddingVertical: 10,
  },

  /* Personal Info */
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  infoIcon: {
    marginRight: 12,
  },
  infoText: {
    fontSize: 15,
    color: Colors.text,
  },

  /* Action Buttons */
  actionButtonsContainer: {
    marginTop: 10,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomColor: Colors.border,
    borderBottomWidth: 1,
  },
  actionButtonText: {
    marginLeft: 12,
    fontSize: 15,
    color: Colors.text,
  },
  logoutButton: {
    borderBottomWidth: 0,
    marginTop: 10,
  },
  logoutText: {
    color: Colors.error,
  },

  /* Modals */
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.cardBg,
    borderRadius: 12,
    padding: 20,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: Colors.lightGray,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    color: Colors.text,
  },
  modalFooter: {
    marginTop: 15,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: Colors.lightGray,
  },
  cancelButtonText: {
    color: Colors.text,
  },
  saveButton: {
    backgroundColor: Colors.primary,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  /* Settings modal */
  settingsGroupTitle: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  settingsItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    alignItems: "center",
  },
  settingsItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  settingsItemText: {
    marginLeft: 10,
    fontSize: 15,
    color: Colors.text,
  },
  settingsIcon: {
    marginRight: 4,
  },
  settingsButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
});
