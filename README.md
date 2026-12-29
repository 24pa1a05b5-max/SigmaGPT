# SigmaGPT

A full-stack MERN AI chat application inspired by ChatGPT, powered by the Groq API (`openai/gpt-oss-120b`) with persistent multi-turn conversation threads stored in MongoDB.

- **Live Demo:** _Add your Vercel URL here after deployment_
- **Repository:** https://github.com/24pa1a05b5-max/SigmaGPT

## Features

- Create new chat threads and switch between saved conversations
- Delete individual chat threads with instant UI updates
- Markdown rendering with syntax-highlighted code blocks (`react-markdown` + `rehype-highlight`)
- Typing-effect streaming display for assistant replies
- Environment-based API configuration and CORS controls for production deployment

## Tech Stack

- **Frontend:** React 19, Vite, Context API, React Markdown, Rehype Highlight, React Spinners
- **Backend:** Node.js (ES Modules), Express 5, Mongoose, Groq API (`openai/gpt-oss-120b`)
- **Database:** MongoDB / MongoDB Atlas
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

## Project Structure

```text
SigmaGPT/
├── Backend/
│   ├── models/Thread.js      # Mongoose schema for threads and messages
│   ├── routes/chat.js        # REST API endpoints (/api/thread, /api/chat)
│   ├── utils/openai.js       # Groq Chat Completions integration
│   ├── server.js             # Express server and MongoDB connection
│   └── .env.example
└── Frontend/
    ├── src/
    │   ├── config.js         # API base URL from VITE_API_URL
    │   ├── Sidebar.jsx       # Thread history, new chat, delete thread
    │   ├── ChatWindow.jsx    # Prompt input and API request handling
    │   └── Chat.jsx          # Message rendering with markdown & syntax highlighting
    ├── vercel.json           # SPA rewrite config for Vercel
    └── .env.example
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check endpoint |
| `GET` | `/api/thread` | Fetch all chat threads sorted by most recent |
| `GET` | `/api/thread/:threadId` | Fetch messages for a specific thread |
| `POST` | `/api/chat` | Send a prompt, store the conversation, and return the AI reply |
| `DELETE` | `/api/thread/:threadId` | Delete a chat thread |

## Local Setup

### 1. Backend
```bash
cd Backend
npm install
cp .env.example .env
# Fill in MONGODB_URI and GROQ_API_KEY in .env
npm run dev
```

### 2. Frontend
```bash
cd Frontend
npm install
cp .env.example .env
# Optional: set VITE_API_URL=http://localhost:8080
npm run dev
```

## Deployment

### Database (MongoDB Atlas)
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0`).
3. Copy your connection string for `MONGODB_URI`.

### Backend (Render)
1. Create a new **Web Service** connected to this repository.
2. Set **Root Directory** to `Backend`.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Add environment variables: `MONGODB_URI`, `GROQ_API_KEY`, and optionally `GROQ_MODEL` and `FRONTEND_URL` (your Vercel URL).

### Frontend (Vercel)
1. Import this repository in Vercel.
2. Set **Root Directory** to `Frontend` and **Framework Preset** to `Vite`.
3. Add environment variable: `VITE_API_URL` = your Render backend URL (without trailing slash).
4. Deploy.
