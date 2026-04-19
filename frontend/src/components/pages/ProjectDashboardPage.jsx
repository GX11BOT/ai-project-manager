import React, { useEffect, useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { fetchProjectDashboard } from "../../store/projectSlice.js"
import Navbar from "../layout/Navbar.jsx"
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    Legend,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts"
import {
    FiArrowRight,
    FiCheckCircle,
    FiAlertCircle,
    FiTrendingUp,
    FiArrowLeft,
    FiClock,
    FiAlertTriangle,
    FiZap,
    FiCalendar,
    FiUsers,
    FiLink,
    FiActivity,
} from "react-icons/fi"

const PIE_COLORS = ["#4f46e5", "#f59e0b", "#10b981", "#ef4444"]

// Inline HealthScoreBadge component
const HealthScoreBadge = ({ healthScore }) => {
    const [expanded, setExpanded] = useState(false)
    if (!healthScore) return null
    const { score, status, factors } = healthScore
    const color =
        status === "Healthy"
            ? { ring: "#10b981", bg: "bg-green-50", text: "text-green-700", badge: "bg-green-100 text-green-800" }
            : status === "At Risk"
            ? { ring: "#f59e0b", bg: "bg-amber-50", text: "text-amber-700", badge: "bg-amber-100 text-amber-800" }
            : { ring: "#ef4444", bg: "bg-red-50", text: "text-red-700", badge: "bg-red-100 text-red-800" }

    const radius = 36
    const circumference = 2 * Math.PI * radius
    const dashOffset = circumference - (score / 100) * circumference

    return (
        <div className={`${color.bg} rounded-2xl p-5 border border-gray-100`}>
            <div className="flex items-center gap-4">
                <svg width="96" height="96" className="flex-shrink-0">
                    <circle cx="48" cy="48" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="8" />
                    <circle
                        cx="48" cy="48" r={radius} fill="none"
                        stroke={color.ring} strokeWidth="8"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="round"
                        transform="rotate(-90 48 48)"
                        style={{ transition: "stroke-dashoffset 0.7s ease" }}
                    />
                    <text x="48" y="52" textAnchor="middle" fontSize="20" fontWeight="900" fill="#111827">{score}</text>
                </svg>
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Health Score</p>
                    <span className={`inline-block px-2.5 py-1 rounded-lg text-sm font-bold ${color.badge}`}>{status}</span>
                    {factors && factors.length > 0 && (
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className={`mt-2 text-xs font-semibold ${color.text} flex items-center gap-1`}
                        >
                            {expanded ? "Hide" : "Show"} breakdown ({factors.length} factors)
                        </button>
                    )}
                </div>
            </div>
            {expanded && factors && (
                <div className="mt-3 space-y-1.5 border-t border-gray-200 pt-3">
                    {factors.map((f, i) => (
                        <div key={i} className="flex items-center justify-between text-xs">
                            <span className="text-gray-600 truncate flex-1 mr-2">{f.label}</span>
                            <span className="font-bold text-red-600 flex-shrink-0">-{f.deduction}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

const ProjectDashboardPage = () => {
    const { projectId } = useParams()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { dashboard, loading, error } = useSelector((state) => state.projects)

    useEffect(() => {
        dispatch(fetchProjectDashboard(projectId))
    }, [projectId, dispatch])

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex items-center justify-center h-[calc(100vh-64px)]">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-gray-500 font-medium">Loading dashboard...</p>
                    </div>
                </div>
            </div>
        )
    }

    if (error || !dashboard) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex items-center justify-center h-[calc(100vh-64px)]">
                    <div className="text-center">
                        <div className="text-5xl mb-4">⚠️</div>
                        <p className="text-xl font-bold text-gray-900 mb-2">Failed to load dashboard</p>
                        <p className="text-gray-500 mb-6">{error || "No data available"}</p>
                        <button onClick={() => navigate("/projects")} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition">
                            Back to Projects
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const { project, stats: summary, timeline, risks, insights } = dashboard
    const healthScore = dashboard.healthScore || project?.healthScore

    // Pie data — always show all 4 statuses (include zeros)
    const todoCount = Math.max(0,
        (summary?.totalTasks || 0) -
        (summary?.completedTasks || 0) -
        (summary?.inProgressTasks || 0) -
        (summary?.blockedTasks || 0)
    )
    const pieData = [
        { name: "To Do", value: todoCount },
        { name: "In Progress", value: summary?.inProgressTasks || 0 },
        { name: "Completed", value: summary?.completedTasks || 0 },
        { name: "Blocked", value: summary?.blockedTasks || 0 },
    ]

    // Risk breakdown by category
    const riskCategoryMap = {}
    if (risks?.risks) {
        risks.risks.forEach((r) => {
            const cat = r.category || "other"
            riskCategoryMap[cat] = (riskCategoryMap[cat] || 0) + 1
        })
    }
    const riskCategoryData = Object.entries(riskCategoryMap).map(([cat, count]) => ({
        category: cat.charAt(0).toUpperCase() + cat.slice(1),
        count,
    }))

    // Task priority distribution — fetched from summary.tasks if available, else use stats
    const priorityBuckets = { Critical: 0, High: 0, Medium: 0, Low: 0 }
    if (dashboard.tasks) {
        dashboard.tasks.forEach((t) => {
            const p = t.priority || 50
            if (p >= 80) priorityBuckets.Critical++
            else if (p >= 60) priorityBuckets.High++
            else if (p >= 40) priorityBuckets.Medium++
            else priorityBuckets.Low++
        })
    }
    const priorityData = Object.entries(priorityBuckets).map(([name, count]) => ({ name, count }))
    const priorityColors = { Critical: "#ef4444", High: "#f59e0b", Medium: "#4f46e5", Low: "#10b981" }

    const StatCard = ({ icon, label, value, color, border }) => (
        <div className={`bg-white rounded-2xl p-5 border-l-4 ${border} shadow-sm hover:shadow-md transition`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-semibold text-gray-500 mb-1">{label}</p>
                    <p className={`text-4xl font-black ${color}`}>{value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color} opacity-80`}>{icon}</div>
            </div>
        </div>
    )

    const riskLevelColor = {
        critical: "text-red-600", high: "text-orange-500", medium: "text-yellow-600", low: "text-green-600",
    }

    const quickLinks = [
        { to: `/projects/${projectId}/tasks`, label: "📋 Tasks Board", color: "hover:bg-indigo-50 hover:border-indigo-200" },
        { to: `/projects/${projectId}/timeline`, label: "📅 Timeline", color: "hover:bg-green-50 hover:border-green-200" },
        { to: `/projects/${projectId}/risks`, label: "⚠️ Risk Analysis", color: "hover:bg-red-50 hover:border-red-200" },
        { to: `/projects/${projectId}/insights`, label: "💡 AI Insights", color: "hover:bg-purple-50 hover:border-purple-200" },
        { to: `/projects/${projectId}/dependencies`, label: "🔗 Dependencies", color: "hover:bg-cyan-50 hover:border-cyan-200" },
        { to: `/projects/${projectId}/members`, label: "👥 Team", color: "hover:bg-blue-50 hover:border-blue-200" },
    ]

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
                    <button onClick={() => navigate("/projects")} className="hover:text-indigo-600 font-semibold transition flex items-center gap-1">
                        <FiArrowLeft size={14} /> Projects
                    </button>
                    <span>/</span>
                    <span className="text-gray-700 font-semibold truncate max-w-xs">{project.name}</span>
                </div>

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 mb-2 leading-tight">{project.name}</h1>
                        <p className="text-gray-500 max-w-2xl leading-relaxed">{project.description}</p>
                        <div className="flex flex-wrap gap-2 mt-3">
                            <span className="px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-bold capitalize">
                                {project.status?.replace("-", " ")}
                            </span>
                            <span className="px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg text-sm font-bold capitalize">
                                {project.complexity} complexity
                            </span>
                            {project.estimatedTeamSize && (
                                <span className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-sm font-bold">
                                    👥 {project.estimatedTeamSize} members
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <StatCard icon="📋" label="Total Tasks" value={summary?.totalTasks || 0} color="text-indigo-600" border="border-indigo-500" />
                    <StatCard icon="✅" label="Completed" value={summary?.completedTasks || 0} color="text-green-600" border="border-green-500" />
                    <StatCard icon="⏳" label="In Progress" value={summary?.inProgressTasks || 0} color="text-yellow-600" border="border-yellow-500" />
                    <StatCard icon="⛔" label="Blocked" value={summary?.blockedTasks || 0} color="text-red-600" border="border-red-500" />
                </div>

                {/* 2-Column Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* LEFT COLUMN */}
                    <div className="space-y-6">
                        {/* Progress Bar */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-bold text-gray-900">Overall Progress</h3>
                                <span className="text-2xl font-black text-indigo-600">{Math.round(project.progress || 0)}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-700"
                                    style={{ width: `${project.progress || 0}%` }}
                                />
                            </div>
                            <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                                <span>{summary?.completedTasks || 0} of {summary?.totalTasks || 0} tasks completed</span>
                                {project.deadline && (
                                    <span className="flex items-center gap-1">
                                        <FiCalendar size={11} />
                                        Due {new Date(project.deadline).toLocaleDateString()}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Health Score */}
                        {healthScore && <HealthScoreBadge healthScore={healthScore} />}

                        {/* Task Status Distribution Pie */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-lg font-black text-gray-900 mb-4">Task Status Distribution</h2>
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        dataKey="value"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={80}
                                        paddingAngle={3}
                                    >
                                        {pieData.map((_, index) => (
                                            <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(v) => [`${v} tasks`]} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Risk Breakdown by Category */}
                        {riskCategoryData.length > 0 && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h2 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                                    <FiAlertCircle className="text-red-500" /> Risk by Category
                                </h2>
                                <ResponsiveContainer width="100%" height={200}>
                                    <BarChart data={riskCategoryData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                                        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                                        <Tooltip />
                                        <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        )}

                        {/* Risk Overview card */}
                        {risks && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 border-l-4 border-l-red-400">
                                <h2 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                                    <FiAlertCircle className="text-red-500" /> Risk Assessment
                                </h2>
                                <div className="grid grid-cols-3 gap-4">
                                    {[
                                        { label: "Risk Level", value: risks.overallRiskLevel?.toUpperCase(), colorClass: riskLevelColor[risks.overallRiskLevel] || "text-gray-900" },
                                        { label: "Avg Score", value: `${Math.round((risks.riskMetrics?.averageRiskScore || 0) * 100)}%`, colorClass: "text-gray-900" },
                                        { label: "Total Risks", value: risks.riskMetrics?.identifiedRisks ?? risks.risks?.length ?? 0, colorClass: "text-gray-900" },
                                    ].map((item, i) => (
                                        <div key={i} className="text-center p-3 bg-red-50 rounded-xl">
                                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">{item.label}</p>
                                            <p className={`font-black text-lg ${item.colorClass}`}>{item.value}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="space-y-6">
                        {/* Task Priority Distribution */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                                <FiActivity className="text-indigo-500" /> Priority Distribution
                            </h2>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={priorityData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                                    <Tooltip />
                                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                        {priorityData.map((entry, index) => (
                                            <Cell key={index} fill={priorityColors[entry.name] || "#4f46e5"} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Quick Navigation */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="font-black text-gray-900 mb-4">Quick Navigation</h3>
                            <div className="space-y-2">
                                {quickLinks.map(({ to, label, color }) => (
                                    <Link
                                        key={to}
                                        to={to}
                                        className={`flex items-center justify-between p-3.5 border border-gray-100 rounded-xl transition font-semibold text-gray-700 text-sm ${color}`}
                                    >
                                        {label}
                                        <FiArrowRight size={16} className="text-gray-400" />
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Timeline Overview */}
                        {timeline && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h2 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                                    <FiTrendingUp className="text-indigo-500" /> Timeline Overview
                                </h2>
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { label: "Start", value: new Date(timeline.projectStartDate).toLocaleDateString() },
                                        { label: "End", value: new Date(timeline.projectEndDate).toLocaleDateString() },
                                        { label: "Duration", value: `${timeline.totalDurationDays} days` },
                                        { label: "Phases", value: timeline.phases?.length || 0 },
                                    ].map((item, i) => (
                                        <div key={i} className="text-center p-3 bg-gray-50 rounded-xl">
                                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">{item.label}</p>
                                            <p className="font-black text-gray-900 text-sm">{item.value}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* AI Insights Summary */}
                        {insights && (
                            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
                                <h3 className="font-black text-gray-900 mb-4 flex items-center gap-2">
                                    <FiZap className="text-indigo-500" /> AI Insights
                                </h3>
                                <div className="space-y-3">
                                    {[
                                        { label: "Best Practices", value: insights.bestPractices?.length ?? 0, icon: "📌" },
                                        { label: "Recommendations", value: insights.recommendations?.length ?? 0, icon: "💡" },
                                        { label: "Team Roles", value: insights.teamComposition?.length ?? 0, icon: "👥" },
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center justify-between">
                                            <span className="text-gray-600 text-sm flex items-center gap-2">{item.icon} {item.label}</span>
                                            <span className="font-black text-indigo-700 text-lg">{item.value}</span>
                                        </div>
                                    ))}
                                </div>
                                <Link
                                    to={`/projects/${projectId}/insights`}
                                    className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm transition"
                                >
                                    View All Insights <FiArrowRight size={14} />
                                </Link>
                            </div>
                        )}

                        {/* AI Metadata */}
                        {project.aiMetadata && (
                            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                                <h3 className="font-bold text-gray-700 text-sm mb-3 uppercase tracking-wide">AI Generation Details</h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Generated in</span>
                                        <span className="font-bold text-gray-800">
                                            {((project.aiMetadata.planningTimeMs || 0) / 1000).toFixed(1)}s
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Agents used</span>
                                        <span className="font-bold text-gray-800">{project.aiMetadata.agentsUsed?.length || 0}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProjectDashboardPage
