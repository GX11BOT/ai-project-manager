// Notification Controller - Handles user notification endpoints (Feature 5)
const { getUserNotifications, markAsRead, markAllAsRead } = require('../services/notificationService');

// GET /notifications
exports.getNotifications = async (req, res) => {
  try {
    const result = await getUserNotifications(req.user.id);
    if (!result.success) return res.status(500).json({ error: result.error });
    res.json({ notifications: result.data });
  } catch (error) {
    console.error('GetNotifications error:', error);
    res.status(500).json({ error: error.message });
  }
};

// PUT /notifications/:id/read
exports.markRead = async (req, res) => {
  try {
    const result = await markAsRead(req.params.id, req.user.id);
    if (!result.success) return res.status(404).json({ error: result.error });
    res.json({ notification: result.data });
  } catch (error) {
    console.error('MarkRead error:', error);
    res.status(500).json({ error: error.message });
  }
};

// PUT /notifications/read-all
exports.markAllRead = async (req, res) => {
  try {
    const result = await markAllAsRead(req.user.id);
    if (!result.success) return res.status(500).json({ error: result.error });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('MarkAllRead error:', error);
    res.status(500).json({ error: error.message });
  }
};
