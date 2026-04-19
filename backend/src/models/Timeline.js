// Timeline Model - Stores project timeline and milestones
const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      unique: true,
      index: true,
    },
    projectStartDate: {
      type: Date,
      required: true,
    },
    projectEndDate: {
      type: Date,
      required: true,
    },
    totalDurationDays: {
      type: Number,
      required: true,
    },
    phases: [
      {
        name: String,
        description: String,
        startDate: Date,
        endDate: Date,
        durationDays: Number,
        percentageComplete: Number,
        order: Number,
      },
    ],
    milestones: [
      {
        name: String,
        description: String,
        dueDate: Date,
        status: {
          type: String,
          enum: ['pending', 'completed', 'delayed'],
          default: 'pending',
        },
        importance: {
          type: String,
          enum: ['low', 'medium', 'high', 'critical'],
          default: 'medium',
        },
      },
    ],
    weeklyBreakdown: [
      {
        weekNumber: Number,
        startDate: Date,
        endDate: Date,
        phase: String,
        tasksScheduled: Number,
        percentageComplete: Number,
      },
    ],
    criticalPath: [
      {
        taskName: String,
        duration: Number,
        dependencies: [String],
      },
    ],
    bufferDays: Number,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Timeline', timelineSchema);
