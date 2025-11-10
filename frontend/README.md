# College Notes Sharing Platform - Frontend

A modern, responsive React application for sharing and accessing educational notes built with Vite, React Router, and TailwindCSS.

## 🚀 Features

- **Modern UI**: Clean and responsive design using TailwindCSS
- **Authentication**: Secure login and registration with JWT
- **File Upload**: Drag-and-drop PDF upload with validation
- **Search**: Real-time search across notes by title, subject, or semester
- **Pagination**: Efficient browsing of large note collections
- **Download Tracking**: Automatic download counter
- **User Profiles**: View statistics and manage uploaded notes
- **Protected Routes**: Secure access to user-specific features
- **Toast Notifications**: User-friendly feedback for all actions
- **Accessibility**: ARIA labels and keyboard navigation support

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend API running (see backend README)

## 🛠️ Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Configure environment variables**:
Create a `.env` file in the frontend root:
```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

3. **Start development server**:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── FileUpload.jsx      # Drag-and-drop file uploader
│   │   ├── Loader.jsx           # Loading spinner
│   │   ├── Navbar.jsx           # Navigation bar
│   │   ├── NoteCard.jsx         # Note display card
│   │   ├── Pagination.jsx       # Pagination controls
│   │   ├── ProtectedRoute.jsx   # Route protection wrapper
│   │   └── SearchBar.jsx        # Search input component
│   ├── context/
│   │   ├── AuthContext.jsx      # Authentication state
│   │   └── NotesContext.jsx     # Notes state management
│   ├── hooks/
│   │   ├── useAuth.js           # Auth hook
│   │   └── useNotes.js          # Notes hook
│   ├── pages/
│   │   ├── Dashboard.jsx        # Home/landing page
│   │   ├── Login.jsx            # Login page
│   │   ├── Register.jsx         # Registration page
│   │   ├── NotesList.jsx        # Browse notes page
│   │   ├── NoteDetails.jsx      # Single note view
│   │   ├── Upload.jsx           # Upload notes page
│   │   └── Profile.jsx          # User profile page
│   ├── services/
│   │   └── api.js               # Axios instance & API calls
│   ├── App.jsx                  # Main app component
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── index.html                   # HTML template
├── package.json
├── tailwind.config.js           # TailwindCSS config
├── postcss.config.js            # PostCSS config
└── vite.config.js               # Vite config
```

## 🎨 Tech Stack

- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and dev server
- **React Router DOM**: Client-side routing
- **Axios**: HTTP client with interceptors
- **TailwindCSS**: Utility-first CSS framework
- **React Hot Toast**: Toast notifications
- **Context API**: State management

## 📱 Pages & Routes

| Route | Page | Auth Required | Description |
|-------|------|---------------|-------------|
| `/` | Dashboard | No | Landing page with features |
| `/login` | Login | No | User login |
| `/register` | Register | No | User registration |
| `/notes` | Notes List | No | Browse all notes |
| `/notes/:id` | Note Details | No | View single note |
| `/upload` | Upload | Yes | Upload new notes |
| `/profile` | Profile | Yes | User profile & stats |

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start dev server

# Production
npm run build        # Build for production
npm run preview      # Preview production build

# Linting
npm run lint         # Run ESLint
```

## 🎯 Key Features Explained

### Authentication Flow
- JWT tokens stored in localStorage
- Automatic token attachment via Axios interceptors
- Token verification on app load
- Automatic logout on token expiration

### File Upload
- Drag-and-drop interface
- PDF validation (type & size)
- Visual feedback during upload
- Error handling with toast notifications

### Search Functionality
- Real-time search across multiple fields
- Debounced input for performance
- Clear and reset functionality
- Search results highlighting

### State Management
- Context API for global state
- Custom hooks for easy access
- Persistent authentication state
- Optimistic UI updates

## 🚀 Deployment

### Deploy to Vercel

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Configure environment variables in Vercel dashboard

### Deploy to Netlify

1. Build the project:
```bash
npm run build
```

2. Deploy the `dist` folder to Netlify

3. Configure environment variables:
   - `VITE_API_URL`: Your backend API URL

### Environment Variables for Production

```env
VITE_API_URL=https://your-api-domain.com/api
```

## 🔐 Security Features

- XSS protection via React's built-in sanitization
- CSRF protection through JWT tokens
- Secure token storage
- Input validation on all forms
- File type and size validation
- Protected routes for authenticated users

## ♿ Accessibility

- Semantic HTML elements
- ARIA labels on interactive elements
- Keyboard navigation support
- Focus indicators
- Screen reader friendly
- Alt text for images and icons

## 🎨 Customization

### Changing Theme Colors

Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Your color palette
      }
    }
  }
}
```

### Modifying API Base URL

Edit `.env`:
```env
VITE_API_URL=http://your-api-url/api
```

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 👨‍💻 Support

For issues or questions, please open an issue on GitHub.
