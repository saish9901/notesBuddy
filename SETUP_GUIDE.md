# College Notes Sharing Platform - Setup Guide

This guide will walk you through setting up the complete College Notes Sharing Platform on your local machine.

## 📋 Prerequisites Checklist

Before you begin, ensure you have:

- [ ] Node.js (v14 or higher) installed
- [ ] MySQL (v5.7 or higher) installed and running
- [ ] npm or yarn package manager
- [ ] Git (optional, for version control)
- [ ] A code editor (VS Code recommended)

## 🔧 Installation Steps

### Step 1: Setup MySQL Database

1. **Start MySQL server**:
   - Windows: Open MySQL Workbench or start from Services
   - Mac: `brew services start mysql`
   - Linux: `sudo systemctl start mysql`

2. **Login to MySQL**:
```bash
mysql -u root -p
```

3. **Create database** (or use the init script later):
```sql
CREATE DATABASE notes_app;
EXIT;
```

### Step 2: Backend Setup

1. **Navigate to backend folder**:
```bash
cd backend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure environment**:
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your settings
```

Update `.env` file:
```env
PORT=5000
NODE_ENV=development

# Update these with your MySQL credentials
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=notes_app
DB_PORT=3306

# Generate a secure secret (you can use any random string)
JWT_SECRET=your_super_secret_jwt_key_change_this

JWT_EXPIRE=7d
MAX_FILE_SIZE=10485760
UPLOAD_DIR=uploads
FRONTEND_URL=http://localhost:3000
```

4. **Initialize database**:
```bash
npm run init-db
```

You should see:
```
✅ Database 'notes_app' created/verified
✅ Table "users" created/verified
✅ Table "notes" created/verified
🎉 Database initialization completed successfully!
```

5. **Start backend server**:
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

You should see:
```
╔════════════════════════════════════════════════════════╗
║   College Notes Sharing Platform - Backend Server     ║
╚════════════════════════════════════════════════════════╝
🚀 Server running in development mode
📡 Port: 5000
🌐 URL: http://localhost:5000
✅ Database connected successfully
```

6. **Test backend** (in a new terminal):
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-11-10T...",
  "environment": "development"
}
```

### Step 3: Frontend Setup

1. **Open a new terminal** and navigate to frontend:
```bash
cd frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure environment**:
```bash
# Copy the example file
cp .env.example .env

# Edit if your backend runs on a different URL
```

Default `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

4. **Start frontend server**:
```bash
npm run dev
```

You should see:
```
VITE v5.0.8  ready in 450 ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

5. **Open browser**:
Navigate to http://localhost:3000

## ✅ Verification

### Backend Verification

1. **Check server status**:
```bash
curl http://localhost:5000/api/health
```

2. **Test registration**:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

Expected response (success):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "Test User",
      "email": "test@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Frontend Verification

1. **Open http://localhost:3000**
2. **Click "Register"** - Form should appear
3. **Create an account**
4. **Login** - Should redirect to notes page
5. **Navigate to Upload** - File upload form should appear

## 🐛 Troubleshooting

### Backend Issues

**Problem**: Database connection failed
```
❌ Database connection failed: Access denied for user 'root'@'localhost'
```
**Solution**: Check your MySQL credentials in `.env`

**Problem**: Port already in use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Change PORT in `.env` or kill the process using port 5000

**Problem**: Module not found
```
Error: Cannot find module 'express'
```
**Solution**: Run `npm install` in backend folder

### Frontend Issues

**Problem**: API connection refused
```
Network Error: connect ECONNREFUSED 127.0.0.1:5000
```
**Solution**: Ensure backend is running on port 5000

**Problem**: Blank page
```
Check browser console for errors
```
**Solution**: 
- Clear browser cache
- Check if backend is running
- Verify `VITE_API_URL` in `.env`

**Problem**: Build fails
```
npm run build fails
```
**Solution**: Delete `node_modules` and run `npm install` again

### Database Issues

**Problem**: Table doesn't exist
```
Error: Table 'notes_app.users' doesn't exist
```
**Solution**: Run `npm run init-db` in backend folder

**Problem**: Foreign key constraint fails
```
Cannot add or update a child row
```
**Solution**: Ensure referenced user exists before creating note

## 📱 Usage Guide

### Creating Your First Account

1. Go to http://localhost:3000
2. Click "Register"
3. Fill in:
   - Name: Your full name
   - Email: Valid email address
   - Password: At least 6 characters with letters and numbers
4. Click "Create account"

### Uploading Notes

1. Login to your account
2. Click "Upload" in navbar
3. Fill in the form:
   - Title: Descriptive title for your notes
   - Description: Brief description (optional)
   - Subject: e.g., "Computer Science"
   - Semester: e.g., "3" or "3rd"
   - File: Select or drag a PDF file
4. Click "Upload Notes"

### Searching Notes

1. Go to "Browse Notes"
2. Use the search bar
3. Enter keywords (title, subject, or semester)
4. Press Enter or click Search

### Downloading Notes

1. Browse or search for notes
2. Click "View Details" on any note card
3. Click "Download PDF"
4. File will be saved to your downloads folder

## 🚀 Next Steps

- **Customize**: Modify colors in `frontend/tailwind.config.js`
- **Add Features**: Extend the API or add new pages
- **Deploy**: Follow deployment guides in individual README files
- **Test**: Create test accounts and upload sample PDFs

## 📞 Getting Help

If you encounter issues:

1. Check this setup guide
2. Review individual README files (backend/frontend)
3. Check error messages in terminal
4. Verify all prerequisites are installed
5. Ensure MySQL is running

## ✨ Success!

If both servers are running and you can access the frontend, you're all set! 🎉

Start by:
1. Creating an account
2. Uploading your first note
3. Exploring the search functionality
4. Checking your profile statistics

Happy coding! 💻
