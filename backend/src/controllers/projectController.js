// Project Controller - Handles project-related requests
const Project = require('../models/Project');
const { orchestrateAgents, savePlanToDatabase } = require('../services/aiOrchestratorService');
const Task = require('../models/Task');
const Timeline = require('../models/Timeline');
const RiskReport = require('../models/RiskReport');
const AIInsights = require('../models/AIInsights');
const { calculateHealthScore } = require('../services/healthScoreService');
const { generateProjectNotifications } = require('../services/notificationService');
const { checkProjectAccess } = require('../middleware/projectAccess');

// Generate complete project plan using AI
exports.generateProjectPlan = async (req, res) => {
  try {
    const { name, description, budget, teamSize, deadline, constraints } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!name || !description) {
      return res.status(400).json({ error: 'Name and description are required' });
    }

    // Validate optional numeric/date fields
    if (budget !== undefined && budget !== null) {
      const b = Number(budget);
      if (isNaN(b) || b < 0) return res.status(400).json({ error: 'Budget must be a non-negative number' });
    }
    if (teamSize !== undefined && teamSize !== null) {
      const ts = Number(teamSize);
      if (isNaN(ts) || ts < 1 || !Number.isInteger(ts))
        return res.status(400).json({ error: 'Team size must be a positive integer' });
    }
    if (deadline !== undefined && deadline !== null) {
      const d = new Date(deadline);
      if (isNaN(d.getTime())) return res.status(400).json({ error: 'Invalid deadline date' });
      if (d <= new Date()) return res.status(400).json({ error: 'Deadline must be in the future' });
    }

    // Create project
    const project = await Project.create({
      userId,
      name,
      description,
      budget: budget != null ? Number(budget) : null,
      estimatedTeamSize: teamSize != null ? Number(teamSize) : null,
      deadline: deadline || null,
      constraints: constraints || [],
      status: 'planning',
    });

    console.log(`\n📦 Created project: ${project._id}`);

    // Call AI orchestrator
    const projectInfo = {
      name,
      description,
      budget,
      teamSize,
      deadline,
      constraints,
      complexity: 'medium',
    };

    const orchestrationResult = await orchestrateAgents(project._id, projectInfo);

    if (!orchestrationResult.success) {
      project.status = 'failed';
      await project.save();
      return res.status(500).json({ error: orchestrationResult.error });
    }

    // Save all data to database
    await savePlanToDatabase(project._id, orchestrationResult.data, project.deadline);

    // Update project (push owner as first member)
    project.status = 'in-progress';
    project.generatedAt = new Date();
    project.aiMetadata = {
      planningTimeMs: orchestrationResult.executionTimeMs,
      agentsUsed: Object.keys(orchestrationResult.agents),
      version: '1.0',
    };
    project.stats = {
      totalTasks: orchestrationResult.data.tasks?.length || 0,
      completedTasks: 0,
      inProgressTasks: 0,
      blockedTasks: 0,
      totalRisks: orchestrationResult.data.risks?.length || 0,
      criticalRisks: 0,
    };
    // Set owner as first member
    project.members = [{ userId: userId.toString(), role: 'owner', joinedAt: new Date() }];

    await project.save();

    res.status(201).json({
      message: 'Project plan generated successfully',
      projectId: project._id,
      project,
      orchestrationDetails: {
        executionTimeMs: orchestrationResult.executionTimeMs,
        tasksGenerated: orchestrationResult.data.tasks?.length || 0,
        risksIdentified: orchestrationResult.data.risks?.length || 0,
      },
    });
  } catch (error) {
    console.error('Error generating project plan:', error);
    res.status(500).json({ error: 'Failed to generate project plan' });
  }
};

// Get project by ID
exports.getProject = async (req, res) => {
  try {
    const project = await checkProjectAccess(req.params.id, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (error) {
    console.error('GetProject error:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
};

// Get all projects for user (owned + member of)
exports.getUserProjects = async (req, res) => {
  try {
    const userId = req.user.id;
    const projects = await Project.find({
      $or: [
        { userId },
        { 'members.userId': userId.toString() },
      ],
    }).sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error('GetUserProjects error:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
};

// Get project dashboard
exports.getProjectDashboard = async (req, res) => {
  try {
    const project = await checkProjectAccess(req.params.id, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const tasks = await Task.find({ projectId: req.params.id });
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
    const blockedTasks = tasks.filter(t => t.status === 'blocked').length;

    const timeline = await Timeline.findOne({ projectId: req.params.id });
    const riskReport = await RiskReport.findOne({ projectId: req.params.id });
    const insights = await AIInsights.findOne({ projectId: req.params.id });

    // Calculate health score
    const healthResult = calculateHealthScore(project, tasks, riskReport);
    project.healthScore = {
      score: healthResult.score,
      status: healthResult.status,
      calculatedAt: new Date(),
      factors: healthResult.factors,
    };
    await project.save();

    // Generate notifications asynchronously (don't block response)
    generateProjectNotifications(project, tasks, riskReport).catch(console.error);

    const dashboard = {
      project,
      stats: {
        totalTasks: tasks.length,
        completedTasks,
        inProgressTasks,
        blockedTasks,
        todoTasks: tasks.filter(t => t.status === 'todo').length,
        progressPercentage: tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0,
      },
      timeline,
      risks: riskReport || null,
      insights,
      tasksByPriority: tasks.sort((a, b) => b.priority - a.priority).slice(0, 5),
      healthScore: healthResult,
    };

    res.json(dashboard);
  } catch (error) {
    console.error('GetProjectDashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
};

// POST /projects/:id/health — recalculate and persist health score
exports.recalculateHealth = async (req, res) => {
  try {
    const project = await checkProjectAccess(req.params.id, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const tasks = await Task.find({ projectId: req.params.id });
    const riskReport = await RiskReport.findOne({ projectId: req.params.id });
    const healthResult = calculateHealthScore(project, tasks, riskReport);

    project.healthScore = {
      score: healthResult.score,
      status: healthResult.status,
      calculatedAt: new Date(),
      factors: healthResult.factors,
    };
    await project.save();

    res.json({ healthScore: project.healthScore });
  } catch (error) {
    console.error('RecalculateHealth error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update project
exports.updateProject = async (req, res) => {
  try {
    // Allowlist of fields that can be updated
    const { name, description, status, complexity, deadline, constraints, tags } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;
    if (complexity !== undefined) updates.complexity = complexity;
    if (deadline !== undefined) updates.deadline = deadline;
    if (constraints !== undefined) updates.constraints = constraints;
    if (tags !== undefined) updates.tags = tags;

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, $or: [{ userId: req.user.id }, { 'members.userId': req.user.id.toString() }] },
      updates,
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    console.error('UpdateProject error:', error);
    res.status(500).json({ error: 'Failed to update project' });
  }
};

// Delete project
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Delete related data
    await Task.deleteMany({ projectId: req.params.id });
    await Timeline.deleteOne({ projectId: req.params.id });
    await RiskReport.deleteOne({ projectId: req.params.id });
    await AIInsights.deleteOne({ projectId: req.params.id });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('DeleteProject error:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
};
