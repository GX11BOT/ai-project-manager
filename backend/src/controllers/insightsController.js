// Insights Controller - Handles timeline, risks, and insights requests
const Timeline = require('../models/Timeline');
const RiskReport = require('../models/RiskReport');
const AIInsights = require('../models/AIInsights');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { checkProjectAccess } = require('../middleware/projectAccess');

// Get project timeline
exports.getTimeline = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await checkProjectAccess(projectId, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const timeline = await Timeline.findOne({ projectId });
    if (!timeline) return res.status(404).json({ error: 'Timeline not found' });

    // Fetch all tasks so we can compute per-phase completion percentages
    const tasks = await Task.find({ projectId }).lean();

    // Group tasks by normalised phase name
    const tasksByPhase = {};
    tasks.forEach(task => {
      const key = (task.phase || '').toLowerCase().trim();
      if (key) {
        if (!tasksByPhase[key]) tasksByPhase[key] = [];
        tasksByPhase[key].push(task);
      }
    });

    const now = new Date();
    const projectStart = new Date(timeline.projectStartDate);
    let cumulativeDays = 0;

    // Enrich each phase with computed startDate, endDate and percentageComplete
    const enrichedPhases = timeline.phases.map(phase => {
      const phaseObj = phase.toObject ? phase.toObject() : { ...phase };
      const durationDays = phaseObj.durationDays || 1;

      const phaseStart = new Date(projectStart.getTime() + cumulativeDays * 86400000);
      const phaseEnd   = new Date(phaseStart.getTime()  + durationDays   * 86400000);
      cumulativeDays  += durationDays;

      // Prefer task-based completion; fall back to time-based
      const key = (phaseObj.name || '').toLowerCase().trim();
      const phaseTasks = tasksByPhase[key] || [];
      let percentageComplete;

      if (phaseTasks.length > 0) {
        const done = phaseTasks.filter(t => t.status === 'completed').length;
        percentageComplete = Math.round((done / phaseTasks.length) * 100);
      } else if (now <= phaseStart) {
        percentageComplete = 0;
      } else if (now >= phaseEnd) {
        percentageComplete = 100;
      } else {
        percentageComplete = Math.round(
          ((now - phaseStart) / (phaseEnd - phaseStart)) * 100
        );
      }

      return {
        ...phaseObj,
        startDate: phaseObj.startDate || phaseStart,
        endDate:   phaseObj.endDate   || phaseEnd,
        percentageComplete,
      };
    });

    res.json({ ...timeline.toObject(), phases: enrichedPhases });
  } catch (error) {
    console.error('GetTimeline error:', error);
    res.status(500).json({ error: 'Failed to fetch timeline' });
  }
};

// Get project risks
exports.getRisks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await checkProjectAccess(projectId, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const { severity, category } = req.query;
    const riskReport = await RiskReport.findOne({ projectId });
    if (!riskReport) return res.status(404).json({ error: 'Risk report not found' });

    let risks = riskReport.risks;

    if (severity) risks = risks.filter(r => r.severity === severity);
    if (category) risks = risks.filter(r => r.category === category);

    risks.sort((a, b) => (b.riskScore || 0) - (a.riskScore || 0));

    res.json({
      totalRisks: riskReport.risks.length,
      filteredRisks: risks.length,
      overallRiskLevel: riskReport.overallRiskLevel,
      risks,
      riskMetrics: riskReport.riskMetrics,
    });
  } catch (error) {
    console.error('GetRisks error:', error);
    res.status(500).json({ error: 'Failed to fetch risks' });
  }
};

// Update risk status
exports.updateRisk = async (req, res) => {
  try {
    const { projectId, riskName } = req.params;
    const project = await checkProjectAccess(projectId, req.user.id, 'editor');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const { status } = req.body;
    const riskReport = await RiskReport.findOne({ projectId });
    if (!riskReport) return res.status(404).json({ error: 'Risk report not found' });

    const risk = riskReport.risks.find(r => r.name === riskName);
    if (!risk) return res.status(404).json({ error: 'Risk not found' });

    risk.status = status;
    await riskReport.save();

    res.json({ message: 'Risk updated', risk });
  } catch (error) {
    console.error('UpdateRisk error:', error);
    res.status(500).json({ error: 'Failed to update risk' });
  }
};

// Get project insights
exports.getInsights = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await checkProjectAccess(projectId, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const insights = await AIInsights.findOne({ projectId });
    if (!insights) return res.status(404).json({ error: 'Insights not found' });

    res.json(insights);
  } catch (error) {
    console.error('GetInsights error:', error);
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
};

// Get high-impact recommendations
exports.getHighImpactRecommendations = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await checkProjectAccess(projectId, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const rawLimit = parseInt(req.query.limit, 10);
    const limit = isNaN(rawLimit) || rawLimit < 1 ? 5 : Math.min(rawLimit, 50);

    const insights = await AIInsights.findOne({ projectId });
    if (!insights) return res.status(404).json({ error: 'Insights not found' });

    const topRecommendations = insights.recommendations
      .sort((a, b) => (b.priority || 0) - (a.priority || 0))
      .slice(0, limit);

    res.json({
      total: insights.recommendations.length,
      topCount: limit,
      recommendations: topRecommendations,
    });
  } catch (error) {
    console.error('GetHighImpactRecommendations error:', error);
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
};
