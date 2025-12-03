# My info

Hi this is Soham Tapse. I build this project in 3 to 4 hrs there are many bugs like some time the ai gooes on loop and frontend also not that good and there is no auth etc. I tried to create only the core function in given time.

# Voice Agent Restaurant Booking System

A voice-controlled restaurant booking application that uses speech recognition to collect booking information and stores it in a database. The system features real-time voice interaction with AI-powered responses and weather suggestions.

---

## 🎯 Approach & Design Strategy

### Problem Statement

Create a conversational AI voice agent that guides users through a restaurant booking process with natural language understanding, real-time voice I/O, and persistent data storage.

### Solution Approach

#### **Frontend Strategy: Event-Driven Voice Flow**

- **Speech Recognition**: Use native Web Speech API for cost-free, browser-based voice input
- **Fresh Instance Recreation**: Create a new speech recognition instance after each user input to prevent API lockup and enable continuous multi-turn conversation
- **5-Second Listening Gap**: Add intentional delay after agent speaks to allow TTS completion before listening again
- **Live Subtitles**: Display both user and agent speech simultaneously for accessibility and debugging
- **Client-Side State**: Minimal state tracking; delegate conversation logic to backend

#### **Backend Strategy: Stateful NLP with Progressive Steps**

- **Step-Based Flow**: Divide booking into 8 sequential steps with validation at each stage
- **Session Persistence**: Use in-memory Map to track user progress per userId
- **Pattern Matching + NLP**: Combine regex patterns with natural language parsing (Chrono.js for dates, word-to-number mapping for guests)
- **Database on Completion**: Only save booking to MongoDB when all 8 steps are complete
- **Weather Integration**: Fetch real-time weather data before seating preference to make data-driven suggestions
- **Stateless Individual Responses**: Each API response is independent; backend doesn't rely on HTTP session state

#### **Database Strategy: Document-Oriented Storage**

- **MongoDB for Flexibility**: NoSQL allows easy schema evolution and nested data (e.g., weatherInfo object)
- **Single Booking Collection**: Simple, denormalized schema for fast inserts
- **Timestamp Tracking**: Auto-capture `createdAt` for audit trails and analytics

#### **Communication Flow**

```
Browser Speech API → User Input → REST API → NLP Engine → Database
Database ← Booking Confirmation ← Response Generation ← Pattern Match
Text-to-Speech ← Response ← JSON Response ← Backend
```

### Why This Approach?

| Decision                        | Reason                                                           |
| ------------------------------- | ---------------------------------------------------------------- |
| **Web Speech API**              | No backend TTS cost; browser-native; works offline partially     |
| **Fresh Recognition Instances** | Prevents WebKit/Chrome speech recognition from hanging           |
| **5-Second Gap**                | Allows TTS to complete; prevents overlapping user/agent speech   |
| **In-Memory Sessions**          | Fast, no DB queries; sufficient for demo; easy to scale to Redis |
| **Step-Based Validation**       | Clear error handling; guides users through happy path            |
| **Pattern Matching**            | Simple, fast, interpretable; no complex ML model overhead        |
| **Lazy DB Saves**               | Reduces writes; only stores confirmed bookings; ACID compliance  |
| **OpenWeatherMap**              | Free tier; simple API; demonstrates external integrations        |

---

## 📋 Table of Contents

- [Approach & Design Strategy](#-approach--design-strategy)
- [Overview](#-overview)
- [Tech Stack](#️-tech-stack)
- [Features](#-features)
- [Project Structure](#-project-structure)
- [Frontend](#-frontend)
- [Backend](#-backend)
- [Database](#-database)
- [Installation & Setup](#-installation--setup)
- [Running the Application](#-running-the-application)
- [How It Works](#️-how-it-works)
- [API Endpoints](#-api-endpoints)

---

## 🎯 Overview

This application provides a conversational voice interface for restaurant booking. Users can speak naturally to the AI agent, which:

- Listens and transcribes user speech
- Guides users through a booking flow
- Fetches real-time weather data
- Saves bookings to a database
- Provides voice feedback with subtitles

---

## 🛠️ Tech Stack

### Frontend

- **React 19** - UI framework for building interactive components
- **Vite 7** - Fast development server and build tool
- **Web Speech API** - Browser's native speech recognition
- **Web Speech Synthesis API** - Text-to-speech functionality
- **Tailwind CSS** - Utility-first CSS framework

### Backend

- **Node.js** - JavaScript runtime
- **Express 5** - Web framework for REST APIs
- **Mongoose 9** - MongoDB object modeling
- **Axios** - HTTP client for API calls
- **Chrono-node** - Natural language date parsing
- **CORS** - Cross-Origin Resource Sharing
- **Dotenv** - Environment variables management

### Database

- **MongoDB** - NoSQL database for storing bookings

### External APIs

- **OpenWeatherMap API** - Real-time weather data

---

## ✨ Features

- 🎤 **Speech Recognition** - Real-time voice input using Web Speech API
- 🔊 **Text-to-Speech** - AI responses spoken aloud
- 📝 **Live Subtitles** - Display both user and agent speech in real-time
- 🌦️ **Weather Integration** - Suggests seating based on weather conditions
- 📱 **Responsive UI** - Works on desktop and mobile browsers
- 💾 **Database Persistence** - All bookings saved to MongoDB
- 🔄 **Continuous Conversation** - Multi-turn dialogue without breaking
- ⏱️ **5-Second Listening Gap** - Time for agent to speak before next user input

---

## 📁 Project Structure

```
assignment_voice_agent/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── VoiceCaller.jsx         # Main voice interaction component
│   │   ├── App.jsx                     # Root app component
│   │   ├── main.jsx                    # Entry point
│   │   └── index.css                   # Global styles
│   ├── package.json                    # Frontend dependencies
│   └── vite.config.js                  # Vite configuration
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── agent.controller.js     # Request handler for /agent endpoint
│   │   ├── services/
│   │   │   ├── conversation.service.js # Booking logic & NLP
│   │   │   ├── weather.service.js      # OpenWeatherMap API integration
│   │   │   └── session.service.js      # User session management
│   │   ├── models/
│   │   │   └── booking.model.js        # MongoDB booking schema
│   │   ├── routes/
│   │   │   ├── agent.routes.js         # Voice agent API routes
│   │   │   └── booking.routes.js       # Booking management routes
│   │   ├── config/
│   │   │   └── db.js                   # MongoDB connection
│   │   ├── app.js                      # Express app setup
│   │   └── server.js                   # Server entry point
│   ├── package.json                    # Backend dependencies
│   └── .env                            # Environment variables
│
└── README.md                           # This file
```

---

## 🎨 Frontend

### Components

#### **VoiceCaller.jsx**

The main component that handles all voice interaction:

```jsx
<VoiceCaller />
```

**Features:**

- **Speech Recognition**: Uses `SpeechRecognition` API to listen to user input
- **Speech Synthesis**: Uses `SpeechSynthesisUtterance` to speak AI responses
- **Real-time Subtitles**: Shows both user speech and AI responses
- **User Session**: Persists `userId` in localStorage for session continuity

**Key Functions:**

- `getUserId()` - Gets or creates a unique user ID
- `startConversation()` - Initializes fresh speech recognition instance
- `restartListening()` - Waits 5 seconds then creates new recognition instance
- `speak(text)` - Outputs audio using text-to-speech

**UI:**

- Start/Stop buttons for conversation control
- User subtitle display
- Agent subtitle display

---

## 🔧 Backend

### Architecture

The backend follows a **layered architecture**:

```
Request → Routes → Controller → Services → Models/Database
```

### Layers

#### **Routes** (`agent.routes.js`)

- `POST /agent` - Main endpoint for voice messages

#### **Controllers** (`agent.controller.js`)

- Validates incoming requests
- Calls conversation service
- Returns JSON response with `reply`

```javascript
{
  "reply": "Agent response text",
  "success": true
}
```

#### **Services**

**conversation.service.js**

- Manages 8-step booking flow
- Uses pattern matching and NLP for natural language understanding
- Tracks user progress per userId
- Integrates with weather service
- Saves bookings to MongoDB

**weather.service.js**

- Fetches real-time weather from OpenWeatherMap
- Returns weather condition and seating suggestion
- Handles API errors gracefully

**session.service.js**

- Manages in-memory user sessions
- Stores booking data during conversation
- Clears sessions after booking completion

#### **Models** (`booking.model.js`)

MongoDB schema for bookings:

```javascript
{
  customerName: String,
  numberOfGuests: Number,
  bookingDate: String,
  bookingTime: String,
  cuisinePreference: String,
  specialRequests: String,
  weatherInfo: Object,
  seatingPreference: String,
  status: String,
  createdAt: Date
}
```

---

## 🗄️ Database

### MongoDB

**Booking Schema:**

| Field               | Type   | Description                        |
| ------------------- | ------ | ---------------------------------- |
| `customerName`      | String | Guest's name                       |
| `numberOfGuests`    | Number | Party size (1-20)                  |
| `bookingDate`       | String | Reservation date                   |
| `bookingTime`       | String | Reservation time                   |
| `cuisinePreference` | String | Preferred cuisine                  |
| `specialRequests`   | String | Dietary or special notes           |
| `weatherInfo`       | Object | Weather data at booking time       |
| `seatingPreference` | String | "indoor" or "outdoor"              |
| `status`            | String | Booking status (e.g., "confirmed") |
| `createdAt`         | Date   | Timestamp of creation              |

**Connection:**

- Uses Mongoose for ODM (Object Document Mapping)
- Configured in `backend/src/config/db.js`

---

## 🚀 Installation & Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB (local or Atlas cloud)
- OpenWeatherMap API key

### Step 1: Clone/Setup Project

```bash
cd assignment_voice_agent
```

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017/restaurant_booking
WEATHER_KEY=your_openweathermap_api_key
PORT=5000
```

### Step 3: Frontend Setup

```bash
cd ../frontend
npm install
```

### Step 4: Start MongoDB

```bash
# Local MongoDB
mongod

# Or use MongoDB Atlas (cloud)
```

---

## ▶️ Running the Application

### Terminal 1: Start Backend

```bash
cd backend
npm install  # if not already done
node server.js
# or with auto-reload
npx nodemon server.js
```

Expected output:

```
Server running on port 5000
```

### Terminal 2: Start Frontend

```bash
cd frontend
npm install  # if not already done
npm run dev
```

Expected output:

```
VITE v7.2.4  ready in 500 ms

➜  Local:   http://localhost:5173/
```

### Step 3: Open Browser

Open `http://localhost:5173/` in your browser

---

## 🗣️ How It Works

### Conversation Flow

```
1. User clicks "Start Booking Call"
   ↓
2. App speaks: "Starting your booking call..."
   ↓
3. Speech Recognition starts listening (Listening…)
   ↓
4. User speaks (e.g., "Hello")
   ↓
5. Speech transcript sent to backend: POST /agent
   {
     "message": "Hello",
     "userId": "unique_id"
   }
   ↓
6. Backend processes with NLP and returns reply
   {
     "reply": "Hi! Welcome to Vaiu Restaurant Booking. What's your name?",
     "success": true
   }
   ↓
7. Frontend speaks reply and shows subtitles
   ↓
8. Waits 5 seconds (agent speaking time)
   ↓
9. New speech recognition instance created
   ↓
10. Cycle repeats until booking complete
```

### 8-Step Booking Process

| Step | Question         | Example Input                    |
| ---- | ---------------- | -------------------------------- |
| 1    | Greeting         | "Hello"                          |
| 2    | Name             | "John Smith"                     |
| 3    | Guests           | "5 guests" or "five"             |
| 4    | Date             | "December 15" or "2024-12-15"    |
| 5    | Time             | "7:00 PM" or "19:00"             |
| 6    | Cuisine          | "Italian" / "Indian" / "Chinese" |
| 7    | Special Requests | "Vegetarian" / "None"            |
| 8    | Seating          | "Indoor" or "Outdoor"            |

After step 8, booking is saved and confirmation ID is provided.

---

## 🔌 API Endpoints

### POST `/agent`

**Request:**

```json
{
  "message": "I'd like to book a table",
  "userId": "user_123_abc"
}
```

**Response:**

```json
{
  "reply": "Great! How many guests are you planning to bring?",
  "success": true
}
```

**Status Codes:**

- `200` - Success
- `400` - Missing message or userId
- `500` - Server error

---

## 🎯 Technologies Used & Why

| Technology     | Purpose           | Why Used                                      |
| -------------- | ----------------- | --------------------------------------------- |
| React          | UI Framework      | Component-based, reactive state management    |
| Web Speech API | Voice I/O         | Native browser support, no external libraries |
| Express        | Backend Framework | Lightweight, fast, easy routing               |
| MongoDB        | Database          | Flexible schema, scales well                  |
| Mongoose       | ORM               | Type safety for MongoDB, validation           |
| Chrono-node    | Date Parsing      | Converts natural language to dates            |
| OpenWeatherMap | Weather           | Real-time weather data integration            |
| CORS           | Security          | Allow frontend-backend communication          |
| Vite           | Build Tool        | Fast HMR (Hot Module Replacement)             |

---

## 📝 Notes

- Speech Recognition works best in Chrome, Edge, and Safari
- Requires HTTPS in production for Web Speech API
- OpenWeatherMap API key needed for weather features
- MongoDB must be running for booking persistence
- Front end and backend must run on different ports (5173 for frontend, 5000 for backend)

---

## 🤝 Contributing

Feel free to submit pull requests or report issues!

---

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

---

## 🎓 Learning Resources

- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Express.js Guide](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Hooks](https://react.dev/reference/react/hooks)
- [Vite Documentation](https://vitejs.dev/)

---

**Created:** December 2024  
**Project:** Voice Agent Restaurant Booking System
