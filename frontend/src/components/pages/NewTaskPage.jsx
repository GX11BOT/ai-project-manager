import React, { useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { createNewTask } from "../../store/taskSlice.js"
import Navbar from "../layout/Navbar.jsx"
import toast from "react-hot-toast"
import { FiArrowLeft, FiSave, FiLoader } from "react-icons/fi"

const ROLES = [
    "frontend-developer", "backend-developer", "full-stack-developer",
    "ui-ux-designer", "project-manager", "devops-engineer",
    "qa-engineer", "data-scientist", "mobile-developer", "other",
]

const getPriorityLabel = (p) => {
    if (p >= 80) return { label: "Critical", cls: "text-red-600" }
    if (p >= 60) return { label: "High", cls: "text-orange-500" }
    if (p >= 40) return { label: "Medium", cls: "text-yellow-600" }
    return { label: "Low", cls: "text-green-600" }
}

const NewTaskPage = () => {
    const { projectId } = useParams()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { loading, error } = useSelector((state) => state.tasks)

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        priority: 50,
        estimatedDays: 1,
        assignedRole: "",
    })

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: name === "priority" || name === "estimatedDays" ? parseInt(value) || 0 : value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!formData.name.trim()) {
            toast.error("Task name is required")
            return
        }
        try {
            await dispatch(createNewTask({ projectId, ...formData })).unwrap()
            toast.success("Task created successfully!")
            navigate(`/projects/${projectId}/tasks`)
        } catch (err) {
            toast.error(err || "Failed to create task")
        }
    }

    const pri = getPriorityLabel(formData.priority)

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
                {/* Back */}
                <button
                    onClick={() => navigate(`/projects/${projectId}/tasks`)}
                    className="flex items-center gap-1.5 text-gray-400 hover:text-indigo-600 text-sm font-semibold mb-8 transition"
                >
                    <FiArrowLeft size={14} /> Back to Board
                </button>

                {/* Header */}
                <h1 className="text-4xl font-black text-gray-900 mb-2">New Task</h1>
                <p className="text-gray-500 mb-8">Add a task to this project&apos;s board.</p>

                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Task Name */}
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Task Name *</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g., Implement user authentication"
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-gray-50 focus:bg-white text-sm font-medium transition"
                                required
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Description <span className="text-gray-400 font-normal">(optional)</span>
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                placeholder="Describe what needs to be done..."
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-gray-50 focus:bg-white text-sm font-medium transition resize-none"
                            />
                        </div>

                        {/* Priority Slider */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-sm font-bold text-gray-700">Priority</label>
                                <span className={`text-sm font-black ${pri.cls}`}>{pri.label} ({formData.priority})</span>
                            </div>
                            <input
                                type="range"
                                name="priority"
                                min="1"
                                max="100"
                                value={formData.priority}
                                onChange={handleChange}
                                className="w-full accent-indigo-600"
                            />
                            <div className="flex justify-between text-xs text-gray-400 mt-1 font-semibold">
                                <span>Low</span><span>Medium</span><span>High</span><span>Critical</span>
                            </div>
                        </div>

                        {/* Bottom row */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Estimated Days</label>
                                <input
                                    type="number"
                                    name="estimatedDays"
                                    value={formData.estimatedDays}
                                    onChange={handleChange}
                                    min="1"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50 focus:bg-white text-sm font-medium transition"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    Assigned Role <span className="text-gray-400 font-normal">(optional)</span>
                                </label>
                                <select
                                    name="assignedRole"
                                    value={formData.assignedRole}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50 focus:bg-white text-sm font-medium transition"
                                >
                                    <option value="">Select role...</option>
                                    {ROLES.map((r) => (
                                        <option key={r} value={r}>{r.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {error && (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-semibold">
                                {error}
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => navigate(`/projects/${projectId}/tasks`)}
                                className="flex-1 py-3.5 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-black rounded-xl transition flex items-center justify-center gap-2"
                            >
                                {loading ? <FiLoader className="animate-spin" /> : <FiSave />}
                                {loading ? "Creating..." : "Create Task"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default NewTaskPage
