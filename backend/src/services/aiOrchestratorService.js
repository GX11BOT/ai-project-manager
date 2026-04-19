// AI Orchestrator Service - Coordinates multiple AI agents
const { executeAgent } = require('./groqService');
const agentPrompts = require('../agents/agentPrompts');
const Task = require('../models/Task');
const Timeline = require('../models/Timeline');
const RiskReport = require('../models/RiskReport');
const AIInsights = require('../models/AIInsights');
const Project = require('../models/Project');

const orchestrateAgents = async (projectId, projectInfo) => {
  console.log('🎯 Starting AI agent orchestration...');
  const orchestrationStart = Date.now();
  const results = {
    projectId,
    success: false,
    agents: {},
    data: {},
    error: null,
    executionTimeMs: 0,
  };

  try {
    // Step 1: Planner Agent
    console.log('\n📋 Step 1: Planner Agent');
    const plannerResult = await executeAgent('planner', agentPrompts.planner(projectInfo));
    results.agents.planner = plannerResult;
    if (!plannerResult.success) throw new Error(`Planner agent failed: ${plannerResult.error}`);
    const tasks = plannerResult.data;
    console.log(`✅ Generated ${tasks.length} tasks`);

    // Step 2: Timeline Agent
    console.log('\n📅 Step 2: Timeline Agent');
    const timelineResult = await executeAgent('timeline', agentPrompts.timeline(projectInfo, tasks));
    results.agents.timeline = timelineResult;
    if (!timelineResult.success) throw new Error(`Timeline agent failed: ${timelineResult.error}`);
    const timelineData = timelineResult.data;
    console.log(`✅ Generated timeline with ${timelineData.phases?.length || 0} phases`);

    // Step 3: Risk Analyzer Agent
    console.log('\n⚠️  Step 3: Risk Analyzer Agent');
    const riskResult = await executeAgent('riskAnalyzer', agentPrompts.riskAnalyzer(projectInfo, tasks));
    results.agents.riskAnalyzer = riskResult;
    if (!riskResult.success) throw new Error(`Risk analyzer failed: ${riskResult.error}`);
    const risks = riskResult.data;
    console.log(`✅ Identified ${risks.length} risks`);

    // Step 4: Resource Planner Agent
    console.log('\n👥 Step 4: Resource Planner Agent');
    const resourceResult = await executeAgent('resourcePlanner', agentPrompts.resourcePlanner(projectInfo, tasks));
    results.agents.resourcePlanner = resourceResult;
    if (!resourceResult.success) throw new Error(`Resource planner failed: ${resourceResult.error}`);
    const resources = resourceResult.data;
    console.log(`✅ Suggested ${resources.length} team roles`);

    // Step 5: Insights Generator Agent
    console.log('\n💡 Step 5: Insights Generator Agent');
    const insightsResult = await executeAgent('insightsGenerator', agentPrompts.insightsGenerator(projectInfo, tasks, risks));
    results.agents.insightsGenerator = insightsResult;
    if (!insightsResult.success) throw new Error(`Insights generator failed: ${insightsResult.error}`);
    const insights = insightsResult.data;
    console.log(`✅ Generated insights and recommendations`);

    results.data = { tasks, timeline: timelineData, risks, resources, insights };
    results.success = true;
    results.executionTimeMs = Date.now() - orchestrationStart;
    console.log(`\n✅ Orchestration completed in ${results.executionTimeMs}ms`);
    return results;
  } catch (error) {
    console.error('❌ Orchestration error:', error.message);
    results.error = error.message;
    results.executionTimeMs = Date.now() - orchestrationStart;
    return results;
  }
};

// Derive severity from probability * impact score
const computeSeverity = (probability, impact) => {
  const score = (Number(probability) || 0.5) * (Number(impact) || 0.5);
  if (score >= 0.6) return 'critical';
  if (score >= 0.35) return 'high';
  if (score >= 0.15) return 'medium';
  return 'low';
};

// Normalize AI output to match model schemas before saving
const normalizePhases = (phases = []) =>
  phases.map((p, idx) => ({
    name: p.name || p.phaseName || `Phase ${idx + 1}`,
    description: p.description || '',
    durationDays: Number(p.durationDays || p.duration || p.durationInDays || 0),
    order: idx,
    percentageComplete: 0,
  }));

const normalizeMilestones = (milestones = []) =>
  milestones.map(m => ({
    name: m.name || m.milestoneName || m.milestone || '',
    description: m.description || '',
    importance: ['low', 'medium', 'high', 'critical'].includes(m.importance) ? m.importance : 'medium',
    status: 'pending',
  }));

const normalizeRisks = (risks = []) =>
  risks.map(r => {
    const prob = Number(r.probability ?? 0.5);
    const impact = Number(r.impact ?? 0.5);
    // mitigation may arrive as a plain string or as an object
    const mitigationStrategy = typeof r.mitigation === 'string'
      ? r.mitigation
      : r.mitigation?.strategy || '';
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
      mitigation: {
        strategy: mitigationStrategy,
        preventiveMeasures,
        responseMeasures: [],
      },
      affectedPhase: r.affectedPhase || '',
      status: 'identified',
    };
  });

const savePlanToDatabase = async (projectId, orchestrationData, projectDeadline) => {
  try {
    console.log('💾 Saving plan to database...');

    // Save tasks
    if (orchestrationData.tasks && Array.isArray(orchestrationData.tasks)) {
      const taskDocs = orchestrationData.tasks.map(task => ({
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
      console.log(`✅ Saved ${taskDocs.length} tasks`);
    }

    // Save timeline
    if (orchestrationData.timeline) {
      const startDate = new Date();
      const endDate = projectDeadline
        ? new Date(projectDeadline)
        : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
      const totalDurationDays = Math.max(1, Math.round((endDate - startDate) / (24 * 60 * 60 * 1000)));

      const timeline = await Timeline.create({
        projectId,
        projectStartDate: startDate,
        projectEndDate: endDate,
        totalDurationDays,
        phases: normalizePhases(orchestrationData.timeline.phases),
        milestones: normalizeMilestones(orchestrationData.timeline.milestones),
        weeklyBreakdown: orchestrationData.timeline.weeklyBreakdown || [],
        bufferDays: orchestrationData.timeline.bufferDays || 5,
      });
      await Project.findByIdAndUpdate(projectId, { timelineId: timeline._id });
      console.log('✅ Saved timeline');
    }

    // Save risks
    if (orchestrationData.risks) {
      const normalizedRisks = normalizeRisks(orchestrationData.risks);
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
          averageRiskScore: normalizedRisks.reduce((s, r) => s + r.riskScore, 0) / (normalizedRisks.length || 1),
        },
      });
      await Project.findByIdAndUpdate(projectId, { riskReportId: riskReport._id });
      console.log(`✅ Saved ${normalizedRisks.length} risks`);
    }

    // Save insights
    if (orchestrationData.insights) {
      const aiInsights = await AIInsights.create({
        projectId,
        bestPractices: orchestrationData.insights.bestPractices || [],
        recommendations: orchestrationData.insights.recommendations || [],
        qualityAssuranceTips: orchestrationData.insights.qualityTips || [],
        teamComposition: orchestrationData.insights.resources || [],
        resourceOptimizations: orchestrationData.resources || [],
        metrics: {
          successCriteria: orchestrationData.insights.successCriteria || [],
          kpis: orchestrationData.insights.kpis || [],
        },
        generatedAt: new Date(),
      });
      await Project.findByIdAndUpdate(projectId, { aiInsightsId: aiInsights._id });
      console.log('✅ Saved insights');
    }

    console.log('✅ Database save completed');
    return { success: true };
  } catch (error) {
    console.error('❌ Database save error:', error.message);
    return { success: false, error: error.message };
  }
};

// Reprioritize tasks using AI (Feature 6)
const reprioritizeTasks = async (projectId, criteria) => {
  const project = await Project.findById(projectId).lean();
  if (!project) return { success: false, error: 'Project not found' };

  const tasks = await Task.find({ projectId }).lean();
  if (!tasks.length) return { success: false, error: 'No tasks found' };

  const projectInfo = {
    name: project.name,
    deadline: project.deadline,
    teamSize: project.estimatedTeamSize,
    complexity: project.complexity,
  };

  const result = await executeAgent(
    'taskReprioritizer',
    agentPrompts.taskReprioritizer(tasks, criteria, projectInfo)
  );
  if (!result.success) return { success: false, error: result.error };

  const updates = Array.isArray(result.data) ? result.data : [];
  if (!updates.length) return { success: false, error: 'No reprioritization data returned' };

  const bulkOps = updates
    .filter((u) => u.taskId && u.newPriority != null)
    .map((u) => ({
      updateOne: {
        filter: { _id: u.taskId, projectId },
        update: { $set: { priority: Math.min(100, Math.max(1, Number(u.newPriority))) } },
      },
    }));

  if (bulkOps.length) await Task.bulkWrite(bulkOps);

  const updatedTasks = await Task.find({ projectId }).lean();
  return { success: true, updated: bulkOps.length, tasks: updatedTasks };
};

module.exports = { orchestrateAgents, savePlanToDatabase, reprioritizeTasks };
