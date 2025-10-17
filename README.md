# SBP Addon Promoter Admin

A Social Business Platform Addon for managing the Promoter Control in the HAHS workflows. Built with React, TypeScript, Vite, and Tailwind CSS. **Designed to work both as a standalone application and as an embeddable iframe addon.**

## Features

- **Analytics Dashboard**: Overview of medical records and statistics
- **Promoters Management**: Manage medical promoters and their case loads
- **Flow Management**: Design and manage workflow processes
- **Forms Builder**: Create and manage data collection forms
- **Medical Records (Folios)**: Comprehensive medical record management
- **Embedded Mode**: Full iframe integration with postMessage communication
- **Testing Playground**: Complete testing environment for iframe integration

## Tech Stack

- **React 18** - UI Library
- **TypeScript** - Type Safety
- **Vite** - Build Tool & Dev Server
- **Tailwind CSS v4** - Styling
- **shadcn/ui** - UI Components
- **Zustand** - State Management
- **React Router DOM** - Routing
- **i18next** - Internationalization
- **Lucide React** - Icons

## Prerequisites

- Node.js 20.x or later
- npm package manager

## Project Structure

```
sbpias-addon-promoter-admin/
├── src/                          # Main Application
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components
│   │   ├── figma/                # Figma-specific components
│   │   └── layout/               # Layout components
│   │       ├── EmbeddedLayout.tsx     # Layout for iframe mode
│   │       └── StandaloneLayout.tsx   # Layout for standalone mode
│   ├── providers/
│   │   └── AppModeProvider.tsx   # Handles embedded/standalone mode detection
│   ├── stores/                   # Zustand state management
│   │   ├── useAppStore.ts        # Global app state + embedded auth
│   │   └── useSidebarStore.ts    # Sidebar state
│   ├── views/                    # Main application views
│   ├── i18n/                     # Internationalization
│   ├── styles/                   # Global styles
│   └── App.tsx                   # Main application with conditional rendering
│
└── playground/                   # Testing Environment
    ├── src/
    │   ├── index.html            # HTML template with iframe
    │   ├── js/
    │   │   └── index.js          # postMessage communication logic
    │   └── assets/
    │       └── styles.scss       # Playground styling
    ├── webpack.config.js         # Webpack dev server config
    └── package.json              # Playground dependencies
```

## Installation & Setup

### 1. Install Main Application Dependencies

```bash
# Install main application dependencies
npm install
```

### 2. Install Playground Dependencies

```bash
# Install playground testing environment dependencies
cd playground
npm install
cd ..
```

## Development Modes

### Standalone Mode (Single Page Application - SPA)

Run the application as a normal web application with full UI:

```bash
npm run dev
```

- **URL**: http://localhost:5174/
- **Features**: Full sidebar, header, navigation, and user interface
- **Use Case**: Traditional web application usage

### Embedded Mode (iFrame Integration)

#### Option A: Test with Playground (Recommended)

**Terminal 1** - Start main application:
```bash
npm run dev
# ➜ Main App: http://localhost:5174/
```

**Terminal 2** - Start playground:
```bash
cd playground
npm run start
# ➜ Playground: http://localhost:9001/
```

**Access**: http://localhost:9001/

#### Option B: Direct iframe URL

Access the application directly in embedded mode:
```
http://localhost:5174/?jwt=<your-jwt-token>
```

#### Option C: Force embedded mode for testing

```
http://localhost:5174/?mode=embedded
```

## Embedded Mode Features

### Automatic Detection
- Detects when running inside an iframe
- Switches to embedded layout automatically
- Removes sidebar and header for clean integration

### JWT Authentication
- Accepts JWT token via URL parameter: `?jwt=<token>`
- Automatically decodes user information
- Supports authentication from parent application

### PostMessage Communication

**Messages TO iframe (Parent → Addon):**
```javascript
// Navigation
iframe.postMessage({ type: 'NAVIGATE', path: '/promoters' }, targetOrigin)

// User management
iframe.postMessage({ type: 'SET_USER', user: userData }, targetOrigin)
iframe.postMessage({ type: 'SET_TOKEN', token: jwtToken }, targetOrigin)
iframe.postMessage({ type: 'LOGOUT' }, targetOrigin)
```

**Messages FROM iframe (Addon → Parent):**
```javascript
// Status notifications
{ type: 'ADDON_READY' }
{ type: 'ROUTE_CHANGED', path: '/current-route' }
{ type: 'USER_ACTION', action: 'action-name', data: {} }
```

### Playground Testing Features

The playground provides:
- **Navigation Controls**: Direct links to all main sections
- **Test Buttons**: User update, logout, and ready message testing
- **Real-time Status**: Connection status and active route highlighting
- **Console Logging**: Detailed communication logs

**Routes Available for Testing:**
- Analytics Dashboard (`/`)
- Promoters Management (`/promoters`)
- Flow Management (`/flows`)
- Forms Builder (`/forms`)
- Medical Records - Folios (`/folios`)

## Available Scripts

### Main Application
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Playground
- `cd playground && npm run start` - Start playground testing environment
- `cd playground && npm run build` - Build playground for production

## Integration Guide

To integrate this addon into your application:

1. **Embed via iframe:**
   ```html
   <iframe
     src="https://your-domain.com/?jwt=<user-jwt-token>"
     width="100%"
     height="600px">
   </iframe>
   ```

2. **Listen for addon ready:**
   ```javascript
   window.addEventListener('message', (event) => {
     if (event.data.type === 'ADDON_READY') {
       console.log('Medical Dashboard Addon is ready!')
     }
   })
   ```

3. **Navigate programmatically:**
   ```javascript
   iframe.contentWindow.postMessage({
     type: 'NAVIGATE',
     path: '/promoters'
   }, 'https://your-domain.com')
   ```