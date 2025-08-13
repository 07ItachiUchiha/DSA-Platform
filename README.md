# 🚀 AlgoForge DSA Platform

A comprehensive **Data Structures & Algorithms** learning platform with an integrated online compiler, built with React, TypeScript, and modern web technologies.

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat&logo=react&logoColor=white)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.8-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4.1-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

## ✨ Features

### 📚 **DSA Learning Platform**
- **Comprehensive Curriculum**: 750+ curated DSA questions from zero to hero
- **Progress Tracking**: Visual progress indicators and completion tracking
- **Multiple Languages**: Support for C++, Python, Java, JavaScript, C#, and Go
- **Difficulty Levels**: Easy, Medium, and Hard questions with smart filtering
- **Bookmarking System**: Save important questions for later review
- **Search & Filter**: Advanced search functionality across topics and questions

### 💻 **Online Compiler**
- **Multi-Language Support**: Code in 6+ programming languages
- **VS Code Experience**: Monaco Editor with syntax highlighting and auto-completion
- **Real-Time Execution**: Judge0 API integration for code compilation and execution
- **Interactive I/O**: Custom input handling and formatted output display
- **File Operations**: Upload/download code files
- **Practice Modes**: Free practice, DSA problems, and tutorials

### 🌙 **Dark Mode**
- **System Preference Detection**: Automatically detects user's system theme
- **Manual Toggle**: Easy toggle between light and dark modes
- **Persistent Settings**: Remembers user preference across sessions
- **Smooth Transitions**: Beautiful animations between mode switches
- **Complete Coverage**: Dark mode support across all components

### 🎯 **User Experience**
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Progress Dashboard**: Beautiful cards showing completion stats and streaks
- **Authentication Ready**: Built-in authentication system with Supabase
- **Performance Optimized**: Fast loading and smooth interactions

## 🛠️ Tech Stack

### **Frontend**
- **React 18.3.1** - Modern React with hooks and functional components
- **TypeScript 5.5.3** - Type-safe development experience
- **Vite 5.4.8** - Lightning-fast build tool and development server
- **TailwindCSS 3.4.1** - Utility-first CSS framework

### **Code Editor**
- **Monaco Editor** - VS Code's editor for web (via @monaco-editor/react)
- **Judge0 API** - Code compilation and execution service
- **Multi-language Support** - C++, Python, Java, JavaScript, C#, Go

### **State Management**
- **React Context** - For dark mode and authentication state
- **Custom Hooks** - Reusable logic for progress tracking and localStorage

### **UI/UX**
- **Lucide React** - Beautiful, consistent icon library
- **CSS Transitions** - Smooth animations and hover effects
- **Responsive Grid** - Mobile-first responsive design

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/07ItachiUchiha/DSA-Platform.git
   cd DSA-Platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
src/
├── components/           # React components
│   ├── CodeEditor.tsx   # Monaco editor with compiler integration
│   ├── OnlineCompiler.tsx # Main compiler interface
│   ├── DarkModeToggle.tsx # Dark mode toggle button
│   ├── Header.tsx       # Application header
│   ├── ProgressCard.tsx # Progress dashboard
│   ├── FilterBar.tsx    # Search and filter functionality
│   ├── TopicCard.tsx    # DSA topic cards
│   └── QuestionItem.tsx # Individual question items
├── contexts/            # React contexts
│   ├── DarkModeContext.tsx # Dark mode state management
│   └── SupabaseAuthContext.tsx # Authentication context
├── hooks/               # Custom React hooks
│   ├── useDSAProgress.ts # Progress tracking logic
│   └── useLocalStorage.ts # localStorage utilities
├── services/            # External services
│   └── compilerService.ts # Judge0 API integration
├── data/                # Static data and configurations
│   ├── dsaData.ts       # DSA questions and topics
│   └── languages.ts     # Programming language configurations
├── types/               # TypeScript type definitions
│   └── index.ts         # Shared interfaces and types
└── assets/              # Static assets
    └── dsaData.csv      # DSA questions dataset
```

## 🎯 Key Features Deep Dive

### **Online Compiler**
- **Real-time Compilation**: Powered by Judge0 API for accurate code execution
- **Professional Editor**: Monaco Editor provides VS Code experience in the browser
- **Multi-language Support**: Write code in your preferred programming language
- **Interactive I/O**: Handle custom input and view formatted output
- **File Management**: Upload existing code files or download your solutions

### **DSA Learning Platform**
- **Structured Learning**: 750+ questions organized by topics and difficulty
- **Progress Tracking**: Visual indicators for completion rates and learning streaks
- **Smart Filtering**: Find questions by difficulty, completion status, or topic
- **Bookmarking**: Save important questions for quick access

### **Dark Mode**
- **Automatic Detection**: Respects user's system preference
- **Manual Control**: Toggle between light and dark themes
- **Complete Integration**: All components support dark mode
- **Smooth Transitions**: Beautiful animations between mode switches

## 🔧 Configuration

### **Environment Variables**
Create a `.env` file in the root directory:

```env
# Judge0 API Configuration (Optional - has fallback)
VITE_JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
VITE_JUDGE0_API_KEY=your_rapidapi_key_here

# Supabase Configuration (Optional)
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### **Language Support**
The platform supports the following programming languages:
- **C++** (GCC 9.2.0)
- **Python** (3.8.1)
- **Java** (OpenJDK 13.0.1)
- **JavaScript** (Node.js 12.14.0)
- **C#** (Mono 6.6.0.161)
- **Go** (1.13.5)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### **Development Workflow**
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Judge0** - For providing the code execution API
- **Monaco Editor** - For the amazing code editor experience
- **Lucide** - For the beautiful icon library
- **TailwindCSS** - For the utility-first CSS framework
- **React Community** - For the amazing ecosystem and tools

## 📧 Contact

**Itachi Uchiha** - [@07ItachiUchiha](https://github.com/07ItachiUchiha)

Project Link: [https://github.com/07ItachiUchiha/DSA-Platform](https://github.com/07ItachiUchiha/DSA-Platform)

---

⭐ **Star this repository if you found it helpful!**

🚀 **Happy Coding and Learning!**
