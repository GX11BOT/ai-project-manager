// Task Controller - Handles task-related requests
const Task = require('../models/Task');
const Project = require('../models/Project');
const { reprioritizeTasks } = require('../services/aiOrchestratorService');
const { checkProjectAccess } = require('../middleware/projectAccess');

// Verify the requesting user owns or is a member of the project
const verifyProjectAccess = async (projectId, userId, role = 'viewer') => {
  return checkProjectAccess(projectId, userId, role);
};

// Get tasks board (Kanban view)
exports.getTasksBoard = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await verifyProjectAccess(projectId, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const tasks = await Task.find({ projectId });

    const board = {
      todo: tasks.filter(t => t.status === 'todo'),
      'in-progress': tasks.filter(t => t.status === 'in-progress'),
      completed: tasks.filter(t => t.status === 'completed'),
      blocked: tasks.filter(t => t.status === 'blocked'),
    };

    res.json(board);
  } catch (error) {
    console.error('GetTasksBoard error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks board' });
  }
};

// Get all tasks for project
exports.getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await verifyProjectAccess(projectId, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const { status, priority, role, assignedTo } = req.query;
    let query = { projectId };

    if (status) query.status = status;
    if (priority) {
      const p = parseInt(priority, 10);
      if (isNaN(p)) return res.status(400).json({ error: 'Priority must be a number' });
      query.priority = { $gte: p };
    }
    if (role) query.assignedRole = role;
    if (assignedTo) query.assignedTo = assignedTo;

    const tasks = await Task.find(query).sort({ priority: -1, dueDate: 1 });
    res.json(tasks);
  } catch (error) {
    console.error('GetProjectTasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

// Get single task
exports.getTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await verifyProjectAccess(projectId, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const task = await Task.findOne({ _id: req.params.id, projectId }).populate('dependsOn');
    if (!task) return res.status(404).json({ error: 'Task not found' });

    res.json(task);
  } catch (error) {
    console.error('GetTask error:', error);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
};

// Create task
exports.createTask = async (req, res) => {
  try {
    const projectId = req.params.projectId;
    const project = await verifyProjectAccess(projectId, req.user.id, 'editor');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const { name, description, priority, estimatedDays, assignedRole, assignedTo, assignedToName } = req.body;
    if (!name) return res.status(400).json({ error: 'Task name is required' });

    const task = await Task.create({
      projectId,
      name,
      description,
      priority: priority || 50,
      estimatedDays: estimatedDays || 1,
      assignedRole,
      assignedTo: assignedTo || null,
      assignedToName: assignedToName || null,
      status: 'todo',
    });

    project.stats.totalTasks = (project.stats.totalTasks || 0) + 1;
    await project.save();

    res.status(201).json(task);
  } catch (error) {
    console.error('CreateTask error:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
};

// Update task
exports.updateTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await verifyProjectAccess(projectId, req.user.id, 'editor');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const { name, description, status, priority, estimatedDays, assignedRole, dueDate, assignedTo, assignedToName } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;
    if (estimatedDays !== undefined) updates.estimatedDays = estimatedDays;
    if (assignedRole !== undefined) updates.assignedRole = assignedRole;
    if (dueDate !== undefined) updates.dueDate = dueDate;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (assignedToName !== undefined) updates.assignedToName = assignedToName;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, projectId },
      updates,
      { new: true, runValidators: true }
    );

    if (!task) return res.status(404).json({ error: 'Task not found' });

    if (status) {
      const allTasks = await Task.find({ projectId });
      project.stats.totalTasks = allTasks.length;
      project.stats.completedTasks = allTasks.filter(t => t.status === 'completed').length;
      project.stats.inProgressTasks = allTasks.filter(t => t.status === 'in-progress').length;
      project.stats.blockedTasks = allTasks.filter(t => t.status === 'blocked').length;
      project.progress = project.stats.totalTasks > 0
        ? (project.stats.completedTasks / project.stats.totalTasks) * 100
        : 0;
      await project.save();
    }

    res.json(task);
  } catch (error) {
    console.error('UpdateTask error:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
};

// Delete task
exports.deleteTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await verifyProjectAccess(projectId, req.user.id, 'editor');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const task = await Task.findOneAndDelete({ _id: req.params.id, projectId });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    project.stats.totalTasks = Math.max(0, project.stats.totalTasks - 1);
    await project.save();

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('DeleteTask error:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
};

// GET /projects/:projectId/tasks/dependency-graph (Feature 3)
exports.getDependencyGraph = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await verifyProjectAccess(projectId, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const tasks = await Task.find({ projectId }).populate('dependsOn', '_id name status').lean();

    const nodes = tasks.map(t => ({
      id: t._id.toString(),
      name: t.name,
      status: t.status,
      priority: t.priority,
      riskLevel: t.riskLevel,
      estimatedDays: t.estimatedDays,
    }));

    const edges = [];
    tasks.forEach(t => {
      (t.dependsOn || []).forEach(dep => {
        edges.push({ from: dep._id.toString(), to: t._id.toString() });
      });
    });

    // Identify blocked-by-dependency tasks
    const completedIds = new Set(tasks.filter(t => t.status === 'completed').map(t => t._id.toString()));
    const blockedByDep = new Set();
    tasks.forEach(t => {
      const deps = t.dependsOn || [];
      if (deps.some(d => !completedIds.has(d._id.toString()))) {
        blockedByDep.add(t._id.toString());
      }
    });

    // Critical path via topological sort (longest chain by estimatedDays)
    const criticalPath = computeCriticalPath(tasks);

    res.json({ nodes, edges, blockedByDependency: [...blockedByDep], criticalPath });
  } catch (error) {
    console.error('GetDependencyGraph error:', error);
    res.status(500).json({ error: 'Failed to fetch dependency graph' });
  }
};

// Simple critical path: longest chain by estimatedDays using topological sort
const computeCriticalPath = (tasks) => {
  const taskMap = new Map(tasks.map(t => [t._id.toString(), t]));
  const dp = new Map(); // taskId -> { days, path }

  const visit = (taskId) => {
    if (dp.has(taskId)) return dp.get(taskId);
    const task = taskMap.get(taskId);
    if (!task) return { days: 0, path: [] };

    const deps = (task.dependsOn || []).map(d => d._id?.toString() || d.toString());
    if (!deps.length) {
      const result = { days: task.estimatedDays || 0, path: [taskId] };
      dp.set(taskId, result);
      return result;
    }

    let best = { days: 0, path: [] };
    deps.forEach(depId => {
      const depResult = visit(depId);
      if (depResult.days > best.days) best = depResult;
    });

    const result = {
      days: best.days + (task.estimatedDays || 0),
      path: [...best.path, taskId],
    };
    dp.set(taskId, result);
    return result;
  };

  tasks.forEach(t => visit(t._id.toString()));

  let longest = { days: 0, path: [] };
  dp.forEach(v => { if (v.days > longest.days) longest = v; });

  return longest.path;
};

// POST /projects/:id/tasks/reprioritize (Feature 6)
exports.reprioritize = async (req, res) => {
  try {
    const { id: projectId } = req.params;
    const { criteria = 'deadline' } = req.body;

    const validCriteria = ['deadline', 'risk', 'team_size', 'dependencies'];
    if (!validCriteria.includes(criteria)) {
      return res.status(400).json({ error: `criteria must be one of: ${validCriteria.join(', ')}` });
    }

    const project = await verifyProjectAccess(projectId, req.user.id, 'editor');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const result = await reprioritizeTasks(projectId, criteria);
    if (!result.success) return res.status(500).json({ error: result.error });

    res.json({ success: true, updated: result.updated, tasks: result.tasks });
  } catch (error) {
    console.error('Reprioritize error:', error);
    res.status(500).json({ error: error.message });
  }
};
