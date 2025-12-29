import React, { useState } from 'react';
import { MessageCircle, Users, Settings, Plus, Search, LogOut } from 'lucide-react';
import useAppStore, { Conversation, Group, Contact } from '../store/appStore';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'conversations' | 'groups' | 'contacts'>('conversations');
  const [searchQuery, setSearchQuery] = useState('');
  
  const {
    conversations,
    groups,
    contacts,
    selectedConversation,
    selectedGroup,
    setSelectedConversation,
    setSelectedGroup,
    setShowGroupCreator,
    currentUser,
    setCurrentUser,
  } = useAppStore();

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const filteredConversations = conversations.filter((c) =>
    c.contactName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredContacts = contacts.filter((c) =>
    c.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside
      className={`
        fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-900 
        border-r border-gray-200 dark:border-gray-700 transition-transform duration-200
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col
      `}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">P2P Chatter</h2>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded lg:hidden"
            >
              ✕
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg
                       bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                       placeholder-gray-400 dark:placeholder-gray-500
                       focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 px-4">
        <button
          onClick={() => setActiveTab('conversations')}
          className={`flex-1 py-3 px-2 font-medium text-sm border-b-2 transition ${
            activeTab === 'conversations'
              ? 'border-blue-500 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          <MessageCircle className="w-4 h-4 inline mr-2" />
          Chats
        </button>
        <button
          onClick={() => setActiveTab('groups')}
          className={`flex-1 py-3 px-2 font-medium text-sm border-b-2 transition ${
            activeTab === 'groups'
              ? 'border-blue-500 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          <Users className="w-4 h-4 inline mr-2" />
          Groups
        </button>
        <button
          onClick={() => setActiveTab('contacts')}
          className={`flex-1 py-3 px-2 font-medium text-sm border-b-2 transition ${
            activeTab === 'contacts'
              ? 'border-blue-500 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          <Users className="w-4 h-4 inline mr-2" />
          People
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Conversations Tab */}
        {activeTab === 'conversations' && (
          <div className="space-y-2 p-3">
            {filteredConversations.length === 0 ? (
              <p className="text-center text-gray-400 dark:text-gray-500 py-4">No conversations</p>
            ) : (
              filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv.id)}
                  className={`w-full text-left p-3 rounded-lg transition ${
                    selectedConversation === conv.id
                      ? 'bg-blue-500 text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100'
                  }`}
                >
                  <div className="font-semibold text-sm">{conv.contactName}</div>
                  <div className={`text-xs truncate ${selectedConversation === conv.id ? 'opacity-80' : 'text-gray-500 dark:text-gray-400'}`}>
                    {conv.lastMessage || 'No messages yet'}
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {/* Groups Tab */}
        {activeTab === 'groups' && (
          <div className="space-y-2 p-3">
            <button
              onClick={() => setShowGroupCreator(true)}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition text-sm font-semibold mb-2"
            >
              <Plus className="w-4 h-4" />
              New Group
            </button>

            {filteredGroups.length === 0 ? (
              <p className="text-center text-gray-400 dark:text-gray-500 py-4">No groups</p>
            ) : (
              filteredGroups.map((group) => (
                <button
                  key={group.id}
                  onClick={() => setSelectedGroup(group.id)}
                  className={`w-full text-left p-3 rounded-lg transition ${
                    selectedGroup === group.id
                      ? 'bg-blue-500 text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100'
                  }`}
                >
                  <div className="font-semibold text-sm">{group.name}</div>
                  <div className={`text-xs ${selectedGroup === group.id ? 'opacity-80' : 'text-gray-500 dark:text-gray-400'}`}>
                    {group.members} members
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <div className="space-y-2 p-3">
            {filteredContacts.length === 0 ? (
              <p className="text-center text-gray-400 dark:text-gray-500 py-4">No contacts</p>
            ) : (
              filteredContacts.map((contact) => (
                <button
                  key={contact.id}
                  className="w-full text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition text-gray-900 dark:text-gray-100"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm">{contact.displayName || contact.username}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        <span className={contact.status === 'online' ? 'text-green-500' : 'text-gray-400'}>●</span>
                        {' '}{contact.status}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* User Info Footer */}
      {currentUser && (
        <div className="border-t border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                {currentUser.username[0].toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-sm text-gray-900 dark:text-white">
                  {currentUser.username}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  <span className={currentUser.status === 'online' ? 'text-green-500' : 'text-gray-400'}>●</span>
                  {' '}{currentUser.status}
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
