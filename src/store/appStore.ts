import { create } from 'zustand';

export interface User {
  id: string;
  username: string;
  status: 'online' | 'offline' | 'idle';
  publicKey: string;
  profilePicture?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  timestamp: number;
  isRead: boolean;
  deliveryStatus: 'sent' | 'delivered' | 'read';
  reactions?: { [emoji: string]: number };
  parentMessageId?: string;
}

export interface Conversation {
  id: string;
  contactId: string;
  contactName: string;
  lastMessage?: string;
  lastMessageTime?: number;
  unreadCount: number;
  profilePicture?: string;
}

export interface Contact {
  id: string;
  username: string;
  publicKey: string;
  displayName?: string;
  profilePicture?: string;
  status: 'online' | 'offline' | 'idle';
  verified: boolean;
  addedAt: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  members: number;
  profilePicture?: string;
  createdAt: string;
  role: 'admin' | 'member' | 'moderator';
}

interface AppStore {
  // Auth
  currentUser: User | null;
  isLoggedIn: boolean;
  setCurrentUser: (user: User | null) => void;

  // Conversations
  conversations: Conversation[];
  selectedConversation: string | null;
  setSelectedConversation: (id: string | null) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;

  // Messages
  messages: Map<string, Message[]>;
  addMessage: (conversationId: string, message: Message) => void;
  getMessages: (conversationId: string) => Message[];
  updateMessageStatus: (messageId: string, status: 'sent' | 'delivered' | 'read') => void;
  addReaction: (messageId: string, emoji: string) => void;

  // Contacts
  contacts: Contact[];
  addContact: (contact: Contact) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  removeContact: (id: string) => void;
  getContact: (id: string) => Contact | undefined;

  // Groups
  groups: Group[];
  selectedGroup: string | null;
  setSelectedGroup: (id: string | null) => void;
  addGroup: (group: Group) => void;
  updateGroup: (id: string, updates: Partial<Group>) => void;

  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  showGroupCreator: boolean;
  setShowGroupCreator: (show: boolean) => void;
  showSettings: boolean;
  setShowSettings: (show: boolean) => void;

  // Typing Indicators
  typingUsers: Map<string, string[]>; // conversationId -> [userIds]
  setTypingStatus: (conversationId: string, userId: string, isTyping: boolean) => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  // Auth
  currentUser: null,
  isLoggedIn: false,
  setCurrentUser: (user) => set({ currentUser: user, isLoggedIn: !!user }),

  // Conversations
  conversations: [],
  selectedConversation: null,
  setSelectedConversation: (id) => set({ selectedConversation: id }),
  addConversation: (conversation) =>
    set((state) => ({
      conversations: [conversation, ...state.conversations],
    })),
  updateConversation: (id, updates) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })),

  // Messages
  messages: new Map(),
  addMessage: (conversationId, message) =>
    set((state) => {
      const conversationMessages = state.messages.get(conversationId) || [];
      state.messages.set(conversationId, [...conversationMessages, message]);
      return { messages: state.messages };
    }),
  getMessages: (conversationId) => get().messages.get(conversationId) || [],
  updateMessageStatus: (messageId, status) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      newMessages.forEach((messages) => {
        const msg = messages.find((m) => m.id === messageId);
        if (msg) msg.deliveryStatus = status;
      });
      return { messages: newMessages };
    }),
  addReaction: (messageId, emoji) =>
    set((state) => {
      const newMessages = new Map(state.messages);
      newMessages.forEach((messages) => {
        const msg = messages.find((m) => m.id === messageId);
        if (msg) {
          msg.reactions = msg.reactions || {};
          msg.reactions[emoji] = (msg.reactions[emoji] || 0) + 1;
        }
      });
      return { messages: newMessages };
    }),

  // Contacts
  contacts: [],
  addContact: (contact) =>
    set((state) => ({
      contacts: [contact, ...state.contacts],
    })),
  updateContact: (id, updates) =>
    set((state) => ({
      contacts: state.contacts.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })),
  removeContact: (id) =>
    set((state) => ({
      contacts: state.contacts.filter((c) => c.id !== id),
    })),
  getContact: (id) => get().contacts.find((c) => c.id === id),

  // Groups
  groups: [],
  selectedGroup: null,
  setSelectedGroup: (id) => set({ selectedGroup: id }),
  addGroup: (group) =>
    set((state) => ({
      groups: [group, ...state.groups],
    })),
  updateGroup: (id, updates) =>
    set((state) => ({
      groups: state.groups.map((g) =>
        g.id === id ? { ...g, ...updates } : g
      ),
    })),

  // UI State
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  showGroupCreator: false,
  setShowGroupCreator: (show) => set({ showGroupCreator: show }),
  showSettings: false,
  setShowSettings: (show) => set({ showSettings: show }),

  // Typing Indicators
  typingUsers: new Map(),
  setTypingStatus: (conversationId, userId, isTyping) =>
    set((state) => {
      const newTyping = new Map(state.typingUsers);
      const users = newTyping.get(conversationId) || [];
      
      if (isTyping && !users.includes(userId)) {
        newTyping.set(conversationId, [...users, userId]);
      } else if (!isTyping) {
        newTyping.set(conversationId, users.filter((u) => u !== userId));
      }
      
      return { typingUsers: newTyping };
    }),
}));

export default useAppStore;
