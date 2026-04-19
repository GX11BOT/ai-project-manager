// Regeneration Service - Selectively regenerates AI artifacts (Feature 1)
const { executeAgent } = require('./groqService');
const agentPrompts = require('../agents/agentPrompts');
const Task = require('../models/Task');
const Timeline = require('../models/Timeline');
const RiskReport = require('../models/RiskReport');
const AIInsights = require('../models/AIInsights');
const Project = require('../models/Project');

// ── helpers re-exported from aiOrchestratorService ──────────────────────────
const computeSeverity = (probability, impact) => {
  const score = (Number(probability) || 0.5) * (Number(impact) || 0.5);
  if (score >= 0.6) return 'critical';
  if (score >= 0.35) return 'high';
  if (score >= 0.15) return 'medium';
  return 'low';
};

const normalizePhases = (phases = []) =>
  phases.map((p, idx) => ({
    name: p.name || p.phaseName || `Phase ${idx + 1}`,
    description: p.description || '',
    durationDays: Number(p.durationDays || p.duration || p.durationInDays || 0),
    order: idx,
    percentageComplete: 0,
  }));

const normalizeMilestones = (milestones = []) =>
  milestones.map((m) => ({
    name: m.name || m.milestoneName || m.milestone || '',
    description: m.description || '',
    importance: ['low', 'medium', 'high', 'critical'].includes(m.importance) ? m.importance : 'medium',
    status: 'pending',
  }));

const normalizeRisks = (risks = []) =>
  risks.map((r) => {
    const prob = Number(r.probability ?? 0.5);
    const impact = Number(r.impact ?? 0.5);
    const mitigationStrategy =
      typeof r.mitigation === 'string' ? r.mitigation : r.mitigation?.strategy || '';
    const preventiveMeasures = Array.isArray(r.preventiveMeasures)
      ? r.preventiveMeasures
      : Array.isArray(r.mitigation?.preventiveMeasures)
      ? r.mitigation.preventiveMeasures
      : [];
    const validCategories = ['technical', 'schedule', 'resource', 'budget', 'external', 'other'];
    return {
      name: r.name || r.riskName || 'Unknown Risk',
      description: r.description || '',
      category: validCategories.includes(r.category) ? r.category : 'other',
      probability: Math.min(1, Math.max(0, prob)),
      impact: Math.min(1, Math.max(0, impact)),
      riskScore: Math.min(1, prob * impact),
      severity: r.severity || computeSeverity(prob, impact),
      mitigation: { strategy: mitigationStrategy, preventiveMeasures, responseMeasures: [] },
      affectedPhase: r.affectedPhase || '',
      status: 'identified',
    };
  });
// ─────────────────────────────────────────────────────────────────────────────

const buildProjectInfo = (project) => ({
  name: project.name,
  description: project.description,
  budget: project.budget,
  teamSize: project.estimatedTeamSize,
  deadline: project.deadline,
  constraints: project.constraints,
  complexity: project.complexity || 'medium',
});

// Regenerate Tasks
const regenerateTasks = async (projectId, project) => {
  const projectInfo = buildProjectInfo(project);

  const result = await executeAgent('planner', agentPrompts.planner(projectInfo));
  if (!result.success) return { success: false, error: result.error };

  await Task.deleteMany({ projectId });

  const taskDocs = result.data.map((task) => ({
    projectId,
    name: task.taskName || task.name || 'Unnamed Task',
    description: task.description || '',
    estimatedDays: Number(task.estimatedDays) || 1,
    priority: Number(task.priority) || 50,
    phase: task.phase || '',
    requiredSkills: Array.isArray(task.requiredSkills) ? task.requiredSkills : [],
    status: 'todo',
  }));

  await Task.insertMany(taskDocs);

  await Project.findByIdAndUpdate(projectId, {
    'stats.totalTasks': taskDocs.length,
    'stats.completedTasks': 0,
    'stats.inProgressTasks': 0,
    'stats.blockedTasks': 0,
    progress: 0,
  });

  return { success: true, data: taskDocs, regeneratedAt: new Date() };
};

// Regenerate Timeline
const regenerateTimeline = async (projectId, project) => {
  const projectInfo = buildProjectInfo(project);
  const tasks = await Task.find({ projectId }).lean();

  const result = await executeAgent('timeline', agentPrompts.timeline(projectInfo, tasks));
  if (!result.success) return { success: false, error: result.error };

  await Timeline.deleteOne({ projectId });

  const startDate = new Date();
  const endDate = project.deadline
    ? new Date(project.deadline)
    : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  const totalDurationDays = Math.max(1, Math.round((endDate - startDate) / (24 * 60 * 60 * 1000)));

  const timeline = await Timeline.create({
    projectId,
    projectStartDate: startDate,
    projectEndDate: endDate,
    totalDurationDays,
    phases: normalizePhases(result.data.phases),
    milestones: normalizeMilestones(result.data.milestones),
    weeklyBreakdown: result.data.weeklyBreakdown || [],
    bufferDays: result.data.bufferDays || 5,
  });

  await Project.findByIdAndUpdate(projectId, { timelineId: timeline._id });

  return { success: true, data: timeline, regeneratedAt: new Date() };
};

// Regenerate Risks
const regenerateRisks = async (projectId, project) => {
  const projectInfo = buildProjectInfo(project);
  const tasks = await Task.find({ projectId }).lean();

  const result = await executeAgent('riskAnalyzer', agentPrompts.riskAnalyzer(projectInfo, tasks));
  if (!result.success) return { success: false, error: result.error };

  await RiskReport.deleteOne({ projectId });

  const normalizedRisks = normalizeRisks(result.data);
  const riskReport = await RiskReport.create({
    projectId,
    risks: normalizedRisks,
    overallRiskLevel: computeSeverity(
      normalizedRisks.reduce((s, r) => s + r.probability, 0) / (normalizedRisks.length || 1),
      normalizedRisks.reduce((s, r) => s + r.impact, 0) / (normalizedRisks.length || 1)
    ),
    riskMetrics: {
      identifiedRisks: normalizedRisks.length,
      mitigatedRisks: 0,
      activeRisks: normalizedRisks.length,
      averageRiskScore:
        normalizedRisks.reduce((s, r) => s + r.riskScore, 0) / (normalizedRisks.length || 1),
    },
  });

  await Project.findByIdAndUpdate(projectId, {
    riskReportId: riskReport._id,
    'stats.totalRisks': normalizedRisks.length,
    'stats.criticalRisks': normalizedRisks.filter((r) => r.severity === 'critical').length,
  });

  return { success: true, data: riskReport, regeneratedAt: new Date() };
};

// Regenerate Insights
const regenerateInsights = async (projectId, project) => {
  const projectInfo = buildProjectInfo(project);
  const tasks = await Task.find({ projectId }).lean();
  const riskReport = await RiskReport.findOne({ projectId }).lean();
  const risks = riskReport?.risks || [];

  const result = await executeAgent(
    'insightsGenerator',
    agentPrompts.insightsGenerator(projectInfo, tasks, risks)
  );
  if (!result.success) return { success: false, error: result.error };

  await AIInsights.deleteOne({ projectId });

  const aiInsights = await AIInsights.create({
    projectId,
    bestPractices: result.data.bestPractices || [],
    recommendations: result.data.recommendations || [],
    qualityAssuranceTips: result.data.qualityTips || [],
    teamComposition: result.data.resources || [],
    resourceOptimizations: [],
    metrics: {
      successCriteria: result.data.successCriteria || [],
      kpis: result.data.kpis || [],
    },
    generatedAt: new Date(),
  });

  await Project.findByIdAndUpdate(projectId, { aiInsightsId: aiInsights._id });

  return { success: true, data: aiInsights, regeneratedAt: new Date() };
};

module.exports = { regenerateTasks, regenerateTimeline, regenerateRisks, regenerateInsights };
