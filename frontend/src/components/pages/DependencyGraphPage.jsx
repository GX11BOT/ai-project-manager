import React, { useEffect, useState, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { taskAPI } from "../../services/apiService.js"
import Navbar from "../layout/Navbar.jsx"
import { FiArrowLeft, FiRefreshCw } from "react-icons/fi"

const STATUS_COLORS = {
    completed: { fill: "#d1fae5", stroke: "#10b981", text: "#065f46" },
    "in-progress": { fill: "#fef3c7", stroke: "#f59e0b", text: "#92400e" },
    blocked: { fill: "#fee2e2", stroke: "#ef4444", text: "#991b1b" },
    todo: { fill: "#e0e7ff", stroke: "#6366f1", text: "#312e81" },
}

const NODE_W = 160
const NODE_H = 54
const H_GAP = 60
const V_GAP = 30

/** Assign each node to a layer based on its longest dependency chain */
const computeLayers = (nodes, edges) => {
    const inDegree = new Map(nodes.map((n) => [n.id, 0]))
    const dependents = new Map(nodes.map((n) => [n.id, []]))

    edges.forEach(({ from, to }) => {
        inDegree.set(to, (inDegree.get(to) || 0) + 1)
        dependents.get(from)?.push(to)
    })

    // Topological level assignment (BFS)
    const level = new Map()
    const queue = []
    nodes.forEach((n) => {
        if (!inDegree.get(n.id)) {
            level.set(n.id, 0)
            queue.push(n.id)
        }
    })

    while (queue.length) {
        const cur = queue.shift()
        const curLevel = level.get(cur) || 0
        ;(dependents.get(cur) || []).forEach((next) => {
            const nl = Math.max(level.get(next) || 0, curLevel + 1)
            level.set(next, nl)
            inDegree.set(next, (inDegree.get(next) || 1) - 1)
            if (inDegree.get(next) === 0) queue.push(next)
        })
    }

    // Nodes with no level assigned get level 0
    nodes.forEach((n) => { if (!level.has(n.id)) level.set(n.id, 0) })

    return level
}

/** Compute x,y position for every node */
const layoutNodes = (nodes, edges) => {
    const layerMap = computeLayers(nodes, edges)
    const byLayer = new Map()

    nodes.forEach((n) => {
        const l = layerMap.get(n.id) || 0
        if (!byLayer.has(l)) byLayer.set(l, [])
        byLayer.get(l).push(n.id)
    })

    const positions = new Map()
    byLayer.forEach((ids, layer) => {
        ids.forEach((id, idx) => {
            positions.set(id, {
                x: layer * (NODE_W + H_GAP) + 20,
                y: idx * (NODE_H + V_GAP) + 20,
            })
        })
    })
    return positions
}

const DependencyGraphPage = () => {
    const { projectId } = useParams()
    const navigate = useNavigate()
    const [graphData, setGraphData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const svgRef = useRef(null)

    const load = () => {
        setLoading(true)
        taskAPI
            .getDependencyGraph(projectId)
            .then(setGraphData)
            .catch((e) => setError(e?.error || "Failed to load dependency graph"))
            .finally(() => setLoading(false))
    }

    useEffect(() => { load() }, [projectId])

    if (loading) return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="flex items-center justify-center h-[calc(100vh-64px)]">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">Building dependency graph…</p>
                </div>
            </div>
        </div>
    )

    if (error || !graphData) return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="flex items-center justify-center h-[calc(100vh-64px)]">
                <div className="text-center">
                    <p className="text-xl font-bold text-gray-900 mb-4">{error || "No data"}</p>
                    <button onClick={() => navigate(-1)} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold">Go Back</button>
                </div>
            </div>
        </div>
    )

    const { nodes, edges, criticalPath = [], blockedByDependency = [] } = graphData

    if (!nodes.length) return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 py-8">
                <button onClick={() => navigate(`/projects/${projectId}/dashboard`)} className="flex items-center gap-1.5 text-gray-400 hover:text-indigo-600 text-sm font-semibold mb-6 transition">
                    <FiArrowLeft size={14} /> Back to Dashboard
                </button>
                <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                    <p className="text-2xl mb-2">🔗</p>
                    <p className="font-bold text-gray-700">No tasks with dependencies found.</p>
                </div>
            </div>
        </div>
    )

    const criticalSet = new Set(criticalPath)
    const blockedSet = new Set(blockedByDependency)
    const positions = layoutNodes(nodes, edges)

    const allX = [...positions.values()].map((p) => p.x + NODE_W)
    const allY = [...positions.values()].map((p) => p.y + NODE_H)
    const svgW = Math.max(...allX) + 40
    const svgH = Math.max(...allY) + 40

    const getBorderColor = (node) => {
        if (node.status === "blocked" || blockedSet.has(node.id)) return "#ef4444"
        if (criticalSet.has(node.id)) return "#f59e0b"
        if (node.status === "completed") return "#10b981"
        return "#6366f1"
    }

    const getBorderWidth = (node) => {
        if (criticalSet.has(node.id) || blockedSet.has(node.id)) return 3
        return 2
    }

    const getFill = (node) => {
        const cfg = STATUS_COLORS[node.status] || STATUS_COLORS.todo
        return cfg.fill
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-full px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                    <div>
                        <button onClick={() => navigate(`/projects/${projectId}/dashboard`)} className="flex items-center gap-1.5 text-gray-400 hover:text-indigo-600 text-sm font-semibold mb-2 transition">
                            <FiArrowLeft size={14} /> Back to Dashboard
                        </button>
                        <h1 className="text-3xl font-black text-gray-900">Dependency Graph</h1>
                        <p className="text-gray-500 text-sm mt-1">{nodes.length} tasks · {edges.length} dependencies</p>
                    </div>
                    <button onClick={load} className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 bg-white rounded-xl text-gray-600 hover:bg-gray-50 font-semibold text-sm transition shadow-sm">
                        <FiRefreshCw size={14} /> Refresh
                    </button>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 mb-4 text-xs font-semibold">
                    {[
                        { color: "#ef4444", label: "Blocked / Blocked by dependency" },
                        { color: "#f59e0b", label: "Critical path" },
                        { color: "#10b981", label: "Completed" },
                        { color: "#6366f1", label: "In progress / Todo" },
                    ].map(({ color, label }) => (
                        <div key={label} className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded border-2" style={{ borderColor: color, background: color + "33" }} />
                            <span className="text-gray-600">{label}</span>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-auto">
                    <svg
                        ref={svgRef}
                        width={svgW}
                        height={svgH}
                        style={{ minWidth: "100%", display: "block" }}
                    >
                        <defs>
                            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                                <path d="M0,0 L0,6 L8,3 z" fill="#94a3b8" />
                            </marker>
                        </defs>

                        {/* Edges */}
                        {edges.map((edge, i) => {
                            const from = positions.get(edge.from)
                            const to = positions.get(edge.to)
                            if (!from || !to) return null
                            const x1 = from.x + NODE_W
                            const y1 = from.y + NODE_H / 2
                            const x2 = to.x
                            const y2 = to.y + NODE_H / 2
                            const mx = (x1 + x2) / 2
                            const isCritical = criticalSet.has(edge.from) && criticalSet.has(edge.to)
                            return (
                                <path
                                    key={i}
                                    d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`}
                                    fill="none"
                                    stroke={isCritical ? "#f59e0b" : "#94a3b8"}
                                    strokeWidth={isCritical ? 2.5 : 1.5}
                                    strokeDasharray={isCritical ? "none" : "4 2"}
                                    markerEnd="url(#arrow)"
                                />
                            )
                        })}

                        {/* Nodes */}
                        {nodes.map((node) => {
                            const pos = positions.get(node.id)
                            if (!pos) return null
                            const borderColor = getBorderColor(node)
                            const borderWidth = getBorderWidth(node)
                            const fill = getFill(node)
                            const cfg = STATUS_COLORS[node.status] || STATUS_COLORS.todo
                            const label = node.name.length > 18 ? node.name.slice(0, 17) + "…" : node.name
                            return (
                                <g key={node.id}>
                                    <rect
                                        x={pos.x}
                                        y={pos.y}
                                        width={NODE_W}
                                        height={NODE_H}
                                        rx={8}
                                        fill={fill}
                                        stroke={borderColor}
                                        strokeWidth={borderWidth}
                                    />
                                    <text
                                        x={pos.x + NODE_W / 2}
                                        y={pos.y + 20}
                                        textAnchor="middle"
                                        fontSize={11}
                                        fontWeight="700"
                                        fill={cfg.text}
                                    >
                                        {label}
                                    </text>
                                    <text
                                        x={pos.x + NODE_W / 2}
                                        y={pos.y + 36}
                                        textAnchor="middle"
                                        fontSize={9}
                                        fill={cfg.text}
                                        opacity={0.8}
                                    >
                                        {node.status} · P{node.priority}
                                        {criticalSet.has(node.id) ? " ⭐" : ""}
                                    </text>
                                </g>
                            )
                        })}
                    </svg>
                </div>
            </div>
        </div>
    )
}

export default DependencyGraphPage
