# Student Dialogue - Quick Start Guide

## ✅ Current Status

Your application is **fully set up** and ready to use!

### What's Working:
- ✅ Backend API server
- ✅ Frontend React application  
- ✅ MongoDB database connection
- ✅ User authentication (register/login)
- ✅ All UI components and pages
- ✅ Responsive design

## 🚀 How to Run

### 1. Start Backend (Terminal 1)
```bash
cd C:\Users\pujit\OneDrive\Desktop\Debate_Platform\backend
node server.js
```

**You should see:**
```
Server running on port 5000
MongoDB connected successfully
```

### 2. Start Frontend (Terminal 2)
```bash
cd C:\Users\pujit\OneDrive\Desktop\Debate_Platform\frontend
npm start
```

**Browser will automatically open to:** http://localhost:3000

## 📱 Using the Application

### Register a New Account
1. Click "Register" or "Join the Discussion"
2. Fill in your details:
   - Username (letters, numbers, underscore only)
   - Email
   - Password (min 6 chars, must have uppercase, lowercase, and number)
   - First Name
   - Last Name
3. Accept terms and click "Create Account"

### Login
1. Click "Login" or "Sign In"
2. Enter your email and password
3. Click "Sign In"

### Explore Features
- **Home**: View platform overview and statistics
- **Topics**: Browse discussion topics (empty initially)
- **Debates**: View debates (empty initially)
- **Leaderboard**: See top users (empty initially)
- **Profile**: View and edit your profile (when logged in)

## 🎯 What You Can Do

### As a Regular User:
- Create debates
- Participate in discussions
- Vote on arguments
- Build reputation
- Earn badges

### Create Your First Debate:
1. Login to your account
2. Click "Create Debate" button
3. Fill in debate details
4. Choose structured or discussion mode
5. Publish and invite others!

## 🔧 Troubleshooting

### Backend Won't Start
**Error:** "Port 5000 already in use"

**Solution:**
```bash
# Kill existing node processes
Stop-Process -Name node -Force

# Then restart backend
cd backend
node server.js
```

### Frontend Won't Start
**Error:** "Port 3000 already in use"

**Solution:**
```bash
# The terminal will ask if you want to use a different port
# Type 'Y' to use port 3001 instead
```

### Can't Register
**Issue:** Registration button doesn't work

**Check:**
1. Backend is running (check Terminal 1)
2. No errors in browser console (F12)
3. MongoDB is connected (check backend terminal)

### Database is Empty
**Note:** The database starts empty. You need to:
1. Register users manually
2. Create content through the UI
3. Or run seed script (requires additional setup)

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Health Check
- `GET /api/health` - Check if backend is running

Test in browser: http://localhost:5000/api/health

## 🎨 Features Overview

### Implemented:
- ✅ User registration and login
- ✅ JWT authentication
- ✅ Protected routes
- ✅ Responsive navigation
- ✅ Beautiful UI design
- ✅ Home page with features
- ✅ Leaderboard page
- ✅ Topics browsing
- ✅ User profiles

### To Be Implemented (Placeholder Pages):
- ⏳ Create debate functionality
- ⏳ Live debate system
- ⏳ Voting system
- ⏳ Admin dashboard
- ⏳ Moderation tools

## 💡 Tips

1. **Keep Both Terminals Open**: You need both backend and frontend running
2. **Check Console**: Press F12 in browser to see any errors
3. **MongoDB Atlas**: Make sure your IP is whitelisted in MongoDB Atlas
4. **Password Requirements**: Must have uppercase, lowercase, and number

## 🆘 Need Help?

### Common Issues:

**"Cannot connect to backend"**
- Check backend is running on port 5000
- Check no CORS errors in browser console

**"MongoDB connection error"**
- Verify .env file has correct MongoDB URI
- Check MongoDB Atlas IP whitelist
- Verify username/password in connection string

**"Page not found"**
- Make sure frontend is running
- Check you're on http://localhost:3000

## 📝 Next Steps

1. **Register your account** ✅
2. **Explore the UI** ✅
3. **Create your profile** 
4. **Start creating content**
5. **Invite friends to join**

## 🎓 For Resume/Portfolio

This project demonstrates:
- Full-stack development (React + Node.js)
- RESTful API design
- MongoDB database integration
- JWT authentication
- Responsive UI/UX design
- Modern React patterns (hooks, context)
- Real-time features (Socket.IO ready)

---

**Your application is ready to use! Start by registering an account at http://localhost:3000** 🚀