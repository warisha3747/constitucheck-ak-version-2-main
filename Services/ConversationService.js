// Services/ConversationService.js (ASYNC STORAGE VERSION)

import AsyncStorage from "@react-native-async-storage/async-storage";

const SESSION_CONV_KEY = "session_conversations";

/**
 * Load all conversations for the current session.
 * Returns an array:
 * [
 *   {
 *     id: "uuid",
 *     scenario: "User asked...",
 *     updatedAt: "2025-01-01T10:20:33.000Z",
 *     messages: [
 *        { sender: "user", text: "...", createdAt: "..." },
 *        { sender: "assistant", text: "...", createdAt: "..." }
 *     ]
 *   }
 * ]
 */
export async function loadSessionConversations() {
  const raw = await AsyncStorage.getItem(SESSION_CONV_KEY);
  return raw ? JSON.parse(raw) : [];
}

/** Save conversation array back to storage */
async function saveConversations(convs) {
  await AsyncStorage.setItem(SESSION_CONV_KEY, JSON.stringify(convs));
}

/**
 * Create a new conversation (first message).
 */
export async function createLocalConversation(firstMessageText) {
  const convs = await loadSessionConversations();

  const newConv = {
    id: Date.now().toString(), // simple unique ID
    scenario: firstMessageText,
    updatedAt: new Date().toISOString(),
    messages: [
      {
        sender: "user",
        text: firstMessageText,
        createdAt: new Date().toISOString(),
      },
    ],
  };

  convs.unshift(newConv);
  await saveConversations(convs);

  return newConv.id;
}

/**
 * Add message to an existing conversation
 */
export async function addMessage(convId, text, sender = "user") {
  const convs = await loadSessionConversations();
  const idx = convs.findIndex((c) => c.id === convId);
  if (idx === -1) return;

  convs[idx].messages.push({
    sender,
    text,
    createdAt: new Date().toISOString(),
  });

  convs[idx].updatedAt = new Date().toISOString();

  await saveConversations(convs);
}

/**
 * Get single conversation by ID
 */
export async function getConversation(convId) {
  const convs = await loadSessionConversations();
  return convs.find((c) => c.id === convId) || null;
}

/**
 * Return the latest conversation (most recent updatedAt)
 */
export async function getLatestConversation() {
  const convs = await loadSessionConversations();
  if (convs.length === 0) return null;
  return convs[0]; // because newest is always unshifted
}

/**
 * Count the number of conversations
 */
export async function getTotalConversations() {
  const convs = await loadSessionConversations();
  return convs.length;
}

