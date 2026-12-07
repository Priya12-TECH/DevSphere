# 🚀 DevSphere – Web-Based AI-Powered Multi-Agent IDE

**DevSphere** is a web-based, AI-powered Integrated Development Environment (IDE) designed to make software development smarter, faster, and more efficient. It provides developers with an integrated platform featuring an interactive code editor, AI-powered coding assistance, project management, file explorer, integrated terminal, and live preview.

It leverages AI agents to streamline development workflows and enhance developer productivity through an intelligent, browser-accessible coding environment.

## ✨ Key Features

- **Web-Based IDE:** Access the development environment directly through a web browser.
- **AI-Powered Coding Assistant:** Get intelligent coding assistance and development guidance.
- **Multi-Agent Architecture:** AI agent workflows powered by LangChain and LangGraph.
- **Integrated Code Editor:** Write and manage code within the browser.
- **Project Management:** Create, organize, and manage development projects.
- **File Explorer:** Navigate project folders and files efficiently.
- **Integrated Terminal:** Execute commands within the development environment.
- **Live Preview:** Preview frontend applications during development.
- **Authentication:** Secure user authentication with Firebase and Google login.
- **Microservices Architecture:** Modular backend services for scalability and maintainability.

## 🛠️ Tech Stack

| Category          | Technologies                       |
| ----------------- | ---------------------------------- |
| Frontend          | React.js, JavaScript, Tailwind CSS |
| Backend           | Node.js, Express.js                |
| Database          | MongoDB , Redis                    |
| Authentication    | Firebase Admin SDK, Google OAuth   |
| AI Integration    | LangChain, LangGraph, DeepSeek     |
| Caching           | Redis                              |
| Containerization  | Docker, Docker Compose             |
| API Communication | Axios, REST APIs                   |

## 🏗️ Project Architecture

DevSphere follows a modular microservices-based architecture.

```text
AI IDE/
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── features/
│   │   ├── redux/
│   │   └── utils/
│   └── package.json
│
├── Backend/
│   ├── gateway/
│   ├── services/
│   │   ├── ai/
│   │   ├── auth/
│   │   ├── file/
│   │   ├── project/
│   │   └── terminal/
│   │
│   ├── shared/
│   └── docker-compose.yml
│
└── README.md
```

### Backend Services

- **API Gateway:** Routes incoming requests to appropriate backend services.
- **AI Service:** Manages AI-powered coding assistance and agent workflows.
- **Auth Service:** Handles authentication and user management.
- **File Service:** Manages project files and file operations.
- **Project Service:** Handles project creation and management.
- **Terminal Service:** Provides terminal-related functionality.

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Priya12-TECH/DevSphere.git
cd DevSphere
```

### 2. Install Frontend Dependencies

```bash
cd Frontend
npm install
```

### 3. Install Backend Dependencies

Install dependencies for the backend and individual services using their respective `package.json` files.

### 4. Configure Environment Variables

Create `.env` files for the frontend and backend services according to their configuration requirements.

Configure the required credentials for:

- MongoDB
- Firebase Admin SDK
- Firebase Client Configuration
- AI Model Provider
- Redis
- Backend service URLs and ports

**Never commit actual API keys, passwords, or service account credentials.**

### 5. Start the Application

Start the backend services and frontend using their respective development scripts.

```bash
npm run dev
```

*Note: Configure each service's environment variables and startup scripts before running the complete application.*

## 🔐 Security

- Environment variables for sensitive configuration.
- Firebase service account credentials excluded from version control.
- Authentication and protected backend routes for user-specific resources.

## 🚧 Future Enhancements

- Advanced autonomous AI coding agents.
- Improved code generation and debugging workflows.
- Collaborative development features.
- Enhanced project deployment workflows.
- Integrated CMS and developer productivity tools.

## 👩‍💻 Author

Priya Kumari Pandey

B.Tech – Computer Science and Engineering
Dronacharya Group of Institutions

GitHub: [Priya12-TECH](https://github.com/Priya12-TECH)

---

⭐ If you find DevSphere interesting, consider giving this repository a star!

Building a smarter development experience with AI. 🚀
