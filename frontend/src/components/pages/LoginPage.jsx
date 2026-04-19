import React, { useState } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { loginUser, clearAuthError } from "../../store/authSlice.js"
import { FiMail, FiLock, FiLoader, FiEye, FiEyeOff } from "react-icons/fi"

const LoginPage = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const dispatch = useDispatch()
    const { loading, error } = useSelector((state) => state.auth)

    const [form, setForm] = useState({ email: "", password: "" })
    const [showPassword, setShowPassword] = useState(false)

    const from = location.state?.from?.pathname || "/projects"

    const handleChange = (e) => {
        dispatch(clearAuthError())
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const result = await dispatch(loginUser(form))
        if (!result.error) {
            navigate(from, { replace: true })
        }
    }

    return (
        <div className="min-h-screen flex">
            {/* Left Panel - Branding */}
            <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-900 text-white flex-col justify-between p-12 relative overflow-hidden">
                {/* Background orbs */}
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500 rounded-full opacity-20 blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500 rounded-full opacity-20 blur-3xl" />

                <div className="relative">
                    <div className="flex items-center gap-3 mb-12">
                        <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center font-black text-lg">
                            AI
                        </div>
                        <span className="text-2xl font-black tracking-tight">
                            Plan<span className="text-indigo-300">AI</span>
                        </span>
                    </div>

                    <h2 className="text-4xl font-black mb-5 leading-tight">
                        Welcome back to
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">
                            smarter planning
                        </span>
                    </h2>
                    <p className="text-gray-400 text-lg">
                        Pick up where you left off. Your AI-generated plans are
                        waiting.
                    </p>
                </div>

                <div className="relative space-y-4">
                    {[
                        {
                            icon: "🤖",
                            title: "5 AI Agents",
                            desc: "Working in parallel for you",
                        },
                        {
                            icon: "⚡",
                            title: "Under 60 seconds",
                            desc: "Full project plan generated",
                        },
                        {
                            icon: "📊",
                            title: "Complete analysis",
                            desc: "Tasks, risks, timeline & insights",
                        },
                    ].map((item, i) => (
                        <div
                            key={i}
                            className="flex items-center gap-4 p-3 bg-white/5 rounded-xl border border-white/10"
                        >
                            <span className="text-2xl">{item.icon}</span>
                            <div>
                                <p className="font-bold text-sm">
                                    {item.title}
                                </p>
                                <p className="text-gray-400 text-xs">
                                    {item.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-gray-50">
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-2 mb-8">
                        <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-black">
                            AI
                        </div>
                        <span className="text-xl font-black">
                            Plan<span className="text-indigo-600">AI</span>
                        </span>
                    </div>

                    <h1 className="text-3xl font-black text-gray-900 mb-2">
                        Sign in
                    </h1>
                    <p className="text-gray-500 mb-8">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="text-indigo-600 font-semibold hover:underline"
                        >
                            Create one free
                        </Link>
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">
                                Email address
                            </label>
                            <div className="relative">
                                <FiMail
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                    size={16}
                                />
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white transition"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <FiLock
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                    size={16}
                                />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Your password"
                                    required
                                    className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white transition"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? (
                                        <FiEyeOff size={16} />
                                    ) : (
                                        <FiEye size={16} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                                ⚠️ {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-indigo-200"
                        >
                            {loading ? (
                                <>
                                    <FiLoader className="animate-spin" />{" "}
                                    Signing in...
                                </>
                            ) : (
                                "Sign In →"
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default LoginPage
