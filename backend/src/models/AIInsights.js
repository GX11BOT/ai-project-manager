// AIInsights Model - Stores AI recommendations and insights
const mongoose = require('mongoose');

const insightsSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      unique: true,
      index: true,
    },
    bestPractices: [
      {
        title: String,
        description: String,
        category: String,
        benefit: String,
        difficulty: {
          type: String,
          enum: ['easy', 'medium', 'hard'],
        },
      },
    ],
    recommendations: [
      {
        title: String,
        description: String,
        priority: {
          type: Number,
          min: 1,
          max: 10,
        },
        category: String,
        expectedOutcome: String,
        implementationSteps: [String],
        estimatedEffort: String,
        status: {
          type: String,
          enum: ['pending', 'implementing', 'implemented'],
          default: 'pending',
        },
      },
    ],
    resourceOptimizations: [
      {
        area: String,
        suggestion: String,
        potentialSavings: String,
        complexity: String,
      },
    ],
    qualityAssuranceTips: [
      {
        phase: String,
        tip: String,
        priority: Number,
      },
    ],
    teamComposition: [
      {
        role: String,
        skills: [String],
        fullTimeEquivalent: Number,
        recommendedStartPhase: String,
        recommendedEndPhase: String,
      },
    ],
    metrics: {
      successCriteria: [String],
      kpis: [String],
      measurables: [String],
    },
    generatedAt: Date,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AIInsights', insightsSchema);
