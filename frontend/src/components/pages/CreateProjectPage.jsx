import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { generateProject } from "../../store/projectSlice.js"
import Navbar from "../layout/Navbar.jsx"
import toast from "react-hot-toast"
import {
    FiArrowLeft,
    FiZap,
    FiCheckCircle,
    FiCalendar,
    FiDollarSign,
    FiUsers,
    FiAlertTriangle,
    FiList,
    FiCpu,
    FiBookmark,
    FiTrendingUp,
} from "react-icons/fi"

const AI_STEPS = [
    { icon: <FiCpu />, label: "Analyzing project requirements..." },
    { icon: <FiList />, label: "Generating task breakdown..." },
    { icon: <FiCalendar />, label: "Building timeline & milestones..." },
    { icon: <FiAlertTriangle />, label: "Running risk assessment..." },
    { icon: <FiUsers />, label: "Planning team composition..." },
    { icon: <FiZap />, label: "Generating AI insights..." },
    { icon: <FiCheckCircle />, label: "Finalizing your project plan..." },
]

const FEATURES = [
    { icon: <FiList />, text: "Task breakdown" },
    { icon: <FiCalendar />, text: "Smart timeline" },
    { icon: <FiAlertTriangle />, text: "Risk analysis" },
    { icon: <FiUsers />, text: "Team plan" },
    { icon: <FiBookmark />, text: "Best practices" },
    { icon: <FiTrendingUp />, text: "Success metrics" },
]

// Defined outside component so React doesn't remount it on every parent re-render,
// which would cause the focused input to lose focus on each keystroke.
const InputField = ({
    label,
    name,
    type = "text",
    placeholder,
    icon,
    optional,
    value,
    onChange,
}) => (
    <div>
        <label className="block text-sm font-bold text-gray-700 mb-2">
            {label}{" "}
            {optional && (
                <span className="text-gray-400 font-normal">(optional)</span>
            )}
        </label>
        <div className="relative">
            {icon && (
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {icon}
                </div>
            )}
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full ${icon ? "pl-10" : "pl-4"} pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900 bg-gray-50 focus:bg-white transition text-sm font-medium`}
            />
        </div>
    </div>
)

const CreateProjectPage = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { loading, error } = useSelector((state) => state.projects)
    const [stepIdx, setStepIdx] = useState(0)

    const [formData, setFormData] = useState({
        projectName: "",
        description: "",
        budget: "",
        teamSize: "",
        deadline: "",
    })

    // Cycle through AI steps while loading
    useEffect(() => {
        if (!loading) {
            setStepIdx(0)
            return
        }
        const id = setInterval(
            () => setStepIdx((i) => (i + 1) % AI_STEPS.length),
            2200
        )
        return () => clearInterval(id)
    }, [loading])

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!formData.projectName.trim() || !formData.description.trim()) {
            toast.error("Project name and description are required")
            return
        }
        try {
            const payload = {
                projectName: formData.projectName.trim(),
                description: formData.description.trim(),
                budget: formData.budget ? parseInt(formData.budget) : null,
                teamSize: formData.teamSize
                    ? parseInt(formData.teamSize)
                    : null,
                deadline: formData.deadline || null,
            }
            const result = await dispatch(generateProject(payload)).unwrap()
            toast.success("Project plan generated successfully!")
            navigate(`/projects/${result.project._id}/dashboard`)
        } catch (err) {
            toast.error(err || "Failed to generate project plan")
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            {/* Loading Overlay */}
            {loading && (
                <div className="fixed inset-0 bg-gray-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
                    <div className="bg-white rounded-3xl p-10 max-w-md w-full mx-4 text-center shadow-2xl">
                        <div className="relative w-20 h-20 mx-auto mb-6">
                            <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
                            <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
                            <div className="absolute inset-0 flex items-center justify-center text-2xl text-indigo-600">
                                {AI_STEPS[stepIdx].icon}
                            </div>
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 mb-2">
                            Generating Your Plan
                        </h3>
                        <p className="text-indigo-600 font-semibold text-sm mb-6 min-h-[20px] transition-all">
                            {AI_STEPS[stepIdx].label}
                        </p>
                        {/* Agent progress pills */}
                        <div className="flex flex-wrap gap-2 justify-center">
                            {[
                                "Planner",
                                "Timeline",
                                "Risk Analyzer",
                                "Resource",
                                "Insights",
                            ].map((a, i) => (
                                <span
                                    key={a}
                                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                                        stepIdx > i
                                            ? "bg-indigo-100 text-indigo-700"
                                            : stepIdx === i
                                              ? "bg-indigo-600 text-white animate-pulse"
                                              : "bg-gray-100 text-gray-400"
                                    }`}
                                >
                                    {stepIdx > i ? "\u2713 " : ""}
                                    {a}
                                </span>
                            ))}
                        </div>
                        <p className="text-gray-400 text-xs mt-6">
                            This typically takes 30–60 seconds
                        </p>
                    </div>
                </div>
            )}

            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
                {/* Back */}
                <button
                    onClick={() => navigate("/projects")}
                    className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 mb-8 font-semibold text-sm transition"
                >
                    <FiArrowLeft size={16} /> Back to Projects
                </button>

                {/* Header */}
                <div className="mb-8">
                    <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-bold mb-4">
                        <FiZap size={14} /> AI-Powered Planning
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 mb-3">
                        Create New Project
                    </h1>
                    <p className="text-gray-500 text-lg">
                        Describe your project and 5 specialized AI agents will
                        build a complete plan for you.
                    </p>
                </div>

                {/* What you'll get */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
                    {FEATURES.map(({ icon, text }) => (
                        <div
                            key={text}
                            className="flex items-center gap-2 bg-white border border-gray-100 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700 shadow-sm"
                        >
                            <span className="text-indigo-500">{icon}</span>{" "}
                            {text}
                        </div>
                    ))}
                </div>

                {/* Form */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <InputField
                            label="Project Name"
                            name="projectName"
                            placeholder="e.g., Food Delivery Mobile App"
                            value={formData.projectName}
                            onChange={handleChange}
                        />

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Project Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={5}
                                placeholder="Describe what you're building, the goals, key features, and any specific requirements. More detail = better plan."
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-gray-900 bg-gray-50 focus:bg-white transition text-sm font-medium resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <InputField
                                label="Budget (USD)"
                                name="budget"
                                type="number"
                                placeholder="e.g., 50000"
                                icon={<FiDollarSign size={15} />}
                                optional
                                value={formData.budget}
                                onChange={handleChange}
                            />
                            <InputField
                                label="Team Size"
                                name="teamSize"
                                type="number"
                                placeholder="e.g., 5"
                                icon={<FiUsers size={15} />}
                                optional
                                value={formData.teamSize}
                                onChange={handleChange}
                            />
                            <InputField
                                label="Deadline"
                                name="deadline"
                                type="date"
                                icon={<FiCalendar size={15} />}
                                optional
                                value={formData.deadline}
                                onChange={handleChange}
                            />
                        </div>

                        {error && (
                            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                                <FiAlertTriangle className="text-red-500 shrink-0" />
                                <p className="text-red-700 text-sm font-semibold">
                                    {error}
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-black rounded-2xl text-lg transition shadow-lg hover:shadow-indigo-200 flex items-center justify-center gap-2"
                        >
                            <FiZap size={20} />
                            Generate AI Project Plan
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default CreateProjectPage
