// AI Agent Prompts - Structured prompts for 5 specialized AI agents

// Strip control characters and limit length to prevent prompt injection
const sanitize = (value, maxLen = 500) => {
  if (value == null) return '';
  return String(value)
    .replace(/[\x00-\x1F\x7F]/g, ' ')
    .replace(/`/g, "'")
    .substring(0, maxLen)
    .trim();
};

const agentPrompts = {
  planner: (projectInfo) => `
You are an expert project planner. Break down the following project into detailed tasks.
Project Name: ${sanitize(projectInfo.name, 200)}
Description: ${sanitize(projectInfo.description, 1000)}
Constraints: ${sanitize(projectInfo.constraints, 500) || 'None specified'}
Team Size: ${sanitize(projectInfo.teamSize, 50) || 'Not specified'}
Deadline: ${sanitize(projectInfo.deadline, 50) || 'Not specified'}

Return a JSON array of tasks. Use EXACTLY these field names:
[
  {
    "taskName": "Task name",
    "description": "Task description",
    "estimatedDays": 5,
    "priority": 80,
    "dependencies": ["Task 1"],
    "requiredSkills": ["Skill1"],
    "phase": "Phase name"
  }
]

IMPORTANT: Output ONLY valid JSON. No markdown, no code blocks, just the array.
`,

  timeline: (projectInfo, tasks) => `
You are an expert timeline planner. Create a detailed project timeline.
Project: ${sanitize(projectInfo.name, 200)}
Total Tasks: ${tasks ? tasks.length : 0}
Deadline: ${sanitize(projectInfo.deadline, 50) || 'Not specified'}

Return a JSON object. Use EXACTLY these field names (name, durationDays — not phaseName or duration):
{
  "phases": [
    {
      "name": "Phase name",
      "description": "Phase description",
      "durationDays": 10,
      "order": 0
    }
  ],
  "milestones": [
    {
      "name": "Milestone name",
      "description": "Description",
      "importance": "high"
    }
  ],
  "weeklyBreakdown": [
    {
      "weekNumber": 1,
      "phase": "Phase name",
      "focusAreas": ["Area 1"]
    }
  ],
  "bufferDays": 5
}

IMPORTANT: Output ONLY valid JSON. No markdown, no code blocks.
`,

  riskAnalyzer: (projectInfo, tasks) => `
You are an expert risk analyst. Identify risks for this project.
Project: ${sanitize(projectInfo.name, 200)}
Complexity: ${sanitize(projectInfo.complexity, 50) || 'medium'}
Task Count: ${tasks ? tasks.length : 0}

Return a JSON array. Use EXACTLY these field names. "mitigation" must be a plain string, "severity" must be one of: low, medium, high, critical.
[
  {
    "name": "Risk name",
    "description": "Description",
    "category": "technical",
    "probability": 0.6,
    "impact": 0.8,
    "severity": "high",
    "mitigation": "Plain text strategy to mitigate this risk",
    "preventiveMeasures": ["Action 1", "Action 2"],
    "affectedPhase": "Phase name"
  }
]

IMPORTANT: Output ONLY valid JSON. No markdown, no code blocks.
`,

  resourcePlanner: (projectInfo, tasks) => `
You are an expert resource planner. Suggest team composition.
Project: ${sanitize(projectInfo.name, 200)}
Estimated Team Size: ${sanitize(projectInfo.teamSize, 50) || 'Not specified'}
Budget: ${sanitize(projectInfo.budget, 50) || 'Not specified'}
Task Count: ${tasks ? tasks.length : 0}

Return a JSON array:
[
  {
    "role": "Role name",
    "skills": ["Skill1", "Skill2"],
    "fullTimeEquivalent": 1.0,
    "startPhase": "Phase 1",
    "endPhase": "Phase 3",
    "responsibilities": ["Responsibility 1"]
  }
]

IMPORTANT: Output ONLY valid JSON. No markdown, no code blocks.
`,

  insightsGenerator: (projectInfo, tasks, risks) => `
You are an expert project consultant. Generate insights and recommendations.
Project: ${sanitize(projectInfo.name, 200)}
Complexity: ${sanitize(projectInfo.complexity, 50) || 'medium'}
Identified Risks: ${risks ? risks.length : 0}

Return a JSON object:
{
  "bestPractices": [
    {
      "title": "Practice name",
      "description": "Description",
      "benefit": "Expected benefit"
    }
  ],
  "recommendations": [
    {
      "title": "Recommendation",
      "description": "Description",
      "priority": 8,
      "implementationSteps": ["Step 1"],
      "expectedOutcome": "Outcome"
    }
  ],
  "qualityTips": [
    {
      "phase": "Phase name",
      "tip": "QA tip"
    }
  ],
  "successCriteria": ["Criteria 1"],
  "kpis": ["KPI 1"]
}

IMPORTANT: Output ONLY valid JSON. No markdown, no code blocks.
`,
  taskReprioritizer: (tasks, criteria, projectInfo) => `
You are an expert project manager. Reprioritize the following tasks based on the given criteria.
Project: ${sanitize(projectInfo.name, 200)}
Deadline: ${sanitize(projectInfo.deadline ? String(projectInfo.deadline) : 'Not specified', 50)}
Team Size: ${sanitize(projectInfo.teamSize ? String(projectInfo.teamSize) : 'Not specified', 50)}
Complexity: ${sanitize(projectInfo.complexity || 'medium', 50)}
Reprioritization Criteria: ${sanitize(criteria, 100)}

Tasks to reprioritize:
${tasks.slice(0, 50).map((t) => `- ID: ${t._id} | Name: ${sanitize(t.name, 100)} | Current Priority: ${t.priority} | Due: ${t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : 'N/A'} | Risk: ${t.riskLevel || 'low'} | Dependencies: ${(t.dependsOn || []).length}`).join('\n')}

Criteria definitions:
- deadline: prioritize tasks with earliest due dates highest
- risk: prioritize tasks with highest risk levels (high > medium > low)
- team_size: spread work evenly; prioritize tasks matching available team roles
- dependencies: prioritize tasks that unblock the most other tasks

Return ONLY a JSON array sorted by newPriority descending:
[
  {
    "taskId": "task_id_string",
    "newPriority": 85,
    "reason": "Brief reason for this priority"
  }
]

IMPORTANT: Output ONLY valid JSON. No markdown, no code blocks. Include ALL ${tasks.length} tasks.
`,
};

module.exports = agentPrompts;
