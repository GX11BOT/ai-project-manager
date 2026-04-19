import React, { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { memberAPI } from "../../services/apiService.js"
import Navbar from "../layout/Navbar.jsx"
import { FiArrowLeft, FiUserPlus, FiTrash2, FiEdit2, FiUsers } from "react-icons/fi"
import toast from "react-hot-toast"

const ROLE_COLORS = {
    owner: "bg-indigo-100 text-indigo-700",
    editor: "bg-amber-100 text-amber-700",
    viewer: "bg-gray-100 text-gray-600",
}

const MembersPage = () => {
    const { projectId } = useParams()
    const navigate = useNavigate()
    const [members, setMembers] = useState([])
    const [loading, setLoading] = useState(true)
    const [inviteEmail, setInviteEmail] = useState("")
    const [inviteRole, setInviteRole] = useState("viewer")
    const [inviting, setInviting] = useState(false)
    const [editingMember, setEditingMember] = useState(null)
    const [editRole, setEditRole] = useState("viewer")

    const load = () => {
        memberAPI
            .getMembers(projectId)
            .then((data) => setMembers(data.members || []))
            .catch(() => toast.error("Failed to load members"))
            .finally(() => setLoading(false))
    }

    useEffect(() => { load() }, [projectId])

    const handleInvite = async (e) => {
        e.preventDefault()
        if (!inviteEmail.trim()) return
        setInviting(true)
        try {
            await memberAPI.inviteMember(projectId, { email: inviteEmail.trim(), role: inviteRole })
            toast.success(`${inviteEmail} invited as ${inviteRole}`)
            setInviteEmail("")
            setInviteRole("viewer")
            load()
        } catch (err) {
            toast.error(err?.error || "Failed to invite member")
        } finally {
            setInviting(false)
        }
    }

    const handleRemove = async (userId, role) => {
        if (role === "owner") return
        if (!window.confirm("Remove this member from the project?")) return
        try {
            await memberAPI.removeMember(projectId, userId)
            toast.success("Member removed")
            load()
        } catch (err) {
            toast.error(err?.error || "Failed to remove member")
        }
    }

    const handleRoleUpdate = async () => {
        try {
            await memberAPI.updateMemberRole(projectId, editingMember.userId, editRole)
            toast.success("Role updated")
            setEditingMember(null)
            load()
        } catch (err) {
            toast.error(err?.error || "Failed to update role")
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => navigate(`/projects/${projectId}/dashboard`)}
                    className="flex items-center gap-1.5 text-gray-400 hover:text-indigo-600 text-sm font-semibold mb-6 transition"
                >
                    <FiArrowLeft size={14} /> Back to Dashboard
                </button>

                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                        <FiUsers size={22} className="text-indigo-600" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-gray-900">Team Members</h1>
                        <p className="text-gray-500 text-sm">{members.length} member{members.length !== 1 ? "s" : ""}</p>
                    </div>
                </div>

                {/* Invite Form */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                    <h2 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                        <FiUserPlus className="text-indigo-500" /> Invite Member
                    </h2>
                    <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3">
                        <input
                            type="email"
                            placeholder="Email address"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                            required
                        />
                        <select
                            value={inviteRole}
                            onChange={(e) => setInviteRole(e.target.value)}
                            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
                        >
                            <option value="viewer">Viewer</option>
                            <option value="editor">Editor</option>
                        </select>
                        <button
                            type="submit"
                            disabled={inviting}
                            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-2"
                        >
                            {inviting ? (
                                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Inviting…</>
                            ) : (
                                <><FiUserPlus size={14} /> Invite</>
                            )}
                        </button>
                    </form>
                </div>

                {/* Member List */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h2 className="font-black text-gray-900">Current Members</h2>
                    </div>
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : members.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">
                            <FiUsers size={32} className="mx-auto mb-3 opacity-30" />
                            <p className="font-semibold">No members yet</p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {members.map((member) => (
                                <li key={member.userId} className="px-6 py-4 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                                            {(member.userId || "?")[0]?.toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm">{member.userId}</p>
                                            <p className="text-xs text-gray-400">
                                                Joined {member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : "—"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${ROLE_COLORS[member.role] || ROLE_COLORS.viewer}`}>
                                            {member.role}
                                        </span>
                                        {member.role !== "owner" && (
                                            <>
                                                <button
                                                    onClick={() => { setEditingMember(member); setEditRole(member.role) }}
                                                    className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                                    title="Change role"
                                                >
                                                    <FiEdit2 size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleRemove(member.userId, member.role)}
                                                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                                    title="Remove member"
                                                >
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* Role Edit Modal */}
            {editingMember && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 w-80 shadow-2xl">
                        <h3 className="font-black text-gray-900 mb-4">Change Role</h3>
                        <p className="text-sm text-gray-500 mb-4">Update role for <strong>{editingMember.userId}</strong></p>
                        <select
                            value={editRole}
                            onChange={(e) => setEditRole(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300 mb-4"
                        >
                            <option value="viewer">Viewer</option>
                            <option value="editor">Editor</option>
                        </select>
                        <div className="flex gap-3">
                            <button onClick={() => setEditingMember(null)} className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50">Cancel</button>
                            <button onClick={handleRoleUpdate} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700">Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default MembersPage
