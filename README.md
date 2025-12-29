# P2P Chatter Web UI

Modern React-based web interface for P2P Chatter - End-to-end encrypted peer-to-peer messaging.

## Features

- **Real-time Messaging** - Instant message delivery with delivery status tracking
- **Group Chats** - Create and manage group conversations
- **Message Reactions** - React to messages with emojis
- **Typing Indicators** - See when others are typing
- **File Sharing** - Share encrypted files with contacts
- **Dark Mode** - Native dark theme support
- **Responsive Design** - Works on desktop, tablet, and mobile
- **E2E Encryption** - All messages encrypted end-to-end

## Tech Stack

- **Framework**: React 18 with TypeScript
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Date Handling**: Day.js
- **HTTP Client**: Axios
- **Real-time**: Socket.io

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
# or
yarn install
```

### Development

```bash
npm run dev
# or
yarn dev
```

Server runs on `http://localhost:3000`

### Build

```bash
npm run build
# or
yarn build
```

## Architecture

### Directory Structure

```
src/
├── components/      # Reusable React components
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── MessageInput.tsx
│   └── MessageItem.tsx
├── pages/          # Page components
├── store/          # Zustand state management
│   └── appStore.ts
├── api/            # API integration
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
├── App.tsx         # Main app component
├── main.tsx        # Entry point
└── index.css       # Global styles
```

### State Management

Using Zustand for global state:

- **Auth**: Current user, login status
- **Conversations**: Chat threads and messages
- **Contacts**: Friend list and contact info
- **Groups**: Group chat management
- **UI**: Sidebar, modals, theme

### Component Hierarchy

```
App
├── Header
├── Sidebar
│   ├── ConversationList
│   ├── GroupList
│   └── ContactList
└── Main Content Area
    ├── MessageList
    │   └── MessageItem (x N)
    └── MessageInput
```

## API Integration

Connects to P2P Chatter backend at `/api`:

- `GET /api/conversations` - List conversations
- `GET /api/conversations/:id/messages` - Get messages
- `POST /api/messages` - Send message
- `GET /api/contacts` - List contacts
- `POST /api/groups` - Create group
- `POST /api/reactions` - Add message reaction

## Features Breakdown

### Messaging

- Direct one-to-one messaging
- Group messaging with multiple participants
- Message threading (replies)
- Edit and delete messages
- Message search

### User Presence

- Online/offline status
- Typing indicators
- Read receipts
- Last seen timestamp

### Media Sharing

- File uploads with encryption
- Image preview
- Audio/video message support
- File expiration management

### Security

- ECDH key exchange
- AES-256-GCM encryption
- Dual-layer packet encryption
- Signature verification
- Perfect forward secrecy

## Dark Mode

Toggle dark mode with the sun/moon icon in the header. Settings persist in localStorage.

## Performance

- Virtual scrolling for large message lists
- Lazy loading of images
- Message pagination
- Optimized re-renders with Zustand
- CSS-in-JS minification

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Configuration

Create `.env.local`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000
VITE_ENCRYPTION_ENABLED=true
```

## Contributing

Contributions welcome! Please follow the existing code style and add tests for new features.

## License

MIT - See LICENSE file for details

## Attribution

Created by antX (bad-antics) as part of the P2P Chatter ecosystem.

## Related Projects

- [P2P Chatter](https://github.com/bad-antics/p2p-chatter) - Core messaging backend
- [Packet Cypher Action](https://github.com/bad-antics/Packet-Cypher-Action) - Packet encryption library
