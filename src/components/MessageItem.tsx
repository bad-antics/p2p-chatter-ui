import React from 'react';
import { Message } from '../store/appStore';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

interface MessageItemProps {
  message: Message;
  isOwn: boolean;
  senderName: string;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isOwn,
  senderName,
}) => {
  const statusIcons: { [key: string]: string } = {
    sent: '✓',
    delivered: '✓✓',
    read: '✓✓ Read',
  };

  return (
    <div className={`flex gap-3 mb-4 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      {!isOwn && (
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm flex-shrink-0">
          {senderName[0].toUpperCase()}
        </div>
      )}

      <div className={`max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}>
        {!isOwn && (
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            {senderName}
          </p>
        )}

        <div
          className={`p-3 rounded-lg ${
            isOwn
              ? 'bg-blue-500 text-white rounded-br-none'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-none'
          }`}
        >
          <p className="text-sm break-words">{message.content}</p>

          {/* Message Reactions */}
          {message.reactions && Object.keys(message.reactions).length > 0 && (
            <div className="flex gap-1 mt-2 flex-wrap">
              {Object.entries(message.reactions).map(([emoji, count]) => (
                <span
                  key={emoji}
                  className="bg-opacity-30 bg-gray-300 dark:bg-gray-600 px-2 py-1 rounded text-xs font-semibold"
                >
                  {emoji} {count}
                </span>
              ))}
            </div>
          )}
        </div>

        <div
          className={`flex items-center gap-2 mt-1 text-xs ${
            isOwn ? 'justify-end' : 'justify-start'
          } text-gray-500 dark:text-gray-400`}
        >
          <span>{dayjs(message.timestamp).fromNow()}</span>
          {isOwn && <span>{statusIcons[message.deliveryStatus]}</span>}
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
