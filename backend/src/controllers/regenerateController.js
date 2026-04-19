// Regenerate Controller - Handles selective AI regeneration (Feature 1)
const Project = require('../models/Project');
const { checkProjectAccess } = require('../middleware/projectAccess');
const {
  regenerateTasks,
  regenerateTimeline,
  regenerateRisks,
  regenerateInsights,
} = require('../services/regenerationService');

const getProjectForRegen = async (req, res) => {
  const project = await checkProjectAccess(req.params.id, req.user.id, 'editor');
  if (!project) {
    res.status(404).json({ error: 'Project not found or access denied' });
    return null;
  }
  return project;
};

exports.regenerateTasks = async (req, res) => {
  try {
    const project = await getProjectForRegen(req, res);
    if (!project) return;
    const result = await regenerateTasks(project._id, project);
    if (!result.success) return res.status(500).json({ error: result.error });
    res.json({ success: true, data: result.data, regeneratedAt: result.regeneratedAt });
  } catch (error) {
    console.error('RegenerateTasks error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.regenerateTimeline = async (req, res) => {
  try {
    const project = await getProjectForRegen(req, res);
    if (!project) return;
    const result = await regenerateTimeline(project._id, project);
    if (!result.success) return res.status(500).json({ error: result.error });
    res.json({ success: true, data: result.data, regeneratedAt: result.regeneratedAt });
  } catch (error) {
    console.error('RegenerateTimeline error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.regenerateRisks = async (req, res) => {
  try {
    const project = await getProjectForRegen(req, res);
    if (!project) return;
    const result = await regenerateRisks(project._id, project);
    if (!result.success) return res.status(500).json({ error: result.error });
    res.json({ success: true, data: result.data, regeneratedAt: result.regeneratedAt });
  } catch (error) {
    console.error('RegenerateRisks error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.regenerateInsights = async (req, res) => {
  try {
    const project = await getProjectForRegen(req, res);
    if (!project) return;
    const result = await regenerateInsights(project._id, project);
    if (!result.success) return res.status(500).json({ error: result.error });
    res.json({ success: true, data: result.data, regeneratedAt: result.regeneratedAt });
  } catch (error) {
    console.error('RegenerateInsights error:', error);
    res.status(500).json({ error: error.message });
  }
};
