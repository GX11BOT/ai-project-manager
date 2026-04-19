// Notification Service - Manages user notifications (Feature 5)
const Notification = require('../models/Notification');

const createNotification = async (userId, projectId, type, title, message, metadata = {}) => {
  try {
    const notification = await Notification.create({
      userId,
      projectId,
      type,
      title,
      message,
      metadata,
    });
    return { success: true, data: notification };
  } catch (error) {
    console.error('createNotification error:', error.message);
    return { success: false, error: error.message };
  }
};

const getUserNotifications = async (userId) => {
  try {
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return { success: true, data: notifications };
  } catch (error) {
    console.error('getUserNotifications error:', error.message);
    return { success: false, error: error.message };
  }
};

const markAsRead = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { read: true },
      { new: true }
    );
    if (!notification) return { success: false, error: 'Notification not found' };
    return { success: true, data: notification };
  } catch (error) {
    console.error('markAsRead error:', error.message);
    return { success: false, error: error.message };
  }
};

const markAllAsRead = async (userId) => {
  try {
    await Notification.updateMany({ userId, read: false }, { read: true });
    return { success: true };
  } catch (error) {
    console.error('markAllAsRead error:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Generate project-level notifications. Uses upsert logic to avoid
 * duplicating notifications created within the last 24 hours for the
 * same project + type + item key (stored in metadata.itemKey).
 */
const generateProjectNotifications = async (project, tasks, riskReport) => {
  if (!project || !project.userId) return;
  const userId = project.userId.toString();
  const projectId = project._id;
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const upsertNotification = async (type, title, message, metadata) => {
    try {
      const exists = await Notification.findOne({
        userId,
        projectId,
        type,
        'metadata.itemKey': metadata.itemKey,
        createdAt: { $gte: cutoff },
      });
      if (!exists) {
        await Notification.create({ userId, projectId, type, title, message, metadata });
      }
    } catch (err) {
      console.error('upsertNotification error:', err.message);
    }
  };

  const today = new Date();
  const threeDays = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);

  for (const task of tasks || []) {
    // Deadline warning
    if (task.dueDate && new Date(task.dueDate) <= threeDays && task.status !== 'completed') {
      await upsertNotification(
        'deadline_warning',
        'Task Deadline Approaching',
        `Task "${task.name}" is due on ${new Date(task.dueDate).toLocaleDateString()}`,
        { itemKey: `task-deadline-${task._id}`, taskId: task._id, taskName: task.name }
      );
    }
    // Blocked task
    if (task.status === 'blocked') {
      await upsertNotification(
        'task_blocked',
        'Task Blocked',
        `Task "${task.name}" is currently blocked and needs attention`,
        { itemKey: `task-blocked-${task._id}`, taskId: task._id, taskName: task.name }
      );
    }
  }

  // High risk alerts
  if (riskReport && Array.isArray(riskReport.risks)) {
    for (const risk of riskReport.risks) {
      if (risk.severity === 'critical' && risk.status !== 'mitigated') {
        await upsertNotification(
          'high_risk_alert',
          'Critical Risk Detected',
          `Critical risk "${risk.name}" requires immediate attention`,
          { itemKey: `risk-critical-${risk.name}`, riskName: risk.name }
        );
      }
    }
  }
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  generateProjectNotifications,
};
