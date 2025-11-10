# College Notes Sharing Platform - Backend

A production-ready RESTful API for a college notes sharing platform built with Node.js, Express, and MySQL.

## 🚀 Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Password Security**: Bcrypt password hashing
- **File Upload**: PDF file upload with validation
- **Search Functionality**: Search notes by title, subject, semester, or description
- **Download Tracking**: Automatic download counter increment
- **Authorization**: Users can only delete their own notes
- **Input Validation**: Express-validator for request validation
- **Error Handling**: Global error handler with consistent responses
- **Database**: MySQL with connection pooling
- **Clean Architecture**: MVC pattern with clear separation of concerns

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## 🛠️ Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Configure environment variables**:
Create a `.env` file in the backend root directory:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=notes_app
DB_PORT=3306

JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

MAX_FILE_SIZE=10485760
UPLOAD_DIR=uploads

FRONTEND_URL=http://localhost:3000
```

3. **Initialize the database**:
```bash
npm run init-db
```

Or manually import the schema:
```bash
mysql -u root -p < config/schema.sql
```

4. **Start the server**:

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## 📁 Project Structure

```
backend/
├── config/
│   ├── db.js              # Database connection pool
│   ├── initDatabase.js    # Database initialization script
│   ├── multer.js          # File upload configuration
│   └── schema.sql         # Database schema
├── controllers/
│   ├── authController.js  # Authentication logic
│   └── notesController.js # Notes management logic
├── middleware/
│   ├── auth.js            # JWT authentication middleware
│   ├── errorHandler.js    # Global error handling
│   └── validation.js      # Input validation rules
├── models/
│   ├── User.js            # User model
│   └── Note.js            # Note model
├── routes/
│   ├── authRoutes.js      # Auth endpoints
│   └── notesRoutes.js     # Notes endpoints
├── utils/
│   ├── auth.js            # Auth utilities (hashing, tokens)
│   ├── fileValidator.js   # File validation utilities
│   └── response.js        # Response helper functions
├── uploads/               # PDF storage directory
├── .env                   # Environment variables
├── .env.example           # Environment template
├── .gitignore
├── package.json
└── server.js              # Express app entry point
```

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user profile | Yes |
| PUT | `/api/auth/profile` | Update user profile | Yes |

### Notes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/notes/upload` | Upload a new note | Yes |
| GET | `/api/notes/all` | Get all notes (paginated) | No |
| GET | `/api/notes/search?q=query` | Search notes | No |
| GET | `/api/notes/:id` | Get note by ID | No |
| GET | `/api/notes/download/:id` | Download note PDF | No |
| DELETE | `/api/notes/delete/:id` | Delete note | Yes |
| GET | `/api/notes/my/notes` | Get user's notes | Yes |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health status |

## 📝 API Request Examples

### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Upload Note
```bash
POST /api/notes/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "title": "Data Structures Notes",
  "description": "Complete notes on DSA",
  "subject": "Computer Science",
  "semester": "3rd",
  "file": <PDF file>
}
```

### Search Notes
```bash
GET /api/notes/search?q=data%20structures&page=1&limit=20
```

## 🗄️ Database Schema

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

## 🔐 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- File type validation (PDFs only)
- File size limits
- SQL injection protection (parameterized queries)
- CORS configuration
- Error message sanitization

## 🚀 Deployment

### Using Render/Railway

1. Push code to GitHub
2. Create new Web Service on Render/Railway
3. Configure environment variables
4. Deploy MySQL database (PlanetScale, DigitalOcean, etc.)
5. Update `DB_HOST`, `DB_USER`, `DB_PASSWORD` in environment
6. Deploy application

### Using DigitalOcean

1. Create droplet with Node.js
2. Clone repository
3. Install dependencies
4. Setup MySQL database
5. Configure PM2 for process management
6. Setup Nginx as reverse proxy

## 📦 Dependencies

- **express**: Web framework
- **mysql2**: MySQL client with promise support
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **multer**: File upload handling
- **express-validator**: Input validation
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variable management

## 🧪 Testing

```bash
# Test database connection
npm run init-db

# Test API endpoints
curl http://localhost:5000/api/health
```

## 📄 License

MIT

## 👨‍💻 Author

College Notes Sharing Platform Team

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
