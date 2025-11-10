# Application Architecture & Flow

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    React Frontend                         │  │
│  │                  (Port 3000 - Vite)                      │  │
│  │                                                           │  │
│  │  Components:                    Pages:                   │  │
│  │  • Navbar                       • Dashboard              │  │
│  │  • NoteCard                     • Login/Register         │  │
│  │  • SearchBar                    • NotesList              │  │
│  │  • FileUpload                   • Upload                 │  │
│  │  • Pagination                   • Profile                │  │
│  │  • Loader                       • NoteDetails            │  │
│  │                                                           │  │
│  │  State Management:              Routing:                 │  │
│  │  • AuthContext                  • React Router DOM       │  │
│  │  • NotesContext                 • Protected Routes       │  │
│  │                                                           │  │
│  │  HTTP Client:                                            │  │
│  │  • Axios with Interceptors                              │  │
│  │  • JWT Token Attachment                                 │  │
│  │  • Error Handling                                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕ HTTP/HTTPS
                        (REST API Calls)
┌─────────────────────────────────────────────────────────────────┐
│                        SERVER LAYER                              │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                 Express.js Backend                        │  │
│  │                   (Port 5000)                            │  │
│  │                                                           │  │
│  │  Middleware:                    Routes:                  │  │
│  │  • CORS                         • /api/auth/*            │  │
│  │  • JSON Parser                  • /api/notes/*           │  │
│  │  • Auth Middleware              • /api/health            │  │
│  │  • Error Handler                                         │  │
│  │  • Validator                                             │  │
│  │  • Multer (File Upload)                                  │  │
│  │                                                           │  │
│  │  Controllers:                   Models:                  │  │
│  │  • authController               • User                   │  │
│  │  • notesController              • Note                   │  │
│  │                                                           │  │
│  │  Utils:                         Config:                  │  │
│  │  • auth.js (JWT/Bcrypt)         • db.js                  │  │
│  │  • fileValidator.js             • multer.js              │  │
│  │  • response.js                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕ SQL Queries
                        (mysql2/promise)
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                              │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    MySQL Database                         │  │
│  │                                                           │  │
│  │  Tables:                                                  │  │
│  │  ┌─────────────────┐      ┌────────────────────────┐    │  │
│  │  │     users       │      │        notes           │    │  │
│  │  ├─────────────────┤      ├────────────────────────┤    │  │
│  │  │ id (PK)         │◄─────│ uploadedBy (FK)        │    │  │
│  │  │ name            │      │ id (PK)                │    │  │
│  │  │ email (UNIQUE)  │      │ title                  │    │  │
│  │  │ passwordHash    │      │ description            │    │  │
│  │  │ createdAt       │      │ subject                │    │  │
│  │  └─────────────────┘      │ semester               │    │  │
│  │                           │ filePath               │    │  │
│  │  Indexes:                │ downloads              │    │  │
│  │  • email                 │ uploadedAt             │    │  │
│  │  • subject               └────────────────────────┘    │  │
│  │  • semester                                            │  │
│  │  • uploadedBy                                          │  │
│  │  • uploadedAt                                          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                      FILE STORAGE                                │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              backend/uploads/                             │  │
│  │                                                           │  │
│  │  • PDF Files                                             │  │
│  │  • Unique filenames                                      │  │
│  │  • Max size: 10MB                                        │  │
│  │  • Served as static files                                │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## User Flow Diagrams

### Registration & Login Flow

```
User
  │
  ├─► Register Form
  │    │
  │    ├─► Validate Input (Frontend)
  │    │
  │    ├─► POST /api/auth/register
  │    │    │
  │    │    ├─► Validate Input (Backend)
  │    │    │
  │    │    ├─► Check Email Exists
  │    │    │
  │    │    ├─► Hash Password (Bcrypt)
  │    │    │
  │    │    ├─► Insert to Database
  │    │    │
  │    │    ├─► Generate JWT Token
  │    │    │
  │    │    └─► Return User + Token
  │    │
  │    ├─► Store Token in LocalStorage
  │    │
  │    ├─► Update AuthContext
  │    │
  │    └─► Redirect to /notes
  │
  └─► Login Form
       │
       ├─► Validate Input
       │
       ├─► POST /api/auth/login
       │    │
       │    ├─► Find User by Email
       │    │
       │    ├─► Compare Password (Bcrypt)
       │    │
       │    ├─► Generate JWT Token
       │    │
       │    └─► Return User + Token
       │
       ├─► Store Token
       │
       └─► Redirect to /notes
```

### Note Upload Flow

```
User (Authenticated)
  │
  ├─► Navigate to /upload
  │    │
  │    ├─► Protected Route Check
  │    │    │
  │    │    └─► Verify JWT Token
  │    │
  │    └─► Show Upload Form
  │
  ├─► Fill Form Fields
  │    ├─► Title
  │    ├─► Description
  │    ├─► Subject
  │    ├─► Semester
  │    └─► Select/Drop PDF File
  │
  ├─► Validate File (Frontend)
  │    ├─► Check type: application/pdf
  │    ├─► Check size: < 10MB
  │    └─► Show preview
  │
  ├─► Submit Form
  │    │
  │    ├─► Create FormData
  │    │
  │    ├─► POST /api/notes/upload
  │    │    │
  │    │    ├─► Auth Middleware
  │    │    │    └─► Verify JWT
  │    │    │
  │    │    ├─► Multer Middleware
  │    │    │    ├─► Validate MIME type
  │    │    │    ├─► Validate size
  │    │    │    ├─► Generate unique filename
  │    │    │    └─► Save to /uploads
  │    │    │
  │    │    ├─► Validate Input Fields
  │    │    │
  │    │    ├─► Insert to Database
  │    │    │    ├─► title
  │    │    │    ├─► description
  │    │    │    ├─► subject
  │    │    │    ├─► semester
  │    │    │    ├─► filePath
  │    │    │    └─► uploadedBy (from JWT)
  │    │    │
  │    │    └─► Return Success
  │    │
  │    ├─► Show Toast Notification
  │    │
  │    └─► Redirect to /notes
  │
  └─► View Uploaded Note
```

### Search & Browse Flow

```
User
  │
  ├─► Navigate to /notes
  │    │
  │    ├─► GET /api/notes/all?page=1&limit=20
  │    │    │
  │    │    ├─► Query Database
  │    │    │    ├─► SELECT with JOIN users
  │    │    │    ├─► ORDER BY uploadedAt DESC
  │    │    │    ├─► LIMIT & OFFSET
  │    │    │    └─► Get total count
  │    │    │
  │    │    └─► Return notes + pagination
  │    │
  │    └─► Display Note Cards
  │
  ├─► Use Search Bar
  │    │
  │    ├─► Enter query
  │    │
  │    ├─► GET /api/notes/search?q=query
  │    │    │
  │    │    ├─► Query Database
  │    │    │    └─► WHERE title LIKE '%query%'
  │    │    │        OR subject LIKE '%query%'
  │    │    │        OR semester LIKE '%query%'
  │    │    │
  │    │    └─► Return matching notes
  │    │
  │    └─► Display Results
  │
  ├─► Click on Note Card
  │    │
  │    ├─► Navigate to /notes/:id
  │    │
  │    ├─► GET /api/notes/:id
  │    │    │
  │    │    ├─► Query Database
  │    │    │    └─► SELECT with JOIN users
  │    │    │
  │    │    └─► Return note details
  │    │
  │    └─► Display Note Details Page
  │
  └─► Click Download
       │
       ├─► GET /api/notes/download/:id
       │    │
       │    ├─► Find note in database
       │    │
       │    ├─► Increment download counter
       │    │    └─► UPDATE notes SET downloads++
       │    │
       │    ├─► Read file from /uploads
       │    │
       │    └─► Send file as attachment
       │
       └─► Save PDF to Downloads
```

### Authentication Flow (Token-based)

```
┌────────────┐                 ┌─────────────┐                ┌──────────────┐
│   Client   │                 │   Backend   │                │   Database   │
└─────┬──────┘                 └──────┬──────┘                └──────┬───────┘
      │                               │                              │
      │  1. Login Request             │                              │
      ├──────────────────────────────►│                              │
      │  (email, password)            │                              │
      │                               │  2. Query User               │
      │                               ├─────────────────────────────►│
      │                               │                              │
      │                               │  3. User Data                │
      │                               │◄─────────────────────────────┤
      │                               │                              │
      │                               │  4. Verify Password          │
      │                               │     (bcrypt.compare)         │
      │                               │                              │
      │                               │  5. Generate JWT             │
      │                               │     (jwt.sign)               │
      │                               │                              │
      │  6. Return Token              │                              │
      │◄──────────────────────────────┤                              │
      │                               │                              │
      │  7. Store Token               │                              │
      │     (localStorage)            │                              │
      │                               │                              │
      │  8. API Request               │                              │
      │     + Token in Header         │                              │
      ├──────────────────────────────►│                              │
      │  Authorization: Bearer <token>│                              │
      │                               │  9. Verify Token             │
      │                               │     (jwt.verify)             │
      │                               │                              │
      │                               │  10. Extract User ID         │
      │                               │                              │
      │                               │  11. Proceed with Request    │
      │                               │                              │
      │  12. Response                 │                              │
      │◄──────────────────────────────┤                              │
      │                               │                              │
```

## Data Flow

### Upload Note Data Flow

```
User Input
    │
    ├─► FormData Creation
    │   ├─► title: string
    │   ├─► description: string
    │   ├─► subject: string
    │   ├─► semester: string
    │   └─► file: File (PDF)
    │
    ↓
Axios Request
    │
    ├─► Add JWT Token Header
    ├─► Set Content-Type: multipart/form-data
    │
    ↓
Express Middleware Chain
    │
    ├─► 1. CORS
    ├─► 2. Auth Middleware (verify JWT)
    ├─► 3. Multer (process file)
    │   ├─► Validate MIME type
    │   ├─► Check file size
    │   ├─► Generate unique filename
    │   └─► Save to /uploads
    ├─► 4. Express Validator (validate fields)
    │
    ↓
Controller
    │
    ├─► Extract data from req.body
    ├─► Extract file from req.file
    ├─► Extract user ID from req.user
    │
    ↓
Model
    │
    ├─► Create database record
    │   └─► INSERT INTO notes (...)
    │
    ↓
Response
    │
    ├─► Success: 201 Created
    ├─► Data: { note: {...} }
    │
    ↓
Frontend
    │
    ├─► Update NotesContext
    ├─► Show success toast
    └─► Redirect to /notes
```

## Component Hierarchy

```
App
├── AuthProvider
│   └── NotesProvider
│       ├── Router
│       │   ├── Navbar
│       │   └── Routes
│       │       ├── Dashboard (public)
│       │       ├── Login (public)
│       │       ├── Register (public)
│       │       ├── NotesList (public)
│       │       │   ├── SearchBar
│       │       │   ├── NoteCard (multiple)
│       │       │   │   └── Delete button (if owner)
│       │       │   └── Pagination
│       │       ├── NoteDetails (public)
│       │       │   └── Download button
│       │       ├── ProtectedRoute (Upload)
│       │       │   └── Upload
│       │       │       └── FileUpload
│       │       └── ProtectedRoute (Profile)
│       │           └── Profile
│       │               ├── Stats display
│       │               └── NoteCard (user's notes)
│       └── Toaster (notifications)
```

## State Management Flow

```
┌─────────────────────────────────────────────────────────┐
│                   AuthContext                           │
│                                                         │
│  State:                                                 │
│  • user: { id, name, email }                           │
│  • isAuthenticated: boolean                            │
│  • loading: boolean                                    │
│                                                         │
│  Methods:                                              │
│  • login(email, password)                              │
│  • register(name, email, password)                     │
│  • logout()                                            │
│  • updateProfile(data)                                 │
│                                                         │
│  Storage:                                              │
│  • localStorage.token                                  │
│  • localStorage.user                                   │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                  NotesContext                           │
│                                                         │
│  State:                                                 │
│  • notes: Array<Note>                                  │
│  • loading: boolean                                    │
│  • pagination: { page, total, limit }                 │
│                                                         │
│  Methods:                                              │
│  • fetchNotes(page, limit)                            │
│  • searchNotes(query)                                 │
│  • uploadNote(formData)                               │
│  • getNoteById(id)                                    │
│  • downloadNote(id, title)                            │
│  • deleteNote(id)                                     │
│  • getMyNotes()                                       │
└─────────────────────────────────────────────────────────┘
```

This architecture ensures:
✅ Separation of concerns
✅ Scalability
✅ Maintainability
✅ Security
✅ Performance
