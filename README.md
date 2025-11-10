# 📚 NotesBuddy - Your Study Companion

A production-ready, full-stack web application that enables students to share, discover, and download educational resources. Built with modern technologies for a seamless and responsive user experience.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.2.0-blue)
![MySQL](https://img.shields.io/badge/mysql-8.0-orange)

## 📋 Overview

**NotesBuddy** is your ultimate study companion that enables students to upload, share, search, and download educational PDF notes. It features secure authentication, advanced search with multiple filters, privacy controls, like system, and comprehensive user profiles with statistics tracking.

## 🛠️ Tech Stack

### **Frontend**
![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4.21-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.3.6-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-6.20.1-CA4245?style=for-the-badge&logo=react-router&logoColor=white)

- **React 18.2.0** - UI library for building interactive interfaces
- **Vite 5.4.21** - Lightning-fast build tool and dev server
- **TailwindCSS 3.3.6** - Utility-first CSS framework with custom animations
- **React Router DOM 6.20.1** - Client-side routing and navigation
- **Axios** - Promise-based HTTP client for API requests
- **React Hot Toast** - Beautiful, customizable toast notifications

### **Backend**
![Node.js](https://img.shields.io/badge/Node.js-16+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18.2-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-000000?style=for-the-badge&logo=json-web-tokens&logoColor=white)

- **Node.js** - JavaScript runtime environment
- **Express 4.18.2** - Fast, unopinionated web framework
- **MySQL2 3.6.5** - MySQL database driver with promise support
- **bcryptjs** - Password hashing for secure authentication
- **jsonwebtoken** - JWT implementation for authentication
- **Multer** - Middleware for handling multipart/form-data (file uploads)
- **Express Validator** - Middleware for request validation and sanitization

### ✨ Key Features

#### 📝 Core Features
- **Upload & Share Notes** - Upload PDF notes with metadata (subject, semester, description)
- **Advanced Search** - Search by title, subject, semester, or uploader with multiple filters
- **Privacy Controls** - Toggle notes between public and private visibility
- **Like System** - Like your favorite notes and track popular content
- **Download Tracking** - Download notes with automatic counter incrementation
- **User Authentication** - Secure JWT-based registration and login
- **Profile Management** - Update profile, change password, view statistics
- **Account Deletion** - Complete account removal with data cleanup

#### 🎯 Advanced Features
- **View Counter** - Track note popularity with automatic view counting
- **Responsive Design** - Mobile-first design optimized for all screen sizes
- **Real-time Notifications** - Toast notifications for all user actions
- **Pagination** - Efficient navigation through large note collections
- **Protected Routes** - Role-based access control for authenticated users
- **Confirmation Modals** - User-friendly confirmations for logout and privacy changes
- **Search Persistence** - Maintain search state across pagination
- **Sorting Options** - Sort by date, downloads, views, likes, or popularity

## 🏗️ Project Structure

```
notesbuddy/
├── backend/                    # Node.js + Express backend
│   ├── config/                # Database & configuration
│   ├── controllers/           # Request handlers
│   ├── middleware/            # Custom middleware
│   ├── models/                # Database models
│   ├── routes/                # API routes
│   ├── utils/                 # Helper functions
│   ├── uploads/               # PDF storage
│   ├── .env.example           # Environment template
│   ├── package.json
│   ├── server.js              # Entry point
│   └── README.md
│
├── frontend/                  # React frontend
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── context/           # Context providers
│   │   ├── hooks/             # Custom hooks
│   │   ├── pages/             # Page components
│   │   ├── services/          # API service
│   │   ├── App.jsx            # Main component
│   │   └── main.jsx           # Entry point
│   ├── .env.example           # Environment template
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
│
└── README.md                  # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd college-notes-platform
```

2. **Setup Backend**:
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run init-db
npm run dev
```

3. **Setup Frontend** (in a new terminal):
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with backend API URL
npm run dev
```

4. **Access the application**:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  passwordHash TEXT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Notes Table
```sql
CREATE TABLE notes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  subject VARCHAR(100) NOT NULL,
  semester VARCHAR(50) NOT NULL,
  filePath VARCHAR(255) NOT NULL,
  uploadedBy INT NOT NULL,
  downloads INT DEFAULT 0,
  uploadedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uploadedBy) REFERENCES users(id) ON DELETE CASCADE
);
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Notes
- `POST /api/notes/upload` - Upload note (protected)
- `GET /api/notes/all` - Get all notes with pagination
- `GET /api/notes/search?q=query` - Search notes
- `GET /api/notes/:id` - Get note by ID
- `GET /api/notes/download/:id` - Download note PDF
- `DELETE /api/notes/delete/:id` - Delete note (protected)
- `GET /api/notes/my/notes` - Get user's notes (protected)

## 🔧 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=notes_app
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
MAX_FILE_SIZE=10485760
UPLOAD_DIR=uploads
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 📦 Dependencies

### Backend
- express - Web framework
- mysql2 - MySQL client
- bcryptjs - Password hashing
- jsonwebtoken - JWT authentication
- multer - File upload
- express-validator - Input validation
- cors - Cross-origin resource sharing
- dotenv - Environment variables

### Frontend
- react - UI library
- react-router-dom - Routing
- axios - HTTP client
- react-hot-toast - Notifications
- tailwindcss - CSS framework
- vite - Build tool

## 🚀 Deployment

### Backend Deployment (Render/Railway)
1. Push code to GitHub
2. Create new Web Service
3. Set environment variables
4. Deploy MySQL database (PlanetScale/DigitalOcean)
5. Update DB connection in environment

### Frontend Deployment (Vercel/Netlify)
1. Build project: `npm run build`
2. Deploy `dist` folder
3. Set `VITE_API_URL` environment variable
4. Configure build command: `npm run build`
5. Configure output directory: `dist`

### Database Hosting Options
- **PlanetScale**: Serverless MySQL with generous free tier
- **DigitalOcean**: Managed MySQL databases
- **AWS RDS**: Amazon's managed database service
- **Railway**: All-in-one platform with database support

## 🔐 Security Features

- Password hashing with bcrypt (10 salt rounds)
- JWT token authentication
- Input validation and sanitization
- SQL injection protection (parameterized queries)
- File type and size validation
- CORS configuration
- Environment-based secrets
- Protected routes
- Error message sanitization

## 📱 Pages & Features

### Public Pages
- **Dashboard**: Landing page with features overview
- **Login**: User authentication
- **Register**: New user registration
- **Notes List**: Browse all available notes
- **Note Details**: View individual note information
- **Search**: Find notes by keyword

### Protected Pages
- **Upload**: Upload new PDF notes
- **Profile**: View statistics and manage uploads

## 🎨 UI/UX Features

- Responsive design (mobile, tablet, desktop)
- Loading states and skeleton screens
- Toast notifications for user feedback
- Form validation with error messages
- Drag-and-drop file upload
- Pagination for large datasets
- Search with real-time filtering
- Accessible (ARIA labels, keyboard navigation)

## 🧪 Testing

### Backend Testing
```bash
cd backend
# Test database connection
npm run init-db

# Test API endpoints
curl http://localhost:5000/api/health
```

### Frontend Testing
```bash
cd frontend
# Start development server
npm run dev

# Build for production
npm run build
npm run preview
```

## 📖 API Documentation

Detailed API documentation is available in the backend README. Example requests:

**Register User**:
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Upload Note**:
```bash
POST http://localhost:5000/api/notes/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

title: Data Structures Notes
description: Complete DSA notes
subject: Computer Science
semester: 3
file: <PDF file>
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 👥 Authors

College Notes Sharing Platform Team

## 🙏 Acknowledgments

- Express.js team for the excellent framework
- React team for the amazing library
- TailwindCSS for the utility-first CSS framework
- MySQL team for the reliable database

## 📞 Support

For issues, questions, or contributions, please:
- Open an issue on GitHub
- Contact the development team
- Check the documentation

---

**Built with ❤️ for students, by students**
