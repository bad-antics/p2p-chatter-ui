import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MessageInput } from './components/MessageInput';
import { MessageItem } from './components/MessageItem';
import AuthPage from './pages/AuthPage';
import useAppStore from './store/appStore';

export const App: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const {
    currentUser,
    setCurrentUser,
    selectedConversation,
    selectedGroup,
    conversations,
    groups,
    messages,
    addMessage,
  } = useAppStore();

  // Check for existing session on mount
  useEffect(() => {
    const token = localStorage.getItem('sessionToken');
    if (token && currentUser) {
      setIsAuthenticated(true);
    }
  }, [currentUser]);

  const handleSendMessage = (content: string) => {
    if (selectedConversation) {
      const newMessage = {
        id: Math.random().toString(),
        conversationId: selectedConversation,
        senderId: currentUser?.id || '',
        content,
        timestamp: Date.now(),
        isRead: false,
        deliveryStatus: 'sent' as const,
      };
      addMessage(selectedConversation, newMessage);
    }
  };

  const getTitle = () => {
    if (selectedConversation) {
      return conversations.find(c => c.id === selectedConversation)?.contactName || 'Chat';
    }
    if (selectedGroup) {
      return groups.find(g => g.id === selectedGroup)?.name || 'Group';
    }
    return 'P2P Chatter';
  };

  const conversationMessages = selectedConversation ? messages.get(selectedConversation) || [] : [];

  // Show auth page if not authenticated
  if (!isAuthenticated || !currentUser) {
    return <AuthPage onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title={getTitle()}
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {selectedConversation || selectedGroup ? (
            <>
              {conversationMessages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500">
                  <div className="text-center">
                    <div className="text-4xl mb-2">💬</div>
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                </div>
              ) : (
                conversationMessages.map((msg) => (
                  <MessageItem
                    key={msg.id}
                    message={msg}
                    isOwn={msg.senderId === currentUser?.id}
                    senderName={
                      conversations.find(c => c.id === msg.conversationId)?.contactName || 'Unknown'
                    }
                  />
                ))
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500">
              <div className="text-center">
                <div className="text-6xl mb-4">🔐</div>
                <p className="text-lg font-semibold mb-2">End-to-End Encrypted</p>
                <p className="text-sm">Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>

        {/* Message Input */}
        {(selectedConversation || selectedGroup) && (
          <MessageInput
            conversationId={selectedConversation || selectedGroup || ''}
            onSendMessage={handleSendMessage}
          />
        )}
      </div>
    </div>
  );
};

export default App;
