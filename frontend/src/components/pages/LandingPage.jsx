import React from "react"
import { useNavigate } from "react-router-dom"
import { useSelector } from "react-redux"
import Navbar from "../layout/Navbar.jsx"
import {
    FiZap,
    FiCalendar,
    FiShield,
    FiUsers,
    FiArrowRight,
    FiCheckCircle,
    FiTrendingUp,
    FiBriefcase,
} from "react-icons/fi"

const LandingPage = () => {
    const navigate = useNavigate()
    const { user } = useSelector((state) => state.auth)

    const features = [
        {
            icon: <FiZap />,
            color: "bg-yellow-100 text-yellow-600",
            title: "AI Task Planner",
            description:
                "Breaks your project into precise, actionable tasks with effort estimates and skill requirements.",
        },
        {
            icon: <FiCalendar />,
            color: "bg-blue-100 text-blue-600",
            title: "Smart Timeline",
            description:
                "Generates phased schedules with milestones, critical paths, and buffer time automatically.",
        },
        {
            icon: <FiShield />,
            color: "bg-red-100 text-red-600",
            title: "Risk Analyzer",
            description:
                "Identifies potential blockers and provides prioritized mitigation strategies before you start.",
        },
        {
            icon: <FiUsers />,
            color: "bg-green-100 text-green-600",
            title: "Resource Planner",
            description:
                "Recommends the ideal team composition, roles, and skills needed for your project.",
        },
        {
            icon: <FiTrendingUp />,
            color: "bg-purple-100 text-purple-600",
            title: "AI Insights",
            description:
                "Provides best practices, KPIs, and recommendations tailored to your project type.",
        },
        {
            icon: <FiBriefcase />,
            color: "bg-indigo-100 text-indigo-600",
            title: "Kanban Board",
            description:
                "Manage all generated tasks with drag-and-drop status updates in real time.",
        },
    ]

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <Navbar />

            {/* Hero */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-48 -right-48 w-96 h-96 bg-indigo-600 rounded-full opacity-20 blur-3xl" />
                    <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-purple-600 rounded-full opacity-20 blur-3xl" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-900 rounded-full opacity-10 blur-3xl" />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32 text-center relative">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-900/60 border border-indigo-700/60 rounded-full text-indigo-300 text-sm font-semibold mb-10 backdrop-blur-sm">
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
                        Powered by Groq AI • 5 Specialized Agents Working in
                        Parallel
                    </div>

                    <h1 className="text-6xl md:text-8xl font-black mb-6 leading-none tracking-tight">
                        Plan Projects
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                            with AI
                        </span>
                    </h1>

                    <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                        Describe your idea. Get a complete project plan with
                        tasks, timeline, risk analysis, and team recommendations
                        — all in under 60 seconds.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button
                            onClick={() =>
                                navigate(user ? "/create" : "/register")
                            }
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg rounded-2xl transition shadow-2xl shadow-indigo-900"
                        >
                            {user ? "Create New Project" : "Start for Free"}{" "}
                            <FiArrowRight />
                        </button>
                        {!user && (
                            <button
                                onClick={() => navigate("/login")}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-bold text-lg rounded-2xl border border-white/20 backdrop-blur transition"
                            >
                                Sign In
                            </button>
                        )}
                    </div>

                    {/* Stats bar */}
                    <div className="mt-16 grid grid-cols-3 gap-4 max-w-lg mx-auto">
                        {[
                            { stat: "5 Agents", label: "Work in parallel" },
                            { stat: "< 60s", label: "Full plan generated" },
                            { stat: "100%", label: "AI-powered analysis" },
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center"
                            >
                                <p className="text-xl font-black text-indigo-300">
                                    {item.stat}
                                </p>
                                <p className="text-gray-500 text-xs mt-1">
                                    {item.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="bg-white py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <p className="text-indigo-600 font-bold text-sm tracking-widest uppercase mb-3">
                            Everything Included
                        </p>
                        <h2 className="text-4xl md:text-5xl font-black text-gray-900">
                            6 AI agents. One comprehensive plan.
                        </h2>
                        <p className="text-gray-500 text-lg mt-4 max-w-xl mx-auto">
                            Each agent is specialized for a different aspect of
                            project planning, working together seamlessly.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, idx) => (
                            <div
                                key={idx}
                                className="p-6 bg-white border border-gray-200 rounded-2xl hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-50 transition-all duration-300 group"
                            >
                                <div
                                    className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform`}
                                >
                                    {feature.icon}
                                </div>
                                <h3 className="font-black text-gray-900 text-lg mb-2">
                                    {feature.title}
                                </h3>
                                <p className="text-gray-500 leading-relaxed">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="bg-gray-50 py-24">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <p className="text-indigo-600 font-bold text-sm tracking-widest uppercase mb-3">
                            Simple Process
                        </p>
                        <h2 className="text-4xl md:text-5xl font-black text-gray-900">
                            From idea to plan in 3 steps
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                step: "01",
                                icon: "✍️",
                                title: "Describe your project",
                                desc: "Enter your project name, description, budget, team size, and deadline. The more detail, the better the plan.",
                            },
                            {
                                step: "02",
                                icon: "🤖",
                                title: "AI agents analyze it",
                                desc: "5 specialized AI agents simultaneously plan tasks, create a timeline, identify risks, and suggest resources.",
                            },
                            {
                                step: "03",
                                icon: "🚀",
                                title: "Get your complete plan",
                                desc: "Receive a full project plan with a Kanban board, Gantt-style timeline, risk matrix, and actionable insights.",
                            },
                        ].map((item, i) => (
                            <div key={i} className="relative">
                                {i < 2 && (
                                    <div className="hidden md:block absolute top-10 left-[calc(100%+1px)] w-8 text-gray-300 text-2xl z-10">
                                        →
                                    </div>
                                )}
                                <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm text-center">
                                    <div className="text-5xl mb-4">
                                        {item.icon}
                                    </div>
                                    <div className="text-xs font-black text-indigo-400 tracking-widest uppercase mb-2">
                                        {item.step}
                                    </div>
                                    <h3 className="font-black text-gray-900 text-lg mb-3">
                                        {item.title}
                                    </h3>
                                    <p className="text-gray-500 text-sm leading-relaxed">
                                        {item.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* What you get */}
            <section className="bg-white py-24">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="text-4xl font-black text-gray-900 mb-4">
                        What's in your project plan?
                    </h2>
                    <p className="text-gray-500 text-lg mb-12">
                        A complete, production-ready project plan — not just a
                        task list.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                        {[
                            "📋 Structured task breakdown with descriptions & effort",
                            "📅 Phased timeline with milestones and critical path",
                            "⚠️ Risk matrix with probability, impact & mitigation",
                            "👥 Team composition with roles and required skills",
                            "💡 Best practices and implementation recommendations",
                            "📊 KPIs and success criteria for your project type",
                            "🔄 Kanban board for tracking task status",
                            "📈 Progress tracking dashboard",
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100"
                            >
                                <FiCheckCircle
                                    className="text-indigo-500 mt-0.5 flex-shrink-0"
                                    size={18}
                                />
                                <span className="text-gray-700 font-medium">
                                    {item}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-900 py-28 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500 rounded-full opacity-20 blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500 rounded-full opacity-20 blur-3xl" />
                <div className="max-w-2xl mx-auto px-4 text-center relative">
                    <h2 className="text-4xl md:text-5xl font-black text-white mb-5">
                        Ready to plan your next project?
                    </h2>
                    <p className="text-gray-400 text-lg mb-10">
                        Get started for free. No credit card required. Your
                        first plan in under 60 seconds.
                    </p>
                    <button
                        onClick={() => navigate(user ? "/create" : "/register")}
                        className="inline-flex items-center gap-2 px-10 py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xl rounded-2xl transition shadow-2xl shadow-indigo-900"
                    >
                        {user ? "Create New Project" : "Get Started Free"}{" "}
                        <FiArrowRight />
                    </button>
                </div>
            </section>

            <footer className="bg-gray-950 border-t border-white/10 py-8">
                <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
                    <p>© 2026 PlanAI — AI-Powered Project Management</p>
                </div>
            </footer>
        </div>
    )
}

export default LandingPage
