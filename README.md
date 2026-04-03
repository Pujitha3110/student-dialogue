# Student Dialogue – Online Debate & Discussion Platform

A full-stack web application that enables structured debates and meaningful discussions in a safe, moderated environment. Built with React.js, Node.js, Express, and MongoDB.

---

## Live Demo

> Run locally using the setup instructions below.

**Demo Accounts (after seeding):**
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@studentdialogue.com | Admin123! |
| Moderator | carol@example.com | Password123! |
| User | alice@example.com | Password123! |

---

## Features

### Core Functionality
- **User Authentication** – Register, login, logout with JWT access & refresh tokens
- **Role-Based Access Control** – User, Moderator, and Admin roles with protected routes
- **Structured Debates** – FOR vs AGAINST sides, join a side, post arguments
- **Open Discussions** – Free-form threaded debate format
- **Argument Voting** – Upvote and downvote arguments; scores update in real time
- **Content Reporting** – Users can report inappropriate arguments
- **Reputation System** – Points earned by posting and receiving votes
- **Leaderboard** – Weekly and all-time user rankings
- **User Profiles** – Stats, badges, reputation rank, debate history
- **Topic Categories** – Technology, Science, Politics, Ethics, Education, Open Forum

### Moderation & Admin
- **Admin Dashboard** – Platform stats, quick actions, category distribution
- **User Management** – Search, filter, change roles, suspend or ban users
- **Report Management** – Review reported arguments, hide, restore, or delete content
- **Analytics Page** – User growth, debate activity, top users

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, React Router v6, Axios, Socket.IO Client |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Auth | JWT (access + refresh tokens), bcryptjs |
| Real-time | Socket.IO (architecture ready) |
| Styling | CSS3 with custom properties |

---

## Project Structure

```
student-dialogue/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema with auth, reputation, badges
│   │   ├── Topic.js         # Discussion topic schema
│   │   └── Debate.js        # Debate schema with arguments and voting
│   ├── routes/
│   │   ├── auth.js          # Register, login, logout, refresh token
│   │   ├── debates.js       # CRUD, join, arguments, voting, reporting
│   │   ├── topics.js        # Topic listing and detail
│   │   ├── users.js         # Leaderboard, user profiles
│   │   └── admin.js         # Dashboard, user management, reports
│   ├── utils/
│   │   └── simpleSeed.js    # Sample data seeder
│   ├── .env                 # Environment variables (not committed)
│   ├── package.json
│   └── server.js            # Express app entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/        # ProtectedRoute, AdminRoute, ModeratorRoute
│   │   │   └── layout/      # Navbar, Footer
│   │   ├── context/
│   │   │   ├── AuthContext.js    # Global auth state + JWT handling
│   │   │   └── SocketContext.js  # Socket.IO connection management
│   │   ├── hooks/
│   │   │   └── useDebounce.js
│   │   ├── pages/
│   │   │   ├── admin/       # Dashboard, UserManagement, Reports, Analytics
│   │   │   ├── auth/        # Login, Register
│   │   │   ├── debates/     # Debates list, DebateDetail, CreateDebate
│   │   │   ├── topics/      # Topics list, TopicDetail, CreateTopic
│   │   │   ├── user/        # Profile, EditProfile
│   │   │   ├── Home.js
│   │   │   └── Leaderboard.js
│   │   ├── styles/          # Global CSS
│   │   ├── utils/           # formatters.js, api.js
│   │   └── App.js           # Routes configuration
│   └── package.json
│
├── .gitignore
├── package.json             # Root scripts (concurrently)
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js v14+
- MongoDB (local) or MongoDB Atlas (free cloud)
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/student-dialogue.git
cd student-dialogue
```

### 2. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend/` directory:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/student-dialogue?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret-key
NODE_ENV=development
```

> For local MongoDB use: `MONGODB_URI=mongodb://localhost:27017/student-dialogue`

### 4. Seed Sample Data (Optional)

```bash
cd backend
node utils/simpleSeed.js
```

This creates 3 sample users, 5 topics, and 3 debates with arguments.

### 5. Run the Application

**Terminal 1 – Backend:**
```bash
cd backend
node server.js
```

**Terminal 2 – Frontend:**
```bash
cd frontend
npm start
```

The app will be available at:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout user |

### Debates
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/debates` | Get all debates |
| POST | `/api/debates` | Create debate (auth required) |
| GET | `/api/debates/:id` | Get debate detail |
| POST | `/api/debates/:id/join` | Join debate side |
| POST | `/api/debates/:id/arguments` | Post argument |
| POST | `/api/debates/:debateId/arguments/:argId/vote` | Vote on argument |
| POST | `/api/debates/:debateId/arguments/:argId/report` | Report argument |

### Topics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/topics` | Get all topics |
| GET | `/api/topics/:id` | Get topic detail |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/leaderboard` | Get user rankings |
| GET | `/api/users/profile/:id` | Get user profile |

### Admin (requires moderator/admin role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Platform statistics |
| GET | `/api/admin/users` | List all users |
| PUT | `/api/admin/users/:id/role` | Update user role |
| PUT | `/api/admin/users/:id/status` | Suspend or ban user |
| GET | `/api/admin/reports` | Get reported content |
| PUT | `/api/admin/debates/:debateId/arguments/:argId/moderate` | Moderate argument |
| GET | `/api/admin/analytics` | Platform analytics |

---

## Screenshots

> Register → Login → Browse Topics → Open a Debate → Join a Side → Post Arguments → Vote

---

## Resume Description

> *Designed and developed a full-stack web application to facilitate structured debates and real-time discussions. Implemented voting mechanisms, categorized topics, role-based admin controls, moderation tools, and real-time communication. Focused on scalability, usability, and clean UI design.*

**Technologies:** React.js · Node.js · Express.js · MongoDB · JavaScript · JWT · Socket.IO · CSS3

---

## License

MIT License – free to use for portfolio and educational purposes.