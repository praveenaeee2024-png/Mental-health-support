# MindCare Pro - API Documentation

## 🌐 Base URL

```
http://localhost:5000/api
```

## 🔐 Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

## 📝 Authentication Endpoints

### Register (Signup)

**POST** `/auth/signup`

Register a new user account.

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "role": "patient"
  }'
```

**Request Body:**
```javascript
{
  "fullName": "John Doe",           // Required: Full name
  "email": "john@example.com",      // Required: Unique email
  "password": "SecurePass123",      // Required: Min 8 characters
  "role": "patient"                 // Required: patient|therapist|admin
}
```

**Response (201 Created):**
```javascript
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "patient"
  }
}
```

**Error Response (400):**
```javascript
{
  "success": false,
  "message": "Email already registered"
}
```

---

### Login

**POST** `/auth/login`

Authenticate user and receive JWT token.

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123",
    "role": "patient"
  }'
```

**Request Body:**
```javascript
{
  "email": "john@example.com",      // Required
  "password": "SecurePass123",      // Required
  "role": "patient"                 // Optional: Verify user role
}
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "patient",
    "avatar": "https://example.com/avatar.jpg"
  }
}
```

**Error Response (401):**
```javascript
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

### Verify Token

**POST** `/auth/verify`

Verify if JWT token is still valid.

```bash
curl -X POST http://localhost:5000/api/auth/verify \
  -H "Authorization: Bearer <your_token>"
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "message": "Token is valid",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "role": "patient"
  }
}
```

---

## 👤 User Endpoints

### Get Current User Profile

**GET** `/users/profile`

Retrieve logged-in user's profile information.

```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer <your_token>"
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "patient",
    "bio": "Seeking mental health support",
    "avatar": "https://example.com/avatar.jpg",
    "createdAt": "2026-04-08T12:00:00Z",
    "lastLogin": "2026-04-08T14:30:00Z"
  }
}
```

---

### Get All Therapists

**GET** `/users/therapists`

List all available therapists.

```bash
curl -X GET http://localhost:5000/api/users/therapists \
  -H "Authorization: Bearer <your_token>"
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "therapists": [
    {
      "id": "507f1f77bcf86cd799439012",
      "fullName": "Dr. Sarah Smith",
      "email": "dr.smith@example.com",
      "bio": "Licensed Clinical Psychologist",
      "specializations": ["anxiety", "depression"],
      "avatar": "https://example.com/therapist1.jpg"
    },
    {
      "id": "507f1f77bcf86cd799439013",
      "fullName": "Dr. James Johnson",
      "email": "dr.johnson@example.com",
      "bio": "Grief and Loss Specialist",
      "specializations": ["grief"],
      "avatar": "https://example.com/therapist2.jpg"
    }
  ]
}
```

---

## 🔄 Conversation Flow Endpoints

### Get All Conversation Flows

**GET** `/flows`

Retrieve available conversation flows (both public and user's private flows).

```bash
curl -X GET http://localhost:5000/api/flows \
  -H "Authorization: Bearer <your_token>"
```

**Query Parameters:**
- `flowType`: Filter by type (anxiety, depression, stress, grief, general)
- `limit`: Number of results (default: 50)
- `offset`: Pagination offset (default: 0)

```bash
curl -X GET "http://localhost:5000/api/flows?flowType=anxiety&limit=10" \
  -H "Authorization: Bearer <your_token>"
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "flows": [
    {
      "id": "507f1f77bcf86cd799439014",
      "title": "Managing Workplace Anxiety",
      "description": "A 10-minute guided session for workplace anxiety",
      "flowType": "anxiety",
      "isPublic": true,
      "therapistId": "507f1f77bcf86cd799439012",
      "createdAt": "2026-03-15T10:00:00Z"
    }
  ]
}
```

---

### Get Specific Conversation Flow

**GET** `/flows/:id`

Retrieve a specific conversation flow with all steps.

```bash
curl -X GET http://localhost:5000/api/flows/507f1f77bcf86cd799439014 \
  -H "Authorization: Bearer <your_token>"
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "flow": {
    "id": "507f1f77bcf86cd799439014",
    "title": "Managing Workplace Anxiety",
    "description": "A 10-minute guided session for workplace anxiety",
    "flowType": "anxiety",
    "steps": [
      {
        "id": "step-1",
        "type": "message",
        "content": "Welcome to the anxiety management session...",
        "options": [
          {
            "text": "I'm ready to begin",
            "nextStepId": "step-2",
            "action": "recordTimestamp"
          }
        ]
      },
      {
        "id": "step-2",
        "type": "question",
        "content": "On a scale of 1-10, how intense is your anxiety?",
        "options": [
          {
            "text": "1-3 (Mild)",
            "nextStepId": "step-3",
            "action": "recordAnxietyLevel"
          }
        ]
      }
    ],
    "startingStepId": "step-1"
  }
}
```

---

### Create Conversation Flow

**POST** `/flows`

Create a new conversation flow (Therapist/Admin only).

```bash
curl -X POST http://localhost:5000/api/flows \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <therapist_token>" \
  -d '{
    "title": "Stress Management for Professionals",
    "description": "A guided conversation for work-related stress",
    "flowType": "stress",
    "steps": [...],
    "startingStepId": "step-1",
    "isPublic": true
  }'
```

**Request Body:**
```javascript
{
  "title": "Stress Management...",      // Required
  "description": "...",                 // Optional
  "flowType": "stress",                 // Required: anxiety|depression|stress|grief|general
  "steps": [                            // Required: Array of step objects
    {
      "id": "step-1",
      "type": "message",
      "content": "...",
      "options": [...]
    }
  ],
  "startingStepId": "step-1",           // Required: ID of first step
  "isPublic": true                      // Optional: Default false
}
```

**Response (201 Created):**
```javascript
{
  "success": true,
  "message": "Conversation flow created",
  "flow": {
    "id": "507f1f77bcf86cd799439020",
    "title": "Stress Management for Professionals",
    ...
  }
}
```

---

## 💬 Session Endpoints

### Create New Session

**POST** `/sessions`

Start a new therapeutic session.

```bash
curl -X POST http://localhost:5000/api/sessions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <patient_token>" \
  -d '{
    "flowId": "507f1f77bcf86cd799439014",
    "therapistId": "507f1f77bcf86cd799439012"
  }'
```

**Request Body:**
```javascript
{
  "flowId": "507f1f77bcf86cd799439014",    // Required: ID of flow to use
  "therapistId": "507f1f77bcf86cd799439012", // Optional: ID of assigned therapist
  "mood": "anxious"                       // Optional: Initial mood
}
```

**Response (201 Created):**
```javascript
{
  "success": true,
  "message": "Session created",
  "session": {
    "id": "507f1f77bcf86cd799439030",
    "patientId": "507f1f77bcf86cd799439011",
    "flowId": "507f1f77bcf86cd799439014",
    "status": "active",
    "startedAt": "2026-04-08T15:00:00Z",
    "messages": [],
    "mood": {
      "before": "anxious"
    }
  }
}
```

---

### Get User's Sessions

**GET** `/sessions`

Retrieve all sessions for the logged-in user.

```bash
curl -X GET http://localhost:5000/api/sessions \
  -H "Authorization: Bearer <user_token>"
```

**Query Parameters:**
- `status`: Filter by status (active, completed, paused)
- `limit`: Number of results (default: 20)

```bash
curl -X GET "http://localhost:5000/api/sessions?status=completed&limit=10" \
  -H "Authorization: Bearer <user_token>"
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "sessions": [
    {
      "id": "507f1f77bcf86cd799439030",
      "patientId": {
        "id": "507f1f77bcf86cd799439011",
        "fullName": "John Doe"
      },
      "flowId": {
        "title": "Managing Workplace Anxiety"
      },
      "status": "completed",
      "startedAt": "2026-04-08T15:00:00Z",
      "endedAt": "2026-04-08T15:12:00Z",
      "mood": {
        "before": "anxious",
        "after": "calm"
      },
      "messages": [...] // Array of messages
    }
  ]
}
```

---

### Add Message to Session

**POST** `/sessions/:id/messages`

Add a message to an active session.

```bash
curl -X POST http://localhost:5000/api/sessions/507f1f77bcf86cd799439030/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <user_token>" \
  -d '{
    "content": "I feel much better after the breathing exercise"
  }'
```

**Request Body:**
```javascript
{
  "content": "Message text here"  // Required: Message content
}
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "message": "Message added",
  "session": {
    "id": "507f1f77bcf86cd799439030",
    "messages": [
      {
        "sender": "patient",
        "content": "I feel much better after the breathing exercise",
        "timestamp": "2026-04-08T15:05:30Z"
      }
    ]
  }
}
```

---

### Complete Session

**POST** `/sessions/:id/complete`

Mark a session as complete and record final mood.

```bash
curl -X POST http://localhost:5000/api/sessions/507f1f77bcf86cd799439030/complete \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <patient_token>" \
  -d '{
    "mood": "calm"
  }'
```

**Request Body:**
```javascript
{
  "mood": "calm"  // Optional: Final mood assessment
}
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "message": "Session completed",
  "session": {
    "id": "507f1f77bcf86cd799439030",
    "status": "completed",
    "endedAt": "2026-04-08T15:12:00Z",
    "mood": {
      "before": "anxious",
      "after": "calm"
    }
  }
}
```

---

## ✅ Health Check

**GET** `/health`

Check API server status.

```bash
curl http://localhost:5000/api/health
```

**Response (200 OK):**
```javascript
{
  "success": true,
  "message": "MindCare Pro API is running",
  "timestamp": "2026-04-08T15:00:00Z"
}
```

---

## ⚠️ Error Responses

### 400 Bad Request
```javascript
{
  "success": false,
  "message": "Invalid request parameters"
}
```

### 401 Unauthorized
```javascript
{
  "success": false,
  "message": "No authentication token provided"
}
```

### 403 Forbidden
```javascript
{
  "success": false,
  "message": "Only therapists and admins can create flows"
}
```

### 404 Not Found
```javascript
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```javascript
{
  "success": false,
  "message": "Internal server error",
  "error": "Error details (dev mode only)"
}
```

---

## 🔍 Common Use Cases

### 1. User Registration and Login
```javascript
// 1. Register
POST /auth/signup
{fullName, email, password, role}

// 2. Login
POST /auth/login
{email, password}

// Receive JWT token
```

### 2. Start Therapeutic Session
```javascript
// 1. Get available flows
GET /flows

// 2. Select flow and create session
POST /sessions
{flowId}

// 3. Get flow details
GET /flows/:id

// 4. Add messages as session progresses
POST /sessions/:id/messages
{content}

// 5. Complete session
POST /sessions/:id/complete
{mood}
```

### 3. Therapist Creates Custom Flow
```javascript
// 1. Create conversation flow
POST /flows
{title, description, flowType, steps, startingStepId}

// 2. Flow becomes available to patients
```

---

## 📊 Data Models

### User Model
```javascript
{
  _id: ObjectId,
  fullName: String,
  email: String (unique),
  password: String (hashed),
  role: String (patient|therapist|admin),
  avatar: String (URL),
  bio: String,
  specializations: [String],
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Conversation Flow Model
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  flowType: String,
  steps: [Step],
  startingStepId: String,
  therapistId: ObjectId,
  isPublic: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Session Model
```javascript
{
  _id: ObjectId,
  patientId: ObjectId,
  therapistId: ObjectId,
  flowId: ObjectId,
  messages: [Message],
  status: String (active|completed|paused),
  mood: {before: String, after: String},
  startedAt: Date,
  endedAt: Date,
  notes: String
}
```

---

## 🔐 Security Notes

- All passwords are hashed using bcryptjs
- JWT tokens expire after 7 days
- Tokens must be sent in Authorization header
- CORS restricted to configured frontend origin
- Input validation on all endpoints
- Rate limiting recommended for production

---

## 📞 Support

For API issues:
1. Check status codes
2. Review error messages
3. Verify authentication token
4. Check request body format
5. Review logs in backend console

