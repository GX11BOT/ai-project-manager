// Project Model - Stores AI-generated project plans
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    objective: String,
    constraints: [String],
    budget: {
      type: Number,
      default: null,
    },
    estimatedTeamSize: {
      type: Number,
      default: null,
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['planning', 'in-progress', 'on-hold', 'completed', 'cancelled', 'failed'],
      default: 'planning',
      index: true,
    },
    complexity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    
    // AI-generated metadata
    generatedAt: {
      type: Date,
      default: null,
    },
    aiMetadata: {
      planningTimeMs: Number,
      agentsUsed: [String],
      version: String,
    },

    // Statistics
    stats: {
      totalTasks: { type: Number, default: 0 },
      completedTasks: { type: Number, default: 0 },
      inProgressTasks: { type: Number, default: 0 },
      blockedTasks: { type: Number, default: 0 },
      totalRisks: { type: Number, default: 0 },
      criticalRisks: { type: Number, default: 0 },
    },

    // References to related data
    timelineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Timeline',
      default: null,
    },
    riskReportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RiskReport',
      default: null,
    },
    aiInsightsId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AIInsights',
      default: null,
    },

    // Team members (Feature 4)
    members: [
      {
        userId: { type: String, required: true },
        role: { type: String, enum: ['owner', 'editor', 'viewer'], default: 'viewer' },
        joinedAt: { type: Date, default: Date.now },
      },
    ],

    // Health score (Feature 2)
    healthScore: {
      score: { type: Number, min: 0, max: 100, default: undefined },
      // Keep status optional until health is first computed.
      status: { type: String, enum: ['Healthy', 'At Risk', 'Critical', null], default: undefined },
      calculatedAt: { type: Date, default: undefined },
      factors: [
        {
          label: String,
          deduction: Number,
          reason: String,
        },
      ],
    },

    tags: [String],
    archivedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Index for common queries
projectSchema.index({ userId: 1, createdAt: -1 });
projectSchema.index({ userId: 1, status: 1 });
projectSchema.index({ complexity: 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);
