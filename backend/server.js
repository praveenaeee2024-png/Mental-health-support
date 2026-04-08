/**
 * MindCare Pro - Backend Server
 * Express.js API for Mental Health Support Application
 * Handles authentication, user management, and therapeutic conversations
 */

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mindcare';

// ============================================
// MIDDLEWARE
// ============================================

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// DATABASE CONNECTION
// ============================================

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('✓ MongoDB connected successfully'))
.catch(err => console.error('✗ MongoDB connection error:', err));

// ============================================
// DATABASE MODELS
// ============================================

// User Model
const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
    },
    role: {
        type: String,
        enum: ['patient', 'therapist', 'admin'],
        default: 'patient',
    },
    avatar: String,
    bio: String,
    specializations: [String], // For therapists
    isActive: {
        type: Boolean,
        default: true,
    },
    lastLogin: Date,
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

// Compare password method
userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

const User = mongoose.model('User', userSchema);

// Conversation Flow Model
const conversationFlowSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: String,
    flowType: {
        type: String,
        enum: ['anxiety', 'depression', 'stress', 'grief', 'general'],
        default: 'general',
    },
    steps: [{
        id: String,
        type: String, // 'message', 'question', 'prompt', 'coping_strategy'
        content: String,
        options: [{
            text: String,
            nextStepId: String,
            action: String,
        }],
        therapistNotes: String,
    }],
    startingStepId: String,
    therapistId: mongoose.Schema.Types.ObjectId,
    isPublic: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: Date,
});

const ConversationFlow = mongoose.model('ConversationFlow', conversationFlowSchema);

// Session Model
const sessionSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    therapistId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    flowId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ConversationFlow',
    },
    messages: [{
        sender: {
            type: String,
            enum: ['patient', 'therapist', 'system'],
        },
        content: String,
        timestamp: {
            type: Date,
            default: Date.now,
        },
    }],
    status: {
        type: String,
        enum: ['active', 'completed', 'paused'],
        default: 'active',
    },
    notes: String,
    startedAt: {
        type: Date,
        default: Date.now,
    },
    endedAt: Date,
    mood: {
        before: String, // Initial mood
        after: String,  // Final mood
    },
});

const Session = mongoose.model('Session', sessionSchema);

// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================

const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'No authentication token provided',
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
        });
    }
};

// ============================================
// ROUTES - AUTHENTICATION
// ============================================

/**
 * Register a new user
 */
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { fullName, email, password, role } = req.body;

        // Validation
        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required',
            });
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered',
            });
        }

        // Create new user
        const user = new User({
            fullName,
            email,
            password,
            role,
        });

        await user.save();

        // Generate token
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({
            success: false,
            message: 'An error occurred during signup',
            error: error.message,
        });
    }
});

/**
 * Login user
 */
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required',
            });
        }

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        // Check role if provided
        if (role && user.role !== role) {
            return res.status(401).json({
                success: false,
                message: `User is registered as ${user.role}, not ${role}`,
            });
        }

        // Compare password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        // Generate token
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'An error occurred during login',
            error: error.message,
        });
    }
});

/**
 * Verify token
 */
app.post('/api/auth/verify', authMiddleware, (req, res) => {
    res.json({
        success: true,
        message: 'Token is valid',
        user: req.user,
    });
});

// ============================================
// ROUTES - USERS
// ============================================

/**
 * Get current user profile
 */
app.get('/api/users/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        res.json({
            success: true,
            user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message,
        });
    }
});

/**
 * Get all therapists
 */
app.get('/api/users/therapists', authMiddleware, async (req, res) => {
    try {
        const therapists = await User.find({ role: 'therapist', isActive: true })
            .select('-password')
            .limit(50);

        res.json({
            success: true,
            therapists,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching therapists',
            error: error.message,
        });
    }
});

// ============================================
// ROUTES - CONVERSATION FLOWS
// ============================================

/**
 * Get all conversation flows
 */
app.get('/api/flows', authMiddleware, async (req, res) => {
    try {
        const flows = await ConversationFlow.find({
            $or: [
                { isPublic: true },
                { therapistId: req.user.id }
            ]
        });

        res.json({
            success: true,
            flows,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching flows',
        });
    }
});

/**
 * Get specific conversation flow
 */
app.get('/api/flows/:id', authMiddleware, async (req, res) => {
    try {
        const flow = await ConversationFlow.findById(req.params.id);

        if (!flow) {
            return res.status(404).json({
                success: false,
                message: 'Flow not found',
            });
        }

        res.json({
            success: true,
            flow,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching flow',
        });
    }
});

/**
 * Create conversation flow
 */
app.post('/api/flows', authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== 'therapist' && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only therapists and admins can create flows',
            });
        }

        const { title, description, flowType, steps, startingStepId, isPublic } = req.body;

        const flow = new ConversationFlow({
            title,
            description,
            flowType,
            steps,
            startingStepId,
            isPublic,
            therapistId: req.user.id,
        });

        await flow.save();

        res.status(201).json({
            success: true,
            message: 'Conversation flow created',
            flow,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating flow',
            error: error.message,
        });
    }
});

// ============================================
// ROUTES - SESSIONS
// ============================================

/**
 * Create a new therapeutic session
 */
app.post('/api/sessions', authMiddleware, async (req, res) => {
    try {
        const { flowId, therapistId } = req.body;

        const session = new Session({
            patientId: req.user.id,
            therapistId,
            flowId,
        });

        await session.save();

        res.status(201).json({
            success: true,
            message: 'Session created',
            session,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating session',
        });
    }
});

/**
 * Get user's sessions
 */
app.get('/api/sessions', authMiddleware, async (req, res) => {
    try {
        const query = req.user.role === 'therapist'
            ? { therapistId: req.user.id }
            : { patientId: req.user.id };

        const sessions = await Session.find(query)
            .populate('patientId', '-password')
            .populate('therapistId', '-password')
            .populate('flowId');

        res.json({
            success: true,
            sessions,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching sessions',
        });
    }
});

/**
 * Add message to session
 */
app.post('/api/sessions/:id/messages', authMiddleware, async (req, res) => {
    try {
        const { content } = req.body;

        const session = await Session.findById(req.params.id);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Session not found',
            });
        }

        session.messages.push({
            sender: req.user.role,
            content,
        });

        await session.save();

        res.json({
            success: true,
            message: 'Message added',
            session,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding message',
        });
    }
});

/**
 * Complete session
 */
app.post('/api/sessions/:id/complete', authMiddleware, async (req, res) => {
    try {
        const { mood } = req.body;

        const session = await Session.findById(req.params.id);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Session not found',
            });
        }

        session.status = 'completed';
        session.endedAt = new Date();
        if (mood) session.mood.after = mood;

        await session.save();

        res.json({
            success: true,
            message: 'Session completed',
            session,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error completing session',
        });
    }
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'MindCare Pro API is running',
        timestamp: new Date().toISOString(),
    });
});

// ============================================
// ERROR HANDLING
// ============================================

app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════╗
║  MindCare Pro - Mental Health Support API    ║
║  Server running on http://localhost:${PORT}   ║
║  Database: ${MONGODB_URI}          ║
╚══════════════════════════════════════════════╝
    `);
});

module.exports = app;
