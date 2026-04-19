// Health Score Service - Calculates project health score (Feature 2)

/**
 * Calculate health score for a project.
 * @param {Object} project - Mongoose project document or plain object
 * @param {Array}  tasks   - Array of task documents
 * @param {Object} riskReport - RiskReport document (may be null)
 * @returns {{ score: Number, status: String, factors: Array }}
 */
const calculateHealthScore = (project, tasks, riskReport) => {
  let score = 100;
  const factors = [];
  const today = new Date();

  // Overdue tasks: dueDate < today && status !== 'completed'
  const overdueTasks = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < today && t.status !== 'completed'
  );
  if (overdueTasks.length > 0) {
    const deduction = overdueTasks.length * 5;
    score -= deduction;
    factors.push({
      label: 'Overdue Tasks',
      deduction,
      reason: `${overdueTasks.length} task(s) past their due date`,
    });
  }

  // Blocked tasks
  const blockedTasks = tasks.filter((t) => t.status === 'blocked');
  if (blockedTasks.length > 0) {
    const deduction = blockedTasks.length * 10;
    score -= deduction;
    factors.push({
      label: 'Blocked Tasks',
      deduction,
      reason: `${blockedTasks.length} task(s) are blocked`,
    });
  }

  // Critical and high severity risks
  if (riskReport && Array.isArray(riskReport.risks)) {
    const criticalRisks = riskReport.risks.filter((r) => r.severity === 'critical');
    const highRisks = riskReport.risks.filter((r) => r.severity === 'high');

    if (criticalRisks.length > 0) {
      const deduction = criticalRisks.length * 15;
      score -= deduction;
      factors.push({
        label: 'Critical Risks',
        deduction,
        reason: `${criticalRisks.length} critical risk(s) identified`,
      });
    }
    if (highRisks.length > 0) {
      const deduction = highRisks.length * 8;
      score -= deduction;
      factors.push({
        label: 'High Risks',
        deduction,
        reason: `${highRisks.length} high-severity risk(s) identified`,
      });
    }
  }

  // Deadline proximity
  if (project.deadline) {
    const deadline = new Date(project.deadline);
    const daysUntilDeadline = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
    const progress = project.progress || 0;

    if (daysUntilDeadline < 7 && progress < 50) {
      score -= 20;
      factors.push({
        label: 'Deadline Proximity',
        deduction: 20,
        reason: `Deadline in ${daysUntilDeadline} day(s) but only ${Math.round(progress)}% complete`,
      });
    } else if (daysUntilDeadline < 14 && progress < 30) {
      score -= 15;
      factors.push({
        label: 'Deadline Proximity',
        deduction: 15,
        reason: `Deadline in ${daysUntilDeadline} day(s) but only ${Math.round(progress)}% complete`,
      });
    }
  }

  // Clamp to [0, 100]
  score = Math.max(0, Math.min(100, score));

  let status;
  if (score >= 75) status = 'Healthy';
  else if (score >= 40) status = 'At Risk';
  else status = 'Critical';

  return { score: Math.round(score), status, factors };
};

module.exports = { calculateHealthScore };
