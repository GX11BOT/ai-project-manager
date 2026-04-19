// Project Access Middleware - Checks ownership or membership (Feature 4)
const Project = require('../models/Project');

/**
 * Checks if a user has access to a project.
 * @param {string} projectId
 * @param {string} userId - req.user.id (string from JWT)
 * @param {'owner'|'editor'|'viewer'} requiredRole - minimum role required
 * @returns {Object|null} project if access granted, null otherwise
 */
const checkProjectAccess = async (projectId, userId, requiredRole = 'viewer') => {
  const project = await Project.findById(projectId);
  if (!project) return null;

  const userIdStr = String(userId);
  const ownerStr = String(project.userId);

  // Owner has full access
  if (ownerStr === userIdStr) return project;

  // Check membership
  const member = (project.members || []).find((m) => String(m.userId) === userIdStr);
  if (!member) return null;

  const roleHierarchy = { viewer: 0, editor: 1, owner: 2 };
  const memberLevel = roleHierarchy[member.role] ?? 0;
  const requiredLevel = roleHierarchy[requiredRole] ?? 0;

  if (memberLevel >= requiredLevel) return project;
  return null;
};

module.exports = { checkProjectAccess };
