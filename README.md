# 🤖 Squib AI - Intelligent AI Assistant

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19.2.3-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2D3748?style=for-the-badge&logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12.0-FF0055?style=for-the-badge&logo=framer)

**A premium AI-powered assistant featuring intelligent conversations, document generation, presentation creation, and RAG-based document Q&A — all wrapped in a stunning Cyber-Minimalist UI with Dark/Light mode support.**

[Getting Started](#-getting-started) • [Features](#-features) • [Architecture](#-architecture) • [API Reference](#-api-reference) • [Workflow](#-application-workflow)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Design System](#-design-system)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Architecture](#-architecture)
- [Application Workflow](#-application-workflow)
- [API Reference](#-api-reference)
- [Database Schema](#-database-schema)
- [Components](#-components)
- [State Management](#-state-management)
- [Styling & Animations](#-styling--animations)
- [Theme System](#-theme-system)
- [Configuration](#-configuration)
- [Scripts](#-scripts)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**Squib AI** is a full-stack AI assistant application built with Next.js 16 and React 19. It leverages Google's Gemini AI models to provide:

- **Conversational AI** - Natural language chat with streaming responses
- **Document Generation** - Create reports, notes, summaries, and outlines
- **Presentation Builder** - Generate professional slide decks with visual previews
- **AI Pod (RAG)** - Upload documents and ask questions using Retrieval-Augmented Generation

The application features a modern **Cyber-Minimalist UI** with Bento Grid layouts, glassmorphism effects, smooth Framer Motion animations, **Dark/Light mode toggle**, persistent database storage via Prisma, and a responsive collapsible sidebar navigation.

---

## ✨ Features

### 🗨️ AI Chat
- Real-time streaming responses from Google Gemini
- Persistent chat history with database storage
- Multiple chat sessions support
- Markdown rendering with syntax highlighting
- Copy-to-clipboard functionality
- Automatic model fallback (tries multiple Gemini models)

### 📊 Presentation Generator
- Generate professional slide outlines from any topic
- Visual slide preview with multiple layouts:
  - Title slides
  - Content/Bullets slides
  - Two-column layouts
  - Conclusion slides
- Speaker notes generation
- Downloadable HTML presentations
- Fullscreen presentation mode

### 📄 Document Generator
- Four document types:
  - **Report** - Formal structured documents with executive summary
  - **Notes** - Study notes with key concepts and takeaways
  - **Summary** - Concise overviews with highlights
  - **Outline** - Detailed hierarchical structures
- Three length options: Short (300-500), Medium (700-1000), Long (1500-2000 words)
- Markdown export support
- Database persistence for history

### 🧠 AI Pod (RAG System)
- Upload multiple document formats:
  - PDF files
  - Word documents (DOCX, DOC)
  - Excel spreadsheets (XLSX, XLS)
  - Plain text files (TXT)
- Intelligent text chunking for optimal retrieval
- Context-aware Q&A over uploaded documents
- File size limit: 10MB per file
- Real-time processing status indicators

### 🎨 Cyber-Minimalist UI/UX
- **Bento Grid Layout** - Modern asymmetric card grid with hero, wide, and tall cards
- **Glassmorphism 2.0** - Blur effects with cyan/violet glow accents
- **Terminal Cards** - Retro terminal aesthetic with typing animations
- **Magnetic Hover Effects** - Icons that follow cursor movement
- **Custom Cursor Tracker** - Radial glow that follows mouse
- **Smooth Page Transitions** - Framer Motion enter/exit animations
- **Collapsible Cyber Sidebar** - Responsive navigation with tooltips

### 🌗 Dark/Light Mode
- **Seamless Theme Toggle** - Animated switch with spring physics
- **Persistent Preferences** - Stored in localStorage
- **System Detection** - Respects OS color scheme preference
- **No Flash on Load** - Inline script prevents theme flash
- **Blueprint Light Mode** - Clean architectural style with dot patterns
- **Cyber Dark Mode** - Neon accents with glassmorphism

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 16** | Full-stack React framework with App Router |
| **React 19** | UI component library with new React Compiler |
| **TypeScript 5** | Type-safe JavaScript |
| **Tailwind CSS 4** | Utility-first CSS framework with CSS-based config |
| **Framer Motion 12** | Animation library for React |
| **Zustand** | Lightweight state management |
| **Lucide React** | Beautiful icon library |

### Backend
| Technology | Purpose |
|------------|---------|
| **Next.js API Routes** | Serverless API endpoints |
| **Google Gemini AI** | Large language model provider |
| **Prisma** | Type-safe ORM for database |
| **SQLite/PostgreSQL** | Database (SQLite for dev, PostgreSQL for prod) |

### Document Processing
| Library | Purpose |
|---------|---------|
| **pdf-parse** | PDF text extraction |
| **mammoth** | Word document parsing |
| **xlsx** | Excel file processing |

---

## 🎨 Design System

### Cyber-Minimalist Theme

The UI follows a **Cyber-Minimalist** design philosophy inspired by modern architectural blueprints and cyberpunk aesthetics.

#### Color Palette

**Dark Mode (Default)**
| Color | Hex | Usage |
|-------|-----|-------|
| Base Background | `#08090A` | Main app background |
| Surface | `#0D0E10` | Card backgrounds |
| Elevated | `#121316` | Hover states |
| Cyan Accent | `#06B6D4` | Primary interactive elements |
| Violet Accent | `#7C3AED` | Secondary accent, gradients |
| Text Primary | `#F5F5F5` | Headings, important text |
| Text Secondary | `#A1A1AA` | Body text |
| Text Muted | `#71717A` | Placeholders, captions |

**Light Mode (Blueprint Style)**
| Color | Hex | Usage |
|-------|-----|-------|
| Base Background | `#FAFAFA` | Main app background |
| Surface | `#FFFFFF` | Card backgrounds |
| Royal Cyan | `#0891B2` | Primary accent (no glow) |
| Deep Violet | `#6D28D9` | Secondary accent |
| Text Primary | `#0F172A` | Headings (Slate 900) |
| Text Secondary | `#475569` | Body text |
| Border | `#E2E8F0` | Card borders |

#### Component Library

| Component | Description |
|-----------|-------------|
| `BentoGrid` | Asymmetric grid layout with hero/wide/tall cells |
| `BentoCard` | Glass cards with hover glow effects |
| `TerminalCard` | Retro terminal aesthetic with typing cursor |
| `CyberSidebar` | Collapsible navigation with tooltips |
| `GlassCard` | Blur + border-glow cards |
| `ThemeToggle` | Animated dark/light switch with spring physics |
| `CursorTracker` | Radial glow following mouse position |
| `Magnetic` | Icons that attract toward cursor |

#### CSS Variables

All design tokens are exposed as CSS variables in `globals.css`:

```css
:root, .dark {
  --bg-base: #08090A;
  --accent-primary: #06B6D4;
  --accent-secondary: #7C3AED;
  --glow-cyan: rgba(6, 182, 212, 0.4);
  /* ... */
}

.light {
  --bg-base: #FAFAFA;
  --accent-primary: #0891B2;
  /* ... */
}
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** (with npm or yarn)
- **Google Gemini API Key** - [Get one here](https://aistudio.google.com/apikey)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/squib-ai.git
   cd squib-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Create .env.local file
   cp .env.example .env.local
   ```
   
   Add your configuration:
   ```env
   # Required: Google Gemini API Key
   GOOGLE_GEMINI_API_KEY=your_api_key_here
   
   # Database URL (SQLite for development)
   DATABASE_URL="file:./dev.db"
   ```

4. **Initialize the database**
   ```bash
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open in browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
squib-ai/
├── prisma/
│   └── schema.prisma          # Database schema definition
├── public/
│   ├── favicon.svg            # App favicon (SVG)
│   └── favicon.png            # App favicon (PNG fallback)
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── globals.css         # Global styles + CSS variables + theme
│   │   ├── layout.tsx          # Root layout with ThemeProvider
│   │   ├── page.tsx            # Home page (Dashboard)
│   │   ├── ai-pod/
│   │   │   └── page.tsx        # AI Pod page
│   │   ├── api/                # API Routes
│   │   │   ├── ai-pod/
│   │   │   │   └── route.ts    # AI Pod Q&A endpoint
│   │   │   ├── chat/
│   │   │   │   └── route.ts    # Chat streaming endpoint
│   │   │   ├── db/             # Database CRUD endpoints
│   │   │   │   ├── files/      # AI Pod files
│   │   │   │   ├── generations/ # Document/Presentation generations
│   │   │   │   ├── sessions/   # Chat sessions
│   │   │   │   ├── stats/      # Analytics
│   │   │   │   └── user/       # User management
│   │   │   ├── documents/
│   │   │   │   └── route.ts    # Document generation
│   │   │   ├── parse/
│   │   │   │   └── route.ts    # File parsing for AI Pod
│   │   │   └── presentations/
│   │   │       └── route.ts    # Presentation generation
│   │   ├── chat/
│   │   │   └── page.tsx        # Chat interface page
│   │   ├── documents/
│   │   │   └── page.tsx        # Document generator page
│   │   ├── presentations/
│   │   │   └── page.tsx        # Presentation generator page
│   │   └── settings/
│   │       └── page.tsx        # User settings page
│   ├── components/
│   │   ├── ai-pod/
│   │   │   ├── AIPodChat.tsx   # AI Pod chat interface
│   │   │   ├── FileUpload.tsx  # Drag & drop file upload
│   │   │   └── index.ts        # Barrel export
│   │   ├── chat/
│   │   │   ├── ChatHistory.tsx # Chat session list
│   │   │   ├── ChatInterface.tsx # Main chat component
│   │   │   └── index.ts        # Barrel export
│   │   ├── dashboard/
│   │   │   ├── HeroDashboard.tsx # Landing dashboard with Bento Grid
│   │   │   └── index.ts        # Barrel export
│   │   ├── generators/
│   │   │   ├── DocumentGenerator.tsx
│   │   │   ├── PresentationGenerator.tsx
│   │   │   └── index.ts        # Barrel export
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── MainLayout.tsx  # Theme-aware main layout
│   │   │   ├── Sidebar.tsx     # Legacy sidebar
│   │   │   └── index.ts        # Barrel export
│   │   └── ui/                 # Reusable UI components
│   │       ├── AnimatedText.tsx    # Text animations
│   │       ├── BentoGrid.tsx       # Bento grid layout system
│   │       ├── Button.tsx          # Button variants
│   │       ├── CursorTracker.tsx   # Mouse glow effect
│   │       ├── CyberSidebar.tsx    # Cyber-minimalist sidebar
│   │       ├── GlassCard.tsx       # Glassmorphism cards
│   │       ├── Input.tsx           # Form inputs
│   │       ├── Magnetic.tsx        # Magnetic hover effect
│   │       ├── TerminalCard.tsx    # Terminal aesthetic cards
│   │       ├── ThemeToggle.tsx     # Dark/Light mode toggle
│   │       └── index.ts            # Barrel export
│   └── lib/
│       ├── constants.ts        # App configuration
│       ├── db.ts               # Prisma client singleton
│       ├── db-hooks.ts         # React hooks for database
│       ├── gemini.ts           # Gemini AI service
│       ├── motion-variants.ts  # Framer Motion animations
│       ├── store.ts            # Zustand global store
│       ├── theme-context.tsx   # Theme provider + useTheme hook
│       ├── types.ts            # TypeScript definitions
│       ├── utils.ts            # Utility functions (cn, etc.)
│       └── services/
│           ├── aipod.service.ts
│           ├── chat.service.ts
│           ├── generation.service.ts
│           ├── user.service.ts
│           └── index.ts        # Barrel export
├── .env.local                  # Environment variables
├── eslint.config.mjs           # ESLint configuration
├── next.config.ts              # Next.js configuration
├── package.json
├── postcss.config.mjs          # PostCSS configuration (Tailwind v4)
└── tsconfig.json               # TypeScript configuration
```

---

## 🏗 Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                           CLIENT (Browser)                          │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │   Chat UI   │  │   AI Pod    │  │  Documents  │  │Presentations│ │
│  │  Component  │  │  Component  │  │  Generator  │  │  Generator  │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘ │
│         │                │                │                │        │
│         └────────────────┼────────────────┼────────────────┘        │
│                          │                │                         │
│  ┌───────────────────────┴────────────────┴───────────────────────┐ │
│  │                      Zustand Store                              │ │
│  │  (Global State: Sessions, Files, UI State, Preferences)        │ │
│  └───────────────────────┬────────────────────────────────────────┘ │
│                          │                                          │
│  ┌───────────────────────┴────────────────────────────────────────┐ │
│  │                    Database Hooks (db-hooks.ts)                 │ │
│  │  (useChatSessions, useMessages, useGenerations, useAIPodFiles)  │ │
│  └───────────────────────┬────────────────────────────────────────┘ │
└──────────────────────────┼──────────────────────────────────────────┘
                           │ HTTP/SSE
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        NEXT.JS API ROUTES                           │
├─────────────────────────────────────────────────────────────────────┤
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────────┐ │
│  │ /api/chat  │  │ /api/ai-pod│  │/api/documents│ │/api/presentations│
│  │ (Stream)   │  │  (Stream)  │  │   (JSON)   │  │    (JSON)      │ │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘  └───────┬────────┘ │
│        │               │               │                 │          │
│        └───────────────┴───────────────┴─────────────────┘          │
│                               │                                     │
│  ┌────────────────────────────┴─────────────────────────────────┐   │
│  │                      Gemini Service (gemini.ts)               │   │
│  │  • Model Fallback Logic (gemini-2.5-flash → gemini-2.0-flash) │   │
│  │  • Retry with Exponential Backoff                             │   │
│  │  • Streaming Response Handler                                  │   │
│  └────────────────────────────┬─────────────────────────────────┘   │
│                               │                                     │
│  ┌────────────────────────────┴─────────────────────────────────┐   │
│  │                    /api/db/* (CRUD Routes)                    │   │
│  │  • /sessions, /messages, /files, /generations, /stats         │   │
│  └────────────────────────────┬─────────────────────────────────┘   │
│                               │                                     │
│  ┌────────────────────────────┴─────────────────────────────────┐   │
│  │                   Services Layer (services/)                  │   │
│  │  • chatService • aipodService • generationService • userService│  │
│  └────────────────────────────┬─────────────────────────────────┘   │
└───────────────────────────────┼─────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          PRISMA ORM                                 │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │                    db.ts (Singleton Client)                     ││
│  └─────────────────────────────────────────────────────────────────┘│
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       DATABASE (SQLite/PostgreSQL)                   │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────┐ ┌──────────────┐ ┌─────────────┐ ┌───────────────────┐ │
│  │  User   │ │ ChatSession  │ │   Message   │ │    AIPodFile      │ │
│  └─────────┘ └──────────────┘ └─────────────┘ └───────────────────┘ │
│  ┌───────────────┐ ┌───────────────┐ ┌─────────────────────────────┐│
│  │ UserSettings  │ │  Generation   │ │       AIPodChunk            ││
│  └───────────────┘ └───────────────┘ └─────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                              │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │                   Google Gemini AI API                          ││
│  │  Models: gemini-2.5-flash, gemini-2.0-flash, gemini-pro-latest  ││
│  └─────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Application Workflow

### 1. Chat Flow

```
User Input → ChatInterface Component
                    │
                    ▼
            Create/Get Session (db-hooks)
                    │
                    ▼
            Save User Message to DB
                    │
                    ▼
            POST /api/chat (with message + history)
                    │
                    ▼
            Gemini Service (tryGenerateContent)
                    │
                    ├── Try gemini-2.5-flash
                    │         │
                    │         ▼ (if rate limited)
                    ├── Try gemini-2.0-flash
                    │         │
                    │         ▼ (if rate limited)
                    └── Try gemini-2.0-flash-lite...
                    │
                    ▼
            Stream Response (Server-Sent Events)
                    │
                    ▼
            Real-time UI Update
                    │
                    ▼
            Save Assistant Message to DB
```

### 2. AI Pod (RAG) Flow

```
File Upload → FileUpload Component
                    │
                    ▼
            POST /api/parse (FormData)
                    │
                    ▼
            ┌───────────────────────────────┐
            │     Document Parsing          │
            │  • PDF → pdf-parse            │
            │  • DOCX → mammoth             │
            │  • XLSX → xlsx library        │
            │  • TXT → direct read          │
            └───────────────────────────────┘
                    │
                    ▼
            Text Chunking (1000 chars, 200 overlap)
                    │
                    ▼
            Store in Zustand + Optional DB
                    │
                    ▼
User Question → AIPodChat Component
                    │
                    ▼
            POST /api/ai-pod
            {query, documentChunks, history}
                    │
                    ▼
            Build Context Prompt (~30k chars max)
            ┌─────────────────────────────────────┐
            │ System Prompt + Document Context +  │
            │ Conversation History + User Query   │
            └─────────────────────────────────────┘
                    │
                    ▼
            Gemini Generate with Streaming
                    │
                    ▼
            Stream Response to UI
```

### 3. Document Generation Flow

```
User Input (Topic, Type, Length) → DocumentGenerator
                    │
                    ▼
            POST /api/documents
            {type, topic, length}
                    │
                    ▼
            Build Structured Prompt
            ┌─────────────────────────────────────┐
            │ Type Instructions (report/notes/   │
            │ summary/outline) + Length Guide    │
            └─────────────────────────────────────┘
                    │
                    ▼
            Gemini Generate Content
                    │
                    ▼
            Return Markdown Content
                    │
                    ▼
            Display + Save to DB (generations table)
                    │
                    ▼
            Download as .md file (optional)
```

### 4. Presentation Generation Flow

```
User Input (Topic, Slides, Style) → PresentationGenerator
                    │
                    ▼
            POST /api/presentations
            {topic, slideCount, style}
                    │
                    ▼
            Build JSON Schema Prompt
            ┌─────────────────────────────────────┐
            │ Request structured JSON array with  │
            │ slideNumber, title, subtitle,       │
            │ bullets, speakerNotes, layout       │
            └─────────────────────────────────────┘
                    │
                    ▼
            Gemini Generate + Parse JSON
                    │
                    ▼
            Validate/Fallback Slides Structure
                    │
                    ▼
            Return Presentation Object
                    │
                    ▼
            Visual Slide Preview UI
                    │
                    ▼
            Save to DB + Download HTML (optional)
```

---

## 📡 API Reference

### Chat API

#### `POST /api/chat`
Stream chat responses from Gemini AI.

**Request Body:**
```json
{
  "message": "Hello, how are you?",
  "history": [
    { "role": "user", "content": "Previous message" },
    { "role": "assistant", "content": "Previous response" }
  ]
}
```

**Response:** Server-Sent Events stream
```
data: {"text": "Hello"}
data: {"text": "! I'm"}
data: {"text": " doing great"}
data: [DONE]
```

---

### AI Pod API

#### `POST /api/ai-pod`
Query documents using RAG.

**Request Body:**
```json
{
  "query": "What is the main topic?",
  "documentChunks": ["chunk1 text...", "chunk2 text..."],
  "history": []
}
```

**Response:** Server-Sent Events stream

---

### Document API

#### `POST /api/documents`
Generate documents.

**Request Body:**
```json
{
  "type": "report",
  "topic": "Climate Change",
  "length": "medium"
}
```

**Response:**
```json
{
  "success": true,
  "document": {
    "type": "report",
    "topic": "Climate Change",
    "length": "medium",
    "content": "# Climate Change Report\n\n...",
    "createdAt": "2026-02-07T..."
  }
}
```

---

### Presentation API

#### `POST /api/presentations`
Generate slide presentations.

**Request Body:**
```json
{
  "topic": "Introduction to AI",
  "slideCount": 8,
  "style": "Professional and modern"
}
```

**Response:**
```json
{
  "success": true,
  "presentation": {
    "topic": "Introduction to AI",
    "slideCount": 8,
    "slides": [
      {
        "slideNumber": 1,
        "title": "Introduction to AI",
        "subtitle": "The Future of Technology",
        "bullets": [],
        "speakerNotes": "Welcome everyone...",
        "layout": "title"
      }
    ]
  }
}
```

---

### File Parse API

#### `POST /api/parse`
Parse uploaded documents for AI Pod.

**Request:** `multipart/form-data` with `file` field

**Response:**
```json
{
  "success": true,
  "file": {
    "filename": "document.pdf",
    "fileType": "pdf",
    "content": "Full extracted text...",
    "chunks": ["chunk1...", "chunk2..."],
    "stats": {
      "totalCharacters": 5000,
      "totalChunks": 6
    }
  }
}
```

---

### Database APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/db/sessions` | GET | List chat sessions |
| `/api/db/sessions` | POST | Create new session |
| `/api/db/sessions/[id]` | GET | Get session details |
| `/api/db/sessions/[id]` | DELETE | Delete session |
| `/api/db/sessions/[id]/messages` | GET | Get session messages |
| `/api/db/sessions/[id]/messages` | POST | Add message |
| `/api/db/files` | GET | List AI Pod files |
| `/api/db/files` | POST | Save uploaded file |
| `/api/db/files/chunks` | GET | Get file chunks |
| `/api/db/generations` | GET | List generations |
| `/api/db/generations` | POST | Save generation |
| `/api/db/stats` | GET | Get analytics |
| `/api/db/user` | GET/PATCH | User profile |
| `/api/db/user/settings` | GET/PATCH | User settings |

---

## 🗄 Database Schema

```prisma
// User Management
model User {
  id        String   @id @default(uuid())
  name      String?
  email     String   @unique
  avatarUrl String?
  
  chatSessions ChatSession[]
  aiPodFiles   AIPodFile[]
  generations  Generation[]
  settings     UserSettings?
}

model UserSettings {
  userId            String  @unique
  theme             String  @default("dark")     // dark | light | system
  fontSize          String  @default("medium")   // small | medium | large
  animationsEnabled Boolean @default(true)
  soundEnabled      Boolean @default(false)
}

// Chat System
model ChatSession {
  id       String    @id
  userId   String
  mode     String    @default("chat")  // chat | presentation | document | aipod
  title    String    @default("New Chat")
  isActive Boolean   @default(true)
  messages Message[]
}

model Message {
  id        String @id
  sessionId String
  role      String // user | assistant | system
  content   String
  metadata  String? // JSON
}

// AI Pod - Document Processing
model AIPodFile {
  id       String @id
  userId   String
  filename String
  fileType String // pdf | docx | xlsx | txt
  fileSize Int
  status   String @default("processing") // processing | ready | error
  chunks   AIPodChunk[]
}

model AIPodChunk {
  id         String  @id
  fileId     String
  content    String
  chunkIndex Int
  embedding  String? // Vector embeddings (JSON)
  tokenCount Int?
}

// Document & Presentation Storage
model Generation {
  id          String @id
  userId      String
  type        String // ppt | doc | summary | notes | report | outline
  title       String?
  inputPrompt String
  output      String
  metadata    String?
  status      String @default("completed")
}
```

---

## 🧩 Components

### UI Components (`src/components/ui/`)

| Component | Description |
|-----------|-------------|
| `BentoGrid` | Asymmetric grid layout system |
| `BentoCard` | Glass cards with glow effects for Bento layout |
| `TerminalCard` | Retro terminal aesthetic with typing cursor |
| `CyberSidebar` | Collapsible navigation with tooltips |
| `GlassCard` | Glassmorphism card with blur effect |
| `Button` | Animated button with glow variants |
| `Input` | Styled input field with label |
| `Textarea` | Multi-line text input |
| `AnimatedText` | Text with reveal animations |
| `GradientText` | Animated gradient text |
| `CursorTracker` | Custom cursor glow effect (dark mode) |
| `Magnetic` | Magnetic hover effect wrapper |
| `ThemeToggle` | Dark/Light mode switch |

### Feature Components

| Component | Location | Description |
|-----------|----------|-------------|
| `ChatInterface` | `chat/` | Full chat UI with streaming |
| `ChatHistory` | `chat/` | Session list sidebar |
| `AIPodChat` | `ai-pod/` | RAG Q&A interface |
| `FileUpload` | `ai-pod/` | Drag-drop file uploader |
| `DocumentGenerator` | `generators/` | Document creation UI |
| `PresentationGenerator` | `generators/` | Slide builder UI |
| `HeroDashboard` | `dashboard/` | Landing page with Bento Grid |
| `CyberSidebar` | `ui/` | Cyber-minimalist navigation |
| `MainLayout` | `layout/` | Theme-aware page wrapper |

---

## 🗃 State Management

### Zustand Store (`src/lib/store.ts`)

```typescript
interface AppState {
  // Sidebar
  sidebarExpanded: boolean;
  toggleSidebar: () => void;
  
  // Navigation
  activeSection: NavItemId;
  setActiveSection: (section: NavItemId) => void;
  
  // AI Pod
  aiPodActive: boolean;
  uploadedFiles: UploadedFile[];
  addUploadedFile: (file: UploadedFile) => void;
  removeUploadedFile: (fileId: string) => void;
  clearUploadedFiles: () => void;
  
  // Chat
  chatSessions: ChatSession[];
  currentChatId: string | null;
  addChatSession: (session: ChatSession) => void;
  addMessage: (chatId: string, message: Message) => void;
  
  // Documents & Presentations
  documents: GeneratedDocument[];
  presentations: Presentation[];
}
```

### Database Hooks (`src/lib/db-hooks.ts`)

| Hook | Purpose |
|------|---------|
| `useUser()` | Current user data |
| `useSettings()` | User preferences |
| `useChatSessions(mode?)` | Chat sessions list |
| `useMessages(sessionId)` | Messages for a session |
| `useAIPodFiles()` | Uploaded documents |
| `useGenerations(type?)` | Document/presentation history |
| `useStats()` | Analytics data |

---

## 🎨 Styling & Animations

### Animation Variants (`src/lib/motion-variants.ts`)

| Variant | Effect |
|---------|--------|
| `fadeVariants` | Simple fade in/out |
| `slideUpVariants` | Slide up with blur |
| `scaleVariants` | Scale on hover/tap |
| `staggerContainerVariants` | Stagger children |
| `messageVariants` | Chat bubble animations |
| `glowPulseVariants` | Pulsing glow effect |
| `sidebarVariants` | Sidebar collapse |
| `magneticVariants` | Magnetic hover |
| `pageTransitionVariants` | Page enter/exit |
| `bentoCardVariants` | Bento card hover effects |

---

## 🌗 Theme System

### Overview

Squib AI features a comprehensive dark/light mode system with:

- **Class-based theming** using Tailwind CSS 4's `@variant dark` directive
- **React Context API** for state management (`ThemeProvider`)
- **localStorage persistence** to remember user preference
- **System preference detection** via `prefers-color-scheme`
- **Flash prevention** with inline script in `<head>`

### Usage

```tsx
import { useTheme } from '@/lib/theme-context';

function MyComponent() {
  const { theme, resolvedTheme, setTheme, toggleTheme, mounted } = useTheme();
  
  // theme: 'light' | 'dark' | 'system'
  // resolvedTheme: 'light' | 'dark' (actual computed value)
  // mounted: boolean (prevents hydration mismatch)
  
  if (!mounted) return null; // Prevent hydration issues
  
  return (
    <button onClick={toggleTheme}>
      Current: {resolvedTheme}
    </button>
  );
}
```

### Theme Toggle Components

| Component | Description |
|-----------|-------------|
| `ThemeToggle` | Pill switch with spring animation |
| `FloatingThemeToggle` | Fixed bottom-right button |
| `CompactThemeToggle` | Sidebar-friendly minimal toggle |

### Tailwind Dark Mode Classes

```tsx
// Use dark: prefix for dark mode styles
<div className="bg-white dark:bg-neutral-900">
  <p className="text-slate-900 dark:text-white">
    Theme-aware content
  </p>
</div>
```

### CSS Variables

All theme colors are exposed as CSS custom properties:

```css
/* Access in CSS */
.my-element {
  background: var(--bg-base);
  color: var(--text-primary);
  border-color: var(--glass-border);
}
```

---

## ⚙️ Configuration

### Environment Variables

```env
# Required
GOOGLE_GEMINI_API_KEY=your_gemini_api_key

# Database
DATABASE_URL="file:./dev.db"  # SQLite for development
# DATABASE_URL="postgresql://..."  # PostgreSQL for production
```

### Gemini Configuration (`src/lib/constants.ts`)

```typescript
export const GEMINI_CONFIG = {
  model: 'gemini-2.5-flash',
  maxOutputTokens: 8192,
  temperature: 0.7,
};

// Models tried in order of preference
const MODELS_TO_TRY = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-flash-latest',
  'gemini-2.5-pro',
];
```

### AI Pod Configuration

```typescript
export const AI_POD_CONFIG = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  supportedFormats: ['.pdf', '.docx', '.doc', '.xls', '.xlsx', '.txt'],
  chunkSize: 1000,
  chunkOverlap: 200,
};
```

---

## 📜 Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `npm run dev` | Start development server |
| `build` | `npm run build` | Build for production |
| `start` | `npm run start` | Start production server |
| `lint` | `npm run lint` | Run ESLint |
| `db:generate` | `npm run db:generate` | Generate Prisma client |
| `db:push` | `npm run db:push` | Push schema to database |
| `db:migrate` | `npm run db:migrate` | Run migrations |
| `db:studio` | `npm run db:studio` | Open Prisma Studio |
| `db:seed` | `npm run db:seed` | Seed database |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">

**Built with ❤️ using Next.js, React, and Google Gemini AI**

[⬆ Back to Top](#-squib-ai---intelligent-ai-assistant)

</div>
