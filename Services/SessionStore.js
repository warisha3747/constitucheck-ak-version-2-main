// src/Services/SessionStore.js
/**
 * Session-only conversation storage.
 * Lives in memory. Cleared on logout.
 */

export const SessionStore = {
  conversations: [],

  addConversation(entry) {
    // entry: { id, scenario, response, updatedAt }
    this.conversations.unshift(entry);
  },

  getAll() {
    return this.conversations;
  },

  getTotal() {
    return this.conversations.length;
  },

  getLatest() {
    return this.conversations.length > 0 ? this.conversations[0] : null;
  },

  clear() {
    this.conversations = [];
  },
};
