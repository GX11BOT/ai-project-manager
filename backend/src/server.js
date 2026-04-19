// Express Server - Main application entry point
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config/config');
const { connectDB, disconnectDB } = require('./config/database');
const { validateGroqConnection } = require('./services/groqService');
const apiRoutes = require('./routes/api');

const app = express();

// ==================== MIDDLEWARE ====================

// Security
app.use(helmet());

// CORS - Allow multiple origins for development
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    // Also allow the common development ports
    const allowedOrigins = [
      process.env.CORS_ORIGIN,
      'http://localhost:3000',
      'http://localhost:5173',
    ].filter(Boolean);
    
    // Check if origin is in allowed list — reject requests with no origin in production
    if (!origin) {
      if (config.nodeEnv === 'production') {
        return callback(new Error('Not allowed by CORS'));
      }
      return callback(null, true);
    }
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));

// Logging
app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Rate limiting
const limiter = rateLimit(config.rateLimit);
app.use('/api/', limiter);

// Stricter rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts, please try again later.',
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ==================== ROUTES ====================

// API routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'AI Project Manager API',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.path,
    method: req.method,
  });
});

// ==================== ERROR HANDLING ====================

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    timestamp: new Date().toISOString(),
    path: req.path,
  });
});

// ==================== SERVER STARTUP ====================

const startServer = async () => {
  try {
    console.log('🚀 Starting AI Project Manager API...\n');

    // Connect to MongoDB
    try{
      await connectDB();
    }catch(err){
      console.error("database connection failed");
      process.exit(1);
    }
    // Validate Groq API
    const groqStatus = await validateGroqConnection();
    if (!groqStatus.connected) {
      console.warn('⚠️  Warning: Groq API connection failed');
      console.warn('   The application will start but AI features will not work');
    }

    // Start server
    const server = app.listen(config.port, () => {
      console.log(`\n✅ Server running on http://localhost:${config.port}`);
      console.log(`📝 Environment: ${config.nodeEnv}`);
      console.log(`🔐 CORS Origin: ${config.corsOrigin}`);
      console.log('\n📋 Available routes:');
      console.log('   POST   /api/projects/generate - Generate AI project plan');
      console.log('   GET    /api/projects - List all projects');
      console.log('   GET    /api/projects/:id - Get project details');
      console.log('   GET    /api/projects/:id/dashboard - Get dashboard');
      console.log('   GET    /api/projects/:id/tasks/board - Get tasks board');
      console.log('   GET    /api/projects/:id/timeline - Get timeline');
      console.log('   GET    /api/projects/:id/risks - Get risks');
      console.log('   GET    /api/projects/:id/insights - Get insights');
      console.log('   GET    /api/health - Health check\n');
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n\n${signal} received, shutting down gracefully...`);
      
      server.close(async () => {
        await disconnectDB();
        console.log('✅ Server closed');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('❌ Forced shutdown');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Server startup failed:', error.message);
    process.exit(1);
  }
};

// Start if not imported as module
if (require.main === module) {
  startServer();
}

module.exports = app;
