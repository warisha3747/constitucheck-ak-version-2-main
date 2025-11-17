// screens/ChatScreen.js
import React, { useEffect, useState, useRef } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  loadSessionConversations,
  getConversation,
  addMessage,
} from "../Services/ConversationService";

import { sendToGemini } from "../Services/GeminiService";
import { Colors } from "../theme/colors";

export default function ChatScreen({ route, navigation }) {
  const { convId, firstUserMessage, modelPref } = route.params;

  const [messages, setMessages] = useState([]); // [{sender, text}]
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const flatListRef = useRef(null);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 50);
  };

  // ---------------------------------------------------
  // LOAD CONVERSATION ON MOUNT
  // ---------------------------------------------------
  useEffect(() => {
    async function init() {
      let conv = await getConversation(convId);

      if (conv) {
        setMessages(conv.messages);
        scrollToBottom();
      }

      // If coming from LandingScreen: add the first user bubble & auto-send
      if (firstUserMessage) {
        await handleUserMessage(firstUserMessage);
      }
    }

    init();
  }, []);

  useEffect(() => {
  const { firstUserMessage, firstAssistantMessage } = route.params;

  const initialMessages = [];

  if (firstUserMessage) {
    initialMessages.push({
      id: "u-init",
      sender: "user",
      text: firstUserMessage,
    });
  }

  if (firstAssistantMessage) {
    initialMessages.push({
      id: "a-init",
      sender: "assistant",
      text: firstAssistantMessage,
    });
  }

  setMessages(initialMessages);
}, []);


  // ---------------------------------------------------
  // SEND MESSAGE TO GEMINI + SAVE
  // ---------------------------------------------------
  async function handleUserMessage(text) {
    if (!text.trim()) return;

    // 1. Add user message visually
    const newMsg = {
      sender: "user",
      text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);
    scrollToBottom();

    // 2. Save user message to session storage
    await addMessage(convId, text, "user");

    // 3. Show typing animation
    setTyping(true);

    // 4. Build context for Gemini (all previous messages)
    const conv = await getConversation(convId);
    const context = conv
      ? conv.messages.map((m) => `${m.sender}: ${m.text}`).join("\n")
      : "";

    const prompt = `
The following is a conversation between a user and an AI legal assistant.

${context}

User: ${text}
Assistant: (respond with analysis)
    `;

    try {
      const response = await sendToGemini(prompt);

      const gMsg = {
        sender: "assistant",
        text: response.text || "No response from Gemini.",
        createdAt: new Date().toISOString(),
      };

      // Add to UI
      setTyping(false);
      setMessages((prev) => [...prev, gMsg]);
      scrollToBottom();

      // Save to storage
      await addMessage(convId, gMsg.text, "assistant");
    } catch (err) {
      setTyping(false);

      const errorMsg = {
        sender: "assistant",
        text: `Error: ${err.message}`,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, errorMsg]);
      scrollToBottom();

      await addMessage(convId, errorMsg.text, "assistant");
    }
  }

  // ---------------------------------------------------
  // SEND BUTTON
  // ---------------------------------------------------
  async function onSend() {
    await handleUserMessage(input);
    setInput("");
  }

  // ---------------------------------------------------
  // RENDER MESSAGE BUBBLES
  // ---------------------------------------------------
  const renderItem = ({ item }) => {
    const isUser = item.sender === "user";

    return (
      <View
        style={[
          styles.msgBubble,
          isUser ? styles.userBubble : styles.assistantBubble,
        ]}
      >
        <Text style={styles.msgText}>{item.text}</Text>
      </View>
    );
  };

  // ---------------------------------------------------
  // MAIN UI
  // ---------------------------------------------------
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* TOP BAR */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chat</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* CHAT LIST */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        onContentSizeChange={scrollToBottom}
      />

      {/* TYPING INDICATOR */}
      {typing && (
        <View style={styles.typingContainer}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={{ marginLeft: 8, color: Colors.placeholder }}>
            Assistant is typing...
          </Text>
        </View>
      )}

      {/* INPUT BAR */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type your message..."
          placeholderTextColor={Colors.placeholder}
          value={input}
          onChangeText={setInput}
          multiline
        />

        <TouchableOpacity
          style={[styles.sendButton, !input.trim() && { opacity: 0.4 }]}
          disabled={!input.trim()}
          onPress={onSend}
        >
          <Ionicons name="send" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ---------------------------------------------------
// STYLES
// ---------------------------------------------------
const styles = StyleSheet.create({
  container: {
  flex: 1,
  backgroundColor: Colors.background,
},
  header: {
    height: 60,
    backgroundColor: Colors.white,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    justifyContent: "space-between",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text,
  },
msgBubble: {
  padding: 12,
  marginVertical: 4,
  maxWidth: "80%",
  borderRadius: 18,
},
userBubble: {
  alignSelf: "flex-end",
  backgroundColor: Colors.primaryLight,
  backgroundColor: "#4F46E5",  // your primary color
  color: "#FFFFFF",  // white text
},

assistantBubble: {
  alignSelf: "flex-start",
  backgroundColor: "#E5E7EB",  // light grey
  borderWidth: 1,
  borderColor: Colors.border,
},
  msgText: {
    color: Colors.text,
    fontSize: 15,
  },
  typingContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
    marginBottom: 8,
  },
  inputRow: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    color: Colors.text,
  },
  sendButton: {
    width: 48,
    height: 48,
    backgroundColor: Colors.primary,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
});
