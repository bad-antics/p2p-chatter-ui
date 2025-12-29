import React, { useState, useEffect } from 'react';
import { Send, Smile, Plus, File, Volume2 } from 'lucide-react';
import useAppStore from '../store/appStore';

interface MessageInputProps {
  conversationId: string;
  onSendMessage: (message: string) => void;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  conversationId,
  onSendMessage,
}) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const { setTypingStatus } = useAppStore();
  const typingTimeoutRef = React.useRef<NodeJS.Timeout>();

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);

    // Set typing status
    if (!isTyping) {
      setIsTyping(true);
      setTypingStatus(conversationId, '', true);
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to mark as not typing after 3 seconds
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      setTypingStatus(conversationId, '', false);
    }, 3000);
  };

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message);
      setMessage('');
      setIsTyping(false);
      setTypingStatus(conversationId, '', false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex items-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition">
        <Plus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
      </button>

      <textarea
        value={message}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder="Type a message... (Shift+Enter for newline)"
        rows={1}
        className="flex-1 p-3 border border-gray-200 dark:border-gray-700 rounded-lg 
                   bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                   placeholder-gray-400 dark:placeholder-gray-500
                   focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   resize-none max-h-32"
      />

      <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition">
        <Smile className="w-5 h-5 text-gray-600 dark:text-gray-400" />
      </button>

      <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition">
        <File className="w-5 h-5 text-gray-600 dark:text-gray-400" />
      </button>

      <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition">
        <Volume2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
      </button>

      <button
        onClick={handleSend}
        disabled={!message.trim()}
        className="p-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 
                   rounded-lg transition text-white disabled:text-gray-500"
      >
        <Send className="w-5 h-5" />
      </button>
    </div>
  );
};

export default MessageInput;
