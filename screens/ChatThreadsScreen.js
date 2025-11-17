// screens/ChatThreadsScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import firebase, { auth, db } from "../config/Firebase";
import {
  subscribeToUserConversations,
} from "../Services/ConversationService";

export default function ChatThreadsScreen({ navigation }) {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  const uid = firebase.auth().currentUser?.uid;

  useEffect(() => {
    if (!uid) return;

    const unsubscribe = subscribeToUserConversations(uid, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setThreads(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [uid]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (threads.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>No conversations yet</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.threadCard}
      onPress={() =>
        navigation.navigate("ChatScreen", {
          conversationId: item.id,
          title: item.title,
        })
      }
    >
      <Text style={styles.threadTitle}>{item.title}</Text>
      <Text style={styles.threadDate}>
        {item.lastUpdated?.toDate
          ? item.lastUpdated.toDate().toLocaleString()
          : ""}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Chat History</Text>
      <FlatList
        data={threads}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
  },
  threadCard: {
    padding: 16,
    backgroundColor: "#f4f4f4",
    borderRadius: 10,
    marginBottom: 12,
  },
  threadTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  threadDate: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  emptyText: {
    fontSize: 16,
    color: "#777",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
