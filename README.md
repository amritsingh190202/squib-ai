# Squib AI 🤖✨

A premium AI-powered assistant built with Next.js, featuring intelligent conversations, document generation, presentation creation, and RAG-based document Q&A.

![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19.2.3-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2D3748?style=flat-square&logo=prisma)

## ✨ Features

- **🗨️ AI Chat** - Intelligent conversations powered by Google Gemini with chat history persistence
- **📊 Presentations** - Generate professional slide outlines with visual preview
- **📄 Documents** - Create reports, notes, summaries, and outlines
- **🧠 AI Pod** - Upload documents (PDF, DOCX, XLSX, TXT) and ask questions using RAG

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS 4, Framer Motion
- **Database**: Prisma with SQLite (dev) / PostgreSQL (prod)
- **AI**: Google Gemini API
- **State**: Zustand

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Google Gemini API key ([Get one here](https://aistudio.google.com/apikey))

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
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and add your Gemini API key:
   ```env
   GOOGLE_GEMINI_API_KEY="your-api-key-here"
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

6. **Open [http://localhost:3000](http://localhost:3000)**

## 📁 Project Structure

```
squib-ai/
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── api/            # API routes
│   │   ├── chat/           # Chat page
│   │   ├── presentations/  # Presentations page
│   │   ├── documents/      # Documents page
│   │   ├── ai-pod/         # AI Pod page
│   │   └── settings/       # Settings page
│   ├── components/         # React components
│   │   ├── ui/            # Reusable UI components
│   │   ├── layout/        # Layout components
│   │   ├── chat/          # Chat-specific components
│   │   ├── generators/    # Document/Presentation generators
│   │   └── ai-pod/        # AI Pod components
│   └── lib/               # Utilities and services
│       ├── services/      # Database service layer
│       ├── db.ts          # Prisma client
│       ├── gemini.ts      # Gemini AI integration
│       └── store.ts       # Zustand store
├── prisma/
│   └── schema.prisma      # Database schema
└── public/                # Static assets
```

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Push schema to database |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:generate` | Generate Prisma Client |

## 🎨 Features Overview

### Chat Interface
- Real-time streaming responses
- Chat history with session management
- Suggestion buttons for quick prompts

### AI Pod (Document Q&A)
- Upload multiple documents
- Automatic text extraction and chunking
- Context-aware responses based on uploaded content

### Generators
- **Presentations**: Create slide outlines with visual preview
- **Documents**: Generate reports, notes, summaries, outlines

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_GEMINI_API_KEY` | Your Gemini API key | Yes |
| `DATABASE_URL` | Database connection string | Yes |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ using Next.js and Google Gemini
