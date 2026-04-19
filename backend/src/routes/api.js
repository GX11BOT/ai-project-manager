// API Routes - Defines all REST endpoints
const express = require('express');
const projectController = require('../controllers/projectController');
const taskController = require('../controllers/taskController');
const insightsController = require('../controllers/insightsController');
const authController = require('../controllers/authController');
const regenerateController = require('../controllers/regenerateController');
const memberController = require('../controllers/memberController');
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'OK', uptime: process.uptime(), timestamp: new Date() });
});

// ==================== AUTH ENDPOINTS ====================
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', authMiddleware, authController.getMe);

// ==================== PROJECT ENDPOINTS ====================
router.post('/projects/generate', authMiddleware, projectController.generateProjectPlan);
router.get('/projects', authMiddleware, projectController.getUserProjects);
router.get('/projects/:id', authMiddleware, projectController.getProject);
router.get('/projects/:id/dashboard', authMiddleware, projectController.getProjectDashboard);
router.put('/projects/:id', authMiddleware, projectController.updateProject);
router.delete('/projects/:id', authMiddleware, projectController.deleteProject);
router.post('/projects/:id/health', authMiddleware, projectController.recalculateHealth);

// ==================== REGENERATION ENDPOINTS (Feature 1) ====================
router.post('/projects/:id/regenerate/tasks', authMiddleware, regenerateController.regenerateTasks);
router.post('/projects/:id/regenerate/timeline', authMiddleware, regenerateController.regenerateTimeline);
router.post('/projects/:id/regenerate/risks', authMiddleware, regenerateController.regenerateRisks);
router.post('/projects/:id/regenerate/insights', authMiddleware, regenerateController.regenerateInsights);

// ==================== TASK ENDPOINTS ====================
// NOTE: dependency-graph and reprioritize must come before :id routes to avoid conflicts
router.get('/projects/:projectId/tasks/board', authMiddleware, taskController.getTasksBoard);
router.get('/projects/:projectId/tasks/dependency-graph', authMiddleware, taskController.getDependencyGraph);
router.post('/projects/:id/tasks/reprioritize', authMiddleware, taskController.reprioritize);
router.get('/projects/:projectId/tasks', authMiddleware, taskController.getProjectTasks);
router.get('/projects/:projectId/tasks/:id', authMiddleware, taskController.getTask);
router.post('/projects/:projectId/tasks', authMiddleware, taskController.createTask);
router.put('/projects/:projectId/tasks/:id', authMiddleware, taskController.updateTask);
router.delete('/projects/:projectId/tasks/:id', authMiddleware, taskController.deleteTask);

// ==================== TIMELINE ENDPOINTS ====================
router.get('/projects/:projectId/timeline', authMiddleware, insightsController.getTimeline);

// ==================== RISK ENDPOINTS ====================
router.get('/projects/:projectId/risks', authMiddleware, insightsController.getRisks);
router.put('/projects/:projectId/risks/:riskName', authMiddleware, insightsController.updateRisk);

// ==================== INSIGHTS ENDPOINTS ====================
router.get('/projects/:projectId/insights', authMiddleware, insightsController.getInsights);
router.get('/projects/:projectId/insights/recommendations/top', authMiddleware, insightsController.getHighImpactRecommendations);

// ==================== MEMBER ENDPOINTS (Feature 4) ====================
router.get('/projects/:id/members', authMiddleware, memberController.getMembers);
router.post('/projects/:id/members/invite', authMiddleware, memberController.inviteMember);
router.delete('/projects/:id/members/:userId', authMiddleware, memberController.removeMember);
router.put('/projects/:id/members/:userId/role', authMiddleware, memberController.updateMemberRole);

// ==================== NOTIFICATION ENDPOINTS (Feature 5) ====================
router.get('/notifications', authMiddleware, notificationController.getNotifications);
router.put('/notifications/read-all', authMiddleware, notificationController.markAllRead);
router.put('/notifications/:id/read', authMiddleware, notificationController.markRead);

module.exports = router;
