import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { fetchProjects } from "../../store/projectSlice.js"
import Navbar from "../layout/Navbar.jsx"
import {
    FiPlus,
    FiSearch,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiAlertTriangle,
    FiChevronRight,
    FiGrid,
    FiList,
    FiRefreshCw,
} from "react-icons/fi"

const statusColors = {
    "in-progress": "bg-blue-100 text-blue-700 border-blue-200",
    planning: "bg-yellow-100 text-yellow-700 border-yellow-200",
    completed: "bg-green-100 text-green-700 border-green-200",
    "on-hold": "bg-gray-100 text-gray-600 border-gray-200",
    cancelled: "bg-red-100 text-red-700 border-red-200",
    failed: "bg-red-100 text-red-600 border-red-200",
}

const complexityColors = {
    low: "bg-green-50 text-green-700",
    medium: "bg-yellow-50 text-yellow-700",
    high: "bg-orange-50 text-orange-700",
    critical: "bg-red-50 text-red-700",
}

const ProjectsListPage = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { projects, loading, error } = useSelector((state) => state.projects)
    const [search, setSearch] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [viewMode, setViewMode] = useState("grid") // grid | list

    useEffect(() => {
        dispatch(fetchProjects())
    }, [dispatch])

    const filtered = projects.filter((p) => {
        const matchesSearch =
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.description?.toLowerCase().includes(search.toLowerCase())
        const matchesStatus =
            statusFilter === "all" || p.status === statusFilter
        return matchesSearch && matchesStatus
    })

    const statusCounts = {
        all: projects.length,
        "in-progress": projects.filter((p) => p.status === "in-progress")
            .length,
        planning: projects.filter((p) => p.status === "planning").length,
        completed: projects.filter((p) => p.status === "completed").length,
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900">
                            My Projects
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {projects.length} project
                            {projects.length !== 1 ? "s" : ""} total
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => dispatch(fetchProjects())}
                            className="p-2.5 border border-gray-200 rounded-xl hover:bg-white transition"
                            title="Refresh"
                        >
                            <FiRefreshCw size={16} className="text-gray-500" />
                        </button>
                        <button
                            onClick={() => navigate("/create")}
                            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition shadow-md shadow-indigo-200"
                        >
                            <FiPlus size={16} /> New Project
                        </button>
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <div className="relative flex-1">
                        <FiSearch
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            size={16}
                        />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                        />
                    </div>

                    {/* Status filter tabs */}
                    <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 gap-1">
                        {Object.entries(statusCounts).map(([status, count]) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition capitalize ${
                                    statusFilter === status
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "text-gray-600 hover:text-gray-900"
                                }`}
                            >
                                {status} ({count})
                            </button>
                        ))}
                    </div>

                    {/* View toggle */}
                    <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 gap-1">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`p-2 rounded-lg transition ${viewMode === "grid" ? "bg-indigo-100 text-indigo-600" : "text-gray-400 hover:text-gray-600"}`}
                        >
                            <FiGrid size={16} />
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`p-2 rounded-lg transition ${viewMode === "list" ? "bg-indigo-100 text-indigo-600" : "text-gray-400 hover:text-gray-600"}`}
                        >
                            <FiList size={16} />
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 font-medium">
                        ⚠️{" "}
                        {typeof error === "string"
                            ? error
                            : "Failed to load projects"}
                    </div>
                )}

                {loading ? (
                    <div
                        className={`grid gap-4 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}
                    >
                        {[1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse"
                            >
                                <div className="h-6 bg-gray-200 rounded-lg mb-3 w-3/4" />
                                <div className="h-4 bg-gray-100 rounded-lg mb-2" />
                                <div className="h-4 bg-gray-100 rounded-lg w-2/3" />
                                <div className="mt-6 h-2 bg-gray-200 rounded-full" />
                            </div>
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-2xl border border-gray-200">
                        <div className="text-6xl mb-4">📋</div>
                        <h3 className="text-xl font-black text-gray-900 mb-2">
                            {projects.length === 0
                                ? "No projects yet"
                                : "No results found"}
                        </h3>
                        <p className="text-gray-500 mb-6">
                            {projects.length === 0
                                ? "Create your first AI-powered project plan."
                                : "Try adjusting your search or filter."}
                        </p>
                        {projects.length === 0 && (
                            <button
                                onClick={() => navigate("/create")}
                                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition shadow-md shadow-indigo-200"
                            >
                                Create First Project
                            </button>
                        )}
                    </div>
                ) : (
                    <div
                        className={`grid gap-4 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}
                    >
                        {filtered.map((project) => (
                            <div
                                key={project._id}
                                onClick={() =>
                                    navigate(
                                        `/projects/${project._id}/dashboard`
                                    )
                                }
                                className="bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-50 transition-all duration-200 cursor-pointer group p-6"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1 mr-3">
                                        <h2 className="font-black text-gray-900 text-lg leading-tight group-hover:text-indigo-600 transition-colors line-clamp-1">
                                            {project.name}
                                        </h2>
                                    </div>
                                    <FiChevronRight
                                        className="text-gray-300 group-hover:text-indigo-400 transition-colors flex-shrink-0 mt-0.5"
                                        size={20}
                                    />
                                </div>

                                <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">
                                    {project.description}
                                </p>

                                {/* Badges */}
                                <div className="flex flex-wrap gap-2 mb-5">
                                    <span
                                        className={`text-xs font-bold px-2.5 py-1 rounded-lg border capitalize ${statusColors[project.status] || "bg-gray-100 text-gray-600 border-gray-200"}`}
                                    >
                                        {project.status?.replace("-", " ")}
                                    </span>
                                    <span
                                        className={`text-xs font-bold px-2.5 py-1 rounded-lg capitalize ${complexityColors[project.complexity] || "bg-gray-50 text-gray-600"}`}
                                    >
                                        {project.complexity} complexity
                                    </span>
                                </div>

                                {/* Task stats */}
                                <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <FiCheckCircle
                                            size={13}
                                            className="text-green-500"
                                        />
                                        {project.stats?.completedTasks || 0}{" "}
                                        done
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <FiClock
                                            size={13}
                                            className="text-yellow-500"
                                        />
                                        {project.stats?.inProgressTasks || 0}{" "}
                                        active
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <FiAlertTriangle
                                            size={13}
                                            className="text-red-400"
                                        />
                                        {project.stats?.blockedTasks || 0}{" "}
                                        blocked
                                    </span>
                                </div>

                                {/* Progress bar */}
                                <div>
                                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                                        <span className="text-gray-400">
                                            Progress
                                        </span>
                                        <span className="text-indigo-600">
                                            {Math.round(project.progress || 0)}%
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500"
                                            style={{
                                                width: `${project.progress || 0}%`,
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Footer */}
                                {project.createdAt && (
                                    <div className="flex items-center gap-1 mt-4 text-xs text-gray-400">
                                        <FiCalendar size={11} />
                                        Created{" "}
                                        {new Date(
                                            project.createdAt
                                        ).toLocaleDateString()}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default ProjectsListPage
