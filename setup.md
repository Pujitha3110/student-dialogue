# Student Dialogue - Setup Guide

This guide will help you set up the Student Dialogue platform on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)
- **npm** (comes with Node.js) or **yarn**

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd student-dialogue
```

### 2. Install Dependencies

```bash
# Install root dependencies and all sub-project dependencies
npm run install-deps
```

### 3. Environment Setup

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student-dialogue
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-this-in-production
NODE_ENV=development
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```bash
mongod
```

**macOS (with Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

### 5. Seed the Database (Optional)

Populate the database with sample data:

```bash
npm run seed
```

This will create:
- Admin user: `admin@studentdialogue.com` / `Admin123!`
- Moderator user: `moderator@studentdialogue.com` / `Mod123!`
- Sample user: `alice@example.com` / `Password123!`
- Sample topics and debates

### 6. Start the Application

```bash
# Start both backend and frontend concurrently
npm run dev
```

Or start them separately:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

### 7. Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Health Check:** http://localhost:5000/api/health

## Project Structure

```
student-dialogue/
├── backend/                 # Node.js + Express API
│   ├── controllers/         # Route controllers
│   ├── middleware/          # Custom middleware
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── utils/              # Utility functions
│   ├── config/             # Configuration files
│   └── server.js           # Main server file
├── frontend/               # React application
│   ├── public/             # Static files
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context providers
│   │   ├── hooks/          # Custom hooks
│   │   ├── utils/          # Utility functions
│   │   └── styles/         # CSS files
│   └── package.json
├── README.md
├── setup.md
└── package.json
```

## Features Overview

### Core Features
- **User Authentication:** JWT-based auth with refresh tokens
- **Role-based Access:** User, Moderator, Admin roles
- **Structured Debates:** Turn-based debates with time limits
- **Discussion Mode:** Threaded conversations
- **Real-time Updates:** Socket.IO for live interactions
- **Reputation System:** Points, badges, and rankings
- **Moderation Tools:** Content reporting and admin controls
- **Topic Categories:** Organized discussion topics

### User Roles
- **User:** Create debates, participate in discussions, vote
- **Moderator:** Content moderation, create topics, manage reports
- **Admin:** Full platform management, user administration, analytics

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Topics
- `GET /api/topics` - Get all topics
- `POST /api/topics` - Create topic (moderator+)
- `GET /api/topics/:id` - Get specific topic

### Debates
- `GET /api/debates` - Get all debates
- `POST /api/debates` - Create debate
- `GET /api/debates/:id` - Get specific debate
- `POST /api/debates/:id/join` - Join debate
- `POST /api/debates/:id/arguments` - Add argument

### Users
- `GET /api/users/leaderboard` - Get user rankings
- `GET /api/users/profile/:id` - Get user profile
- `PUT /api/users/profile` - Update profile

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - User management
- `GET /api/admin/reports` - Report management

## Development

### Backend Development

```bash
cd backend
npm run dev
```

The backend uses:
- **Express.js** for the web framework
- **MongoDB** with Mongoose for data storage
- **Socket.IO** for real-time communication
- **JWT** for authentication
- **bcryptjs** for password hashing

### Frontend Development

```bash
cd frontend
npm start
```

The frontend uses:
- **React** with functional components and hooks
- **React Router** for navigation
- **Axios** for API calls
- **Socket.IO Client** for real-time features
- **CSS3** with custom variables for styling

### Database Schema

#### User Model
- Authentication and profile information
- Reputation points and badges
- Statistics and preferences

#### Topic Model
- Discussion topics with categories
- Engagement statistics
- Trending calculations

#### Debate Model
- Structured or discussion format
- Participants and arguments
- Voting and moderation

#### Report Model
- Content reporting system
- Moderation workflow
- Resolution tracking

## Deployment

### Environment Variables

For production, update your `.env` file:

```env
NODE_ENV=production
MONGODB_URI=mongodb://your-production-db-url
JWT_SECRET=your-production-jwt-secret
JWT_REFRESH_SECRET=your-production-refresh-secret
```

### Build for Production

```bash
# Build frontend
cd frontend
npm run build

# Start production server
cd ../backend
npm start
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the connection string in `.env`

2. **Port Already in Use**
   - Change the PORT in `.env`
   - Kill existing processes: `lsof -ti:5000 | xargs kill -9`

3. **CORS Issues**
   - Ensure frontend URL is in CORS configuration
   - Check proxy setting in frontend package.json

4. **Socket.IO Connection Issues**
   - Verify JWT token is valid
   - Check browser console for errors

### Logs

Backend logs are displayed in the terminal. For production, consider using a logging service.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Create a Pull Request

## Support

For issues and questions:
1. Check this setup guide
2. Review the troubleshooting section
3. Check existing GitHub issues
4. Create a new issue with detailed information

## License

This project is licensed under the MIT License - see the LICENSE file for details.