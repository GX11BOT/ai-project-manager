import React, { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { riskAPI } from "../../services/apiService.js"
import { regenerateRisks } from "../../store/projectSlice.js"
import Navbar from "../layout/Navbar.jsx"
import { FiArrowLeft, FiAlertTriangle, FiShield, FiChevronDown, FiZap } from "react-icons/fi"
import toast from "react-hot-toast"

const severityConfig = {
    critical: { bg: "bg-red-50", border: "border-red-400", badge: "bg-red-100 text-red-700", dot: "bg-red-500", label: "CRITICAL", headerBg: "bg-red-100" },
    high:     { bg: "bg-orange-50", border: "border-orange-400", badge: "bg-orange-100 text-orange-700", dot: "bg-orange-500", label: "HIGH", headerBg: "bg-orange-100" },
    medium:   { bg: "bg-yellow-50", border: "border-yellow-400", badge: "bg-yellow-100 text-yellow-700", dot: "bg-yellow-400", label: "MEDIUM", headerBg: "bg-yellow-100" },
    low:      { bg: "bg-green-50", border: "border-green-400", badge: "bg-green-100 text-green-700", dot: "bg-green-500", label: "LOW", headerBg: "bg-green-100" },
}

// Safely convert any value to a renderable string
const toStr = (val) => {
    if (val == null) return ""
    if (typeof val === "string") return val
    if (typeof val === "number" || typeof val === "boolean") return String(val)
    // object/array – try common text keys before falling back to JSON
    if (typeof val === "object") {
        return val.title || val.measure || val.text || val.description || val.action || JSON.stringify(val)
    }
    return String(val)
}

class RiskCardErrorBoundary extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false }
    }
    static getDerivedStateFromError() { return { hasError: true } }
    render() {
        if (this.state.hasError) {
            return (
                <div className="rounded-2xl border-2 border-gray-200 bg-gray-50 p-4 text-sm text-gray-500">
                    Could not display this risk. The data may be malformed.
                </div>
            )
        }
        return this.props.children
    }
}

const RiskCard = ({ risk }) => {
    const [open, setOpen] = useState(false)
    const s = (risk.severity || "medium").toLowerCase()
    const cfg = severityConfig[s] || severityConfig.medium
    const score = Math.round((risk.probability ?? 0) * (risk.impact ?? 0) * 100)

    return (
        <div className={`rounded-2xl border-2 ${cfg.border} ${cfg.bg} overflow-hidden`}>
            <button className="w-full text-left px-5 py-4 flex items-start gap-4" onClick={() => setOpen(!open)}>
                <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${cfg.dot}`} />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-black text-gray-900 text-sm">{risk.name || risk.riskName || risk.risk || 'Unknown Risk'}</h3>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>{cfg.label}</span>
                        {score > 0 && (
                            <span className="text-xs font-bold text-gray-500">Score: {score}%</span>
                        )}
                    </div>
                    {risk.description && (
                        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{risk.description}</p>
                    )}
                </div>
                <span className={`text-gray-400 transition shrink-0 ${open ? "rotate-180" : ""}`}><FiChevronDown /></span>
            </button>

            {open && (
                <div className="px-5 pb-5 border-t border-white/60 space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-sm pt-3">
                        {risk.probability != null && (
                            <div>
                                <p className="text-gray-400 font-semibold text-xs uppercase mb-1">Probability</p>
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                                        <div className={`${cfg.dot} h-2 rounded-full`} style={{ width: `${(risk.probability * 100).toFixed(0)}%` }} />
                                    </div>
                                    <span className="font-black text-gray-700 text-xs">{(risk.probability * 100).toFixed(0)}%</span>
                                </div>
                            </div>
                        )}
                        {risk.impact != null && (
                            <div>
                                <p className="text-gray-400 font-semibold text-xs uppercase mb-1">Impact</p>
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                                        <div className={`${cfg.dot} h-2 rounded-full`} style={{ width: `${(risk.impact * 100).toFixed(0)}%` }} />
                                    </div>
                                    <span className="font-black text-gray-700 text-xs">{(risk.impact * 100).toFixed(0)}%</span>
                                </div>
                            </div>
                        )}
                    </div>
                    {/* mitigation is stored as { strategy, preventiveMeasures } — never render the object directly */}
                    {(risk.mitigation?.strategy || (typeof risk.mitigation === 'string' && risk.mitigation)) && (
                        <div>
                            <p className="text-xs font-black text-gray-700 mb-1.5">🛡️ Mitigation Strategy</p>
                            <p className="text-sm text-gray-600 leading-relaxed bg-white rounded-xl p-3 border border-gray-100">
                                {toStr(risk.mitigation?.strategy ?? risk.mitigation)}
                            </p>
                        </div>
                    )}
                    {risk.mitigation?.preventiveMeasures?.length > 0 && (
                        <div>
                            <p className="text-xs font-black text-gray-700 mb-1.5">Preventive Measures</p>
                            <ul className="space-y-1">
                                {risk.mitigation.preventiveMeasures.map((m, i) => (
                                    <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                                        <span className={`mt-0.5 w-2 h-2 rounded-full ${cfg.dot} shrink-0`} />
                                        {toStr(m)}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {risk.category && (
                        <span className="inline-block bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs font-bold text-gray-600">{risk.category}</span>
                    )}
                </div>
            )}
        </div>
    )
}

const RisksPage = () => {
    const { projectId } = useParams()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { regenerating } = useSelector((state) => state.projects)
    const [riskData, setRiskData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [filter, setFilter] = useState("all")

    const load = () => {
        setLoading(true)
        riskAPI.getRisks(projectId)
            .then(setRiskData)
            .catch((err) => setError(err?.error || "Failed to load risks"))
            .finally(() => setLoading(false))
    }

    useEffect(() => { load() }, [projectId])

    const handleRegenerate = async () => {
        const result = await dispatch(regenerateRisks(projectId))
        if (regenerateRisks.fulfilled.match(result)) {
            toast.success("Risks regenerated by AI!")
            load()
        } else {
            toast.error(result.payload || "Regeneration failed")
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50"><Navbar />
                <div className="flex items-center justify-center h-[calc(100vh-64px)]">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-gray-500 font-medium">Loading risk analysis...</p>
                    </div>
                </div>
            </div>
        )
    }

    const risks = riskData?.risks ?? []
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
    const sorted = [...risks].sort((a, b) =>
        (severityOrder[a.severity?.toLowerCase()] ?? 4) - (severityOrder[b.severity?.toLowerCase()] ?? 4)
    )
    const filtered = filter === "all" ? sorted : sorted.filter((r) => r.severity?.toLowerCase() === filter)
    const counts = risks.reduce((acc, r) => {
        const s = r.severity?.toLowerCase() || "medium"
        acc[s] = (acc[s] || 0) + 1
        return acc
    }, {})

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => navigate(`/projects/${projectId}/dashboard`)}
                    className="flex items-center gap-1.5 text-gray-400 hover:text-indigo-600 text-sm font-semibold mb-6 transition"
                >
                    <FiArrowLeft size={14} /> Back to Dashboard
                </button>

                <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 mb-2 flex items-center gap-3">
                            <FiAlertTriangle className="text-red-500" /> Risk Analysis
                        </h1>
                        {riskData && (
                            <div className="flex items-center gap-3 mt-2">
                                <span className={`px-3 py-1.5 rounded-lg text-sm font-black capitalize ${
                                    riskData.overallRiskLevel === "critical" ? "bg-red-100 text-red-700" :
                                    riskData.overallRiskLevel === "high" ? "bg-orange-100 text-orange-700" :
                                    riskData.overallRiskLevel === "medium" ? "bg-yellow-100 text-yellow-700" :
                                    "bg-green-100 text-green-700"
                                }`}>
                                    Overall Risk: {riskData.overallRiskLevel || "medium"}
                                </span>
                                <span className="text-gray-500 text-sm font-semibold">{risks.length} risks identified</span>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={handleRegenerate}
                        disabled={regenerating}
                        className="flex items-center gap-2 px-4 py-2.5 border border-indigo-200 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 font-semibold text-sm transition shadow-sm disabled:opacity-50"
                    >
                        {regenerating ? <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" /> : <FiZap size={14} />}
                        Regenerate
                    </button>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-4 gap-3 mb-8">
                    {[
                        { key: "critical", label: "Critical", icon: "🔴" },
                        { key: "high",     label: "High",     icon: "🟠" },
                        { key: "medium",   label: "Medium",   icon: "🟡" },
                        { key: "low",      label: "Low",      icon: "🟢" },
                    ].map(({ key, label, icon }) => (
                        <button
                            key={key}
                            onClick={() => setFilter(filter === key ? "all" : key)}
                            className={`rounded-xl p-3 text-center border-2 transition font-bold ${
                                filter === key
                                    ? `${severityConfig[key].border} ${severityConfig[key].bg}`
                                    : "border-gray-100 bg-white hover:border-gray-200"
                            }`}
                        >
                            <p className="text-xl mb-0.5">{icon}</p>
                            <p className="text-2xl font-black text-gray-900">{counts[key] || 0}</p>
                            <p className="text-xs text-gray-500">{label}</p>
                        </button>
                    ))}
                </div>

                {/* Risk cards */}
                {error ? (
                    <p className="text-red-600 font-semibold">{error}</p>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-16 text-gray-400">
                        <FiShield size={48} className="mx-auto mb-4 opacity-30" />
                        <p className="text-lg font-bold">No risks in this category</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filtered.map((risk, i) => (
                            <RiskCardErrorBoundary key={i}>
                                <RiskCard risk={risk} />
                            </RiskCardErrorBoundary>
                        ))}
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default RisksPage
