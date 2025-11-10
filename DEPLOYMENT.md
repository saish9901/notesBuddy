# Deployment Guide - College Notes Sharing Platform

This guide covers deploying the College Notes Sharing Platform to production environments.

## 📋 Table of Contents

1. [Overview](#overview)
2. [Backend Deployment](#backend-deployment)
3. [Database Deployment](#database-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Environment Configuration](#environment-configuration)
6. [Post-Deployment](#post-deployment)

## 🌐 Overview

### Recommended Stack

- **Frontend**: Vercel or Netlify
- **Backend**: Render, Railway, or Heroku
- **Database**: PlanetScale, Railway, or DigitalOcean

### Prerequisites

- GitHub account (for code hosting)
- Accounts on chosen deployment platforms
- Production-ready MySQL database

## 🗄️ Database Deployment

### Option 1: PlanetScale (Recommended)

**Pros**: Serverless, generous free tier, automatic scaling
**Cons**: No foreign keys in free tier (adjust schema)

1. **Create account** at https://planetscale.com
2. **Create new database**:
   - Name: `notes-app-prod`
   - Region: Choose closest to your users
3. **Get connection string**:
   - Click "Connect"
   - Select "Node.js"
   - Copy connection string
4. **Initialize database**:
   ```sql
   -- Run these manually in PlanetScale console
   CREATE TABLE users (
     id INT PRIMARY KEY AUTO_INCREMENT,
     name VARCHAR(255) NOT NULL,
     email VARCHAR(255) UNIQUE NOT NULL,
     passwordHash TEXT NOT NULL,
     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );

   CREATE TABLE notes (
     id INT PRIMARY KEY AUTO_INCREMENT,
     title VARCHAR(255) NOT NULL,
     description TEXT,
     subject VARCHAR(100) NOT NULL,
     semester VARCHAR(50) NOT NULL,
     filePath VARCHAR(255) NOT NULL,
     uploadedBy INT NOT NULL,
     downloads INT DEFAULT 0,
     uploadedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );
   ```

### Option 2: Railway

1. **Create account** at https://railway.app
2. **New Project** → **Provision MySQL**
3. **Copy connection details** from Variables tab
4. **Connect and run** schema from `backend/config/schema.sql`

### Option 3: DigitalOcean Managed Database

1. **Create droplet** with MySQL
2. **Configure firewall** for your backend IP
3. **Import schema**:
   ```bash
   mysql -h your-db-host -u user -p database_name < backend/config/schema.sql
   ```

## 🔧 Backend Deployment

### Option 1: Render (Recommended)

1. **Push code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Create Render account** at https://render.com

3. **New Web Service**:
   - Connect your GitHub repository
   - Name: `college-notes-backend`
   - Environment: `Node`
   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && npm start`

4. **Configure Environment Variables**:
   ```
   NODE_ENV=production
   PORT=5000
   
   DB_HOST=<your-db-host>
   DB_USER=<your-db-user>
   DB_PASSWORD=<your-db-password>
   DB_NAME=<your-db-name>
   DB_PORT=3306
   
   JWT_SECRET=<generate-strong-secret>
   JWT_EXPIRE=7d
   
   MAX_FILE_SIZE=10485760
   UPLOAD_DIR=uploads
   
   FRONTEND_URL=<your-frontend-url>
   ```

5. **Deploy**:
   - Click "Create Web Service"
   - Wait for deployment
   - Note your backend URL (e.g., `https://college-notes-backend.onrender.com`)

### Option 2: Railway

1. **Create account** at https://railway.app
2. **New Project** → **Deploy from GitHub**
3. **Select repository**
4. **Configure**:
   - Root Directory: `backend`
   - Start Command: `npm start`
5. **Add environment variables** (same as Render)
6. **Deploy**

### Option 3: Heroku

1. **Install Heroku CLI**:
   ```bash
   npm install -g heroku
   ```

2. **Login and create app**:
   ```bash
   heroku login
   heroku create college-notes-backend
   ```

3. **Configure buildpack**:
   ```bash
   heroku buildpacks:set heroku/nodejs
   ```

4. **Set environment variables**:
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set DB_HOST=<your-db-host>
   heroku config:set DB_USER=<your-db-user>
   heroku config:set DB_PASSWORD=<your-db-password>
   heroku config:set DB_NAME=<your-db-name>
   heroku config:set JWT_SECRET=<your-secret>
   heroku config:set FRONTEND_URL=<your-frontend-url>
   ```

5. **Deploy**:
   ```bash
   git subtree push --prefix backend heroku main
   ```

## 🎨 Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Navigate to frontend**:
   ```bash
   cd frontend
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

4. **Configure**:
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

5. **Set Environment Variable**:
   - Go to Vercel Dashboard
   - Project Settings → Environment Variables
   - Add: `VITE_API_URL=https://your-backend-url.com/api`

6. **Redeploy** for env vars to take effect

### Option 2: Netlify

1. **Build locally**:
   ```bash
   cd frontend
   npm run build
   ```

2. **Install Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   ```

3. **Deploy**:
   ```bash
   netlify deploy --prod --dir=dist
   ```

4. **Or use Netlify UI**:
   - Drag and drop `dist` folder
   - Configure build settings:
     - Build command: `cd frontend && npm run build`
     - Publish directory: `frontend/dist`

5. **Environment Variables**:
   - Site Settings → Build & Deploy → Environment
   - Add: `VITE_API_URL=https://your-backend-url.com/api`

### Option 3: GitHub Pages (Static Only)

1. **Update `vite.config.js`**:
   ```javascript
   export default defineConfig({
     base: '/repository-name/',
     // ... rest of config
   })
   ```

2. **Build**:
   ```bash
   npm run build
   ```

3. **Deploy**:
   ```bash
   npm install -g gh-pages
   gh-pages -d dist
   ```

## 🔐 Environment Configuration

### Backend Production Environment

```env
# Server
NODE_ENV=production
PORT=5000

# Database (Update with your production DB)
DB_HOST=your-production-db-host
DB_USER=your-db-user
DB_PASSWORD=strong-password-here
DB_NAME=notes_app
DB_PORT=3306

# JWT (Generate strong secret)
JWT_SECRET=your-very-strong-jwt-secret-min-32-chars
JWT_EXPIRE=7d

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=uploads

# CORS (Your frontend URL)
FRONTEND_URL=https://your-app.vercel.app
```

### Frontend Production Environment

```env
# API URL (Your backend URL)
VITE_API_URL=https://your-backend.onrender.com/api
```

### Generating Secure Secrets

**JWT Secret** (minimum 32 characters):
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Database Password**:
Use a password generator with:
- At least 16 characters
- Mix of uppercase, lowercase, numbers, symbols
- Avoid common patterns

## ✅ Post-Deployment

### 1. Test Backend

```bash
# Health check
curl https://your-backend-url.com/api/health

# Register test user
curl -X POST https://your-backend-url.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 2. Test Frontend

1. Open frontend URL in browser
2. Register a new account
3. Login
4. Upload a test PDF
5. Search for notes
6. Download a note
7. Check profile page

### 3. Monitor Logs

**Render**:
- Go to Dashboard → Logs
- Monitor for errors

**Vercel**:
- Go to Deployments → View Logs
- Check build and runtime logs

**Railway**:
- Go to Deployments → Logs
- Monitor application logs

### 4. Setup Custom Domain (Optional)

**Vercel**:
1. Project Settings → Domains
2. Add your domain
3. Configure DNS records

**Render**:
1. Dashboard → Settings → Custom Domain
2. Add domain and configure DNS

### 5. Enable HTTPS

Both Vercel and Render provide automatic HTTPS. Ensure your frontend uses HTTPS URLs for API calls.

## 🔧 Troubleshooting

### CORS Errors

**Problem**: Frontend can't connect to backend
**Solution**: 
- Verify `FRONTEND_URL` in backend env vars
- Check CORS configuration in `server.js`
- Ensure frontend URL is correct

### Database Connection Failed

**Problem**: Backend can't connect to database
**Solution**:
- Verify all DB credentials
- Check database is accessible from backend IP
- Test connection with MySQL client

### File Upload Fails

**Problem**: PDF uploads don't work in production
**Solution**:
- Check `UPLOAD_DIR` is writable
- Verify `MAX_FILE_SIZE` is set
- Consider using cloud storage (AWS S3, Cloudinary) for production

### Build Fails

**Problem**: Frontend build fails on deployment
**Solution**:
- Check Node version matches local
- Verify all dependencies are in `package.json`
- Check build logs for specific errors

## 🚀 Performance Optimization

### Backend

1. **Enable compression**:
   ```javascript
   const compression = require('compression');
   app.use(compression());
   ```

2. **Add rate limiting**:
   ```javascript
   const rateLimit = require('express-rate-limit');
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 100
   });
   app.use('/api/', limiter);
   ```

3. **Implement caching**:
   - Use Redis for session storage
   - Cache frequently accessed data

### Frontend

1. **Code splitting**: Already handled by Vite
2. **Image optimization**: Compress images
3. **Lazy loading**: Implement for routes

## 📊 Monitoring

### Backend Monitoring

- **Render**: Built-in metrics
- **Custom**: Use services like DataDog, New Relic

### Frontend Monitoring

- **Vercel Analytics**: Enable in dashboard
- **Google Analytics**: Add tracking code

## 🔄 CI/CD Setup

### GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Render
        # Configure Render deploy hook
        
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        # Configure Vercel deploy
```

## 📝 Maintenance

### Regular Tasks

- [ ] Monitor error logs weekly
- [ ] Update dependencies monthly
- [ ] Backup database weekly
- [ ] Review security updates
- [ ] Check disk space usage

### Updates

```bash
# Update backend dependencies
cd backend
npm update
npm audit fix

# Update frontend dependencies
cd frontend
npm update
npm audit fix
```

## 🎉 Success!

Your College Notes Sharing Platform should now be live and accessible to users worldwide!

**Important Links**:
- Frontend: https://your-app.vercel.app
- Backend API: https://your-backend.onrender.com
- Database: Your database platform dashboard

---

**Need Help?** Check deployment platform documentation or open an issue on GitHub.
