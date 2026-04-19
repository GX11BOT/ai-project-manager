// RiskReport Model - Stores AI-identified risks and mitigation strategies
const mongoose = require('mongoose');

const riskReportSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      unique: true,
      index: true,
    },
    risks: [
      {
        name: String,
        description: String,
        category: {
          type: String,
          enum: ['technical', 'schedule', 'resource', 'budget', 'external', 'other'],
        },
        probability: {
          type: Number,
          min: 0,
          max: 1,
          default: 0.5,
        },
        impact: {
          type: Number,
          min: 0,
          max: 1,
          default: 0.5,
        },
        riskScore: {
          type: Number,
          min: 0,
          max: 1,
          default: 0.25,
        },
        severity: {
          type: String,
          enum: ['low', 'medium', 'high', 'critical'],
          default: 'medium',
        },
        mitigation: {
          strategy: String,
          preventiveMeasures: [String],
          responseMeasures: [String],
          owner: String,
        },
        status: {
          type: String,
          enum: ['identified', 'mitigating', 'mitigated', 'active'],
          default: 'identified',
        },
        affectedPhase: String,
        detectingBy: String,
      },
    ],
    overallRiskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    riskMetrics: {
      identifiedRisks: Number,
      mitigatedRisks: Number,
      activeRisks: Number,
      averageRiskScore: Number,
    },
    recommendations: [String],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('RiskReport', riskReportSchema);
