# MindCare Pro - Setup & Installation Guide

## 📋 Prerequisites

Before starting, ensure you have:

- **Node.js** v14.0.0 or higher
- **npm** v6.0.0 or higher
- **MongoDB** (local or Atlas cloud)
- **Git** (optional, for cloning)
- Editor (VS Code recommended)

### Check Prerequisites

```bash
# Check Node.js version
node --version
# Should be >= v14.0.0

# Check npm version
npm --version
# Should be >= v6.0.0

# Check MongoDB (if running locally)
mongosh
# Should connect to MongoDB shell
```

---

## 🚀 Installation Steps

### Step 1: Clone or Download Project

```bash
# If using Git
git clone https://github.com/yourusername/mindcare-pro.git
cd mindcare-pro

# OR manually download and extract the zip file
```

---

### Step 2: Backend Setup

#### 2.1 Install Dependencies

```bash
cd backend

# Install Node packages
npm install
```

This installs required packages:
- **express** - Web framework
- **mongoose** - MongoDB ODM
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing
- **cors** - Cross-origin requests

#### 2.2 Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your settings
# Use your favorite editor (nano, vim, VS Code, etc.)
nano .env
```

#### 2.3 Environment Variables

Edit `.env` file with your configuration:

```env
# Environment
NODE_ENV=development

# Server
PORT=5000
FRONTEND_URL=http://localhost:8080

# Database - IMPORTANT: Set your MongoDB URI
MONGODB_URI=mongodb://localhost:27017/mindcare-pro
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mindcare-pro

# JWT Secret - Generate a strong random string
JWT_SECRET=your-super-secret-jwt-key-change-this

# Optional settings
LOG_LEVEL=debug
CORS_ORIGIN=http://localhost:8080
```

**Setting up MongoDB:**

**Option A: Local MongoDB**
```bash
# Install MongoDB Community Edition
# https://docs.mongodb.com/manual/installation/

# Start MongoDB
# Windows: mongod
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Verify connection
mongosh
> use mindcare-pro
> db
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up free account
3. Create cluster
4. Get connection string
5. Replace `MONGODB_URI` with connection string

#### 2.4 Verify Backend Setup

```bash
# In backend directory
npm start
# OR for development with auto-reload
npm run dev
```

Expected output:
```
╔══════════════════════════════════════════════╗
║  MindCare Pro - Mental Health Support API    ║
║  Server running on http://localhost:5000     ║
║  Database: mongodb://localhost:27017/...     ║
╚══════════════════════════════════════════════╝
```

✅ Backend is running! Keep terminal open.

---

### Step 3: Frontend Setup

Open **new terminal window**.

#### 3.1 Navigate to Frontend

```bash
cd frontend
```

#### 3.2 Install Dependencies

```bash
npm install
```

#### 3.3 Configure API Connection

Edit `app.js` and verify:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

This should match your backend URL.

#### 3.4 Start Frontend Development Server

```bash
npm start
```

Expected output:
```
Starting up http-server, serving ./
Available on:
  http://127.0.0.1:8080
  http://localhost:8080
```

#### 3.5 Access Application

Open browser and go to:
```
http://localhost:8080
```

You should see the professional MindCare Pro login page! ✨

---

## 🧪 Testing the System

### Test Account Registration

1. Click "Create one now" link
2. Fill in signup form:
   - Account Type: Patient
   - Full Name: John Doe
   - Email: john@example.com
   - Password: TestPass123
3. Click "Create Account"

### Test Login

1. Login with credentials from above
2. Should redirect to dashboard
3. Check browser console for success message

### Demo Mode (Without Backend)

If backend isn't running, test with demo mode:

In browser console:
```javascript
// Test as patient
demoLogin("patient")

// Test as therapist
demoLogin("therapist")

// Test as admin
demoLogin("admin")

// Logout
logout()
```

---

## 🐛 Troubleshooting

### Issue: MongoDB Connection Error

**Error:** `ECONNREFUSED 127.0.0.1:27017`

**Solution:**
```bash
# Check if MongoDB is running
# Windows: Look for mongod in Task Manager
# Mac: brew services list
# Linux: sudo systemctl status mongod

# Start MongoDB
# Windows: mongod
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Issue: Port Already in Use

**Error:** `Error: listen EADDRINUSE :::5000`

**Solution:**
```bash
# Kill process on port 5000
# Windows: netstat -ano | findstr :5000
# Then: taskkill /PID <PID> /F

# Mac/Linux: lsof -i :5000
# Then: kill -9 <PID>

# OR change port in .env
PORT=5001
```

### Issue: CORS Error in Browser

**Error:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:**
1. Check backend `FRONTEND_URL` in .env matches exactly
2. Verify backend is running
3. Clear browser cache
4. Restart both frontend and backend

### Issue: Login Not Working

**Checklist:**
- [ ] Backend running on http://localhost:5000
- [ ] MongoDB is running and connected
- [ ] Frontend API_BASE_URL is correct
- [ ] No errors in browser console (F12)
- [ ] No errors in terminal
- [ ] Account was created successfully

**Debug:**
```javascript
// In browser console
const token = localStorage.getItem('authToken');
console.log(token); // Should show token

const user = JSON.parse(localStorage.getItem('currentUser'));
console.log(user); // Should show user data
```

### Issue: Theme Not Loading

**Error:** Styles not applying

**Solution:**
```bash
# Clear browser cache
# Ctrl+Shift+Delete (Windows)
# Cmd+Shift+Delete (Mac)

# OR force refresh
# Ctrl+Shift+R (Windows)
# Cmd+Shift+R (Mac)
```

---

## 📁 Project Structure

```
mindcare-pro/
├── frontend/
│   ├── index.html              # Main login page
│   ├── styles.css              # Styling
│   ├── app.js                  # Authentication logic
│   ├── package.json
│   └── dashboard/              # To be created
│       ├── patient.html
│       ├── therapist.html
│       └── admin.html
│
├── backend/
│   ├── server.js               # API server
│   ├── package.json
│   ├── .env.example            # Config template
│   ├── .env                    # Your actual config
│   └── src/
│       ├── models/             # Database schemas
│       ├── routes/             # API routes
│       ├── middleware/         # Auth middleware
│       └── controllers/        # Business logic
│
├── docs/
│   ├── API.md                  # API reference
│   ├── FLOW_DESIGN.md          # Flow design guide
│   └── SETUP.md                # This file
│
└── README.md
```

---

## 🔐 Security Checklist

Before production deployment:

- [ ] Change JWT_SECRET to random strong string
- [ ] Change MongoDB password
- [ ] Enable HTTPS/SSL
- [ ] Set NODE_ENV=production
- [ ] Use environment variables for all secrets
- [ ] Add rate limiting
- [ ] Enable input validation
- [ ] Add request logging
- [ ] Set up error monitoring
- [ ] Enable CORS properly
- [ ] Remove console.log statements
- [ ] Add database backups

---

## 📊 Database Initial Setup

### Create Sample Data

After backend is running, you can seed test data:

```bash
# Optional: Create initial flows
# POST to http://localhost:5000/api/flows
# with sample therapeutic conversations
```

---

## 🚢 Deployment Options

### Option 1: Heroku (Easiest for beginners)

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create mindcare-pro

# Set environment variables
heroku config:set JWT_SECRET="your-secret"
heroku config:set MONGODB_URI="your-mongodb-uri"

# Deploy
git push heroku main
```

### Option 2: Docker

```bash
# Build image
docker build -t mindcare-pro .

# Run container
docker run -p 5000:5000 mindcare-pro
```

### Option 3: AWS/GCP/Azure

See respective cloud provider documentation.

---

## 📞 Support

### Common Questions

**Q: Where's my data stored?**
A: In MongoDB database specified in MONGODB_URI

**Q: Are conversations encrypted?**
A: Transport is encrypted (use HTTPS). For at-rest encryption, enable MongoDB encryption.

**Q: Can I use the system without a backend?**
A: Yes, use demoLogin() for testing without backend.

**Q: How do I reset a user password?**
A: Currently manual. Implement `/api/auth/forgot-password` endpoint.

### Getting Help

1. Check [API.md](API.md) for API reference
2. Check [FLOW_DESIGN.md](FLOW_DESIGN.md) for flow design
3. Check errors in browser console (F12)
4. Check backend terminal for server errors
5. Check .env configuration

---

## 🎯 Next Steps

After successful setup:

1. **Create conversation flows** - Design therapeutic conversations
2. **Customize styling** - Adapt branding to your needs
3. **Add therapists** - Invite mental health professionals
4. **Onboard patients** - Start with pilot group
5. **Collect feedback** - Improve based on user experience

---

## ✅ Verification Checklist

- [ ] Backend running: `http://localhost:5000/api/health`
- [ ] Frontend accessible: `http://localhost:8080`
- [ ] Can see login page
- [ ] Can create account
- [ ] Can login
- [ ] Console shows no errors
- [ ] Database shows new user created

**All checks passed?** System is ready to use! 🎉

---

## 📚 Learning Resources

- [Express.js Guide](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [JWT Tutorial](https://jwt.io/introduction)
- [RESTful API Design](https://restfulapi.net/)

---

**Version:** 1.0.0  
**Last Updated:** April 2026
