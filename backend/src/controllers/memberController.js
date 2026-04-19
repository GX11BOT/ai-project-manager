// Member Controller - Handles team member management (Feature 4)
const Project = require('../models/Project');
const User = require('../models/User');
const { checkProjectAccess } = require('../middleware/projectAccess');

// GET /projects/:id/members
exports.getMembers = async (req, res) => {
  try {
    const project = await checkProjectAccess(req.params.id, req.user.id, 'viewer');
    if (!project) return res.status(404).json({ error: 'Project not found or access denied' });
    res.json({ members: project.members || [] });
  } catch (error) {
    console.error('GetMembers error:', error);
    res.status(500).json({ error: error.message });
  }
};

// POST /projects/:id/members/invite  { email, role }
exports.inviteMember = async (req, res) => {
  try {
    const project = await checkProjectAccess(req.params.id, req.user.id, 'owner');
    if (!project) return res.status(404).json({ error: 'Project not found or access denied' });

    const { email, role = 'viewer' } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });
    if (!['editor', 'viewer'].includes(role))
      return res.status(400).json({ error: 'Role must be editor or viewer' });

    const invitedUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (!invitedUser) return res.status(404).json({ error: 'User with that email not found' });

    const userId = invitedUser._id.toString();
    const ownerStr = String(project.userId);

    if (userId === ownerStr) return res.status(400).json({ error: 'User is already the project owner' });

    const alreadyMember = (project.members || []).some((m) => m.userId === userId);
    if (alreadyMember) return res.status(400).json({ error: 'User is already a member' });

    project.members.push({ userId, role, joinedAt: new Date() });
    await project.save();

    res.status(201).json({
      message: 'Member invited successfully',
      member: { userId, role, name: invitedUser.name, email: invitedUser.email },
    });
  } catch (error) {
    console.error('InviteMember error:', error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE /projects/:id/members/:userId
exports.removeMember = async (req, res) => {
  try {
    const project = await checkProjectAccess(req.params.id, req.user.id, 'owner');
    if (!project) return res.status(404).json({ error: 'Project not found or access denied' });

    const targetUserId = req.params.userId;
    if (String(project.userId) === targetUserId)
      return res.status(400).json({ error: 'Cannot remove the project owner' });

    const idx = (project.members || []).findIndex((m) => m.userId === targetUserId);
    if (idx === -1) return res.status(404).json({ error: 'Member not found' });

    project.members.splice(idx, 1);
    await project.save();

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    console.error('RemoveMember error:', error);
    res.status(500).json({ error: error.message });
  }
};

// PUT /projects/:id/members/:userId/role  { role }
exports.updateMemberRole = async (req, res) => {
  try {
    const project = await checkProjectAccess(req.params.id, req.user.id, 'owner');
    if (!project) return res.status(404).json({ error: 'Project not found or access denied' });

    const { role } = req.body;
    if (!['editor', 'viewer'].includes(role))
      return res.status(400).json({ error: 'Role must be editor or viewer' });

    const member = (project.members || []).find((m) => m.userId === req.params.userId);
    if (!member) return res.status(404).json({ error: 'Member not found' });

    member.role = role;
    await project.save();

    res.json({ message: 'Member role updated', member });
  } catch (error) {
    console.error('UpdateMemberRole error:', error);
    res.status(500).json({ error: error.message });
  }
};
