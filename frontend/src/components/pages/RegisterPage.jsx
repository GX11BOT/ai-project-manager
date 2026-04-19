import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { registerUser, clearAuthError } from "../../store/authSlice.js"
import {
    FiMail,
    FiLock,
    FiUser,
    FiLoader,
    FiEye,
    FiEyeOff,
} from "react-icons/fi"

const RegisterPage = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { loading, error } = useSelector((state) => state.auth)

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    })
    const [showPassword, setShowPassword] = useState(false)
    const [localError, setLocalError] = useState("")

    const handleChange = (e) => {
        dispatch(clearAuthError())
        setLocalError("")
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (form.password !== form.confirmPassword) {
            setLocalError("Passwords do not match")
            return
        }
        const result = await dispatch(
            registerUser({
                name: form.name,
                email: form.email,
                password: form.password,
            })
        )
        if (!result.error) {
            navigate("/projects", { replace: true })
        }
    }

    const displayError = localError || error

    return (
        <div className="min-h-screen flex">
            {/* Left Panel - Branding */}
            <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-gray-900 via-indigo-950 to-purple-900 text-white flex-col justify-between p-12 relative overflow-hidden">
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
                        Start planning
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">
                            smarter today
                        </span>
                    </h2>
                    <p className="text-gray-400 text-lg">
                        Join thousands of teams using AI to generate complete
                        project plans in under a minute.
                    </p>
                </div>

                <div className="relative grid grid-cols-2 gap-3">
                    {[
                        { stat: "5", label: "AI Agents" },
                        { stat: "<60s", label: "Plan Generated" },
                        { stat: "100%", label: "AI-Powered" },
                        { stat: "Free", label: "To Start" },
                    ].map((item, i) => (
                        <div
                            key={i}
                            className="p-4 bg-white/5 rounded-xl border border-white/10 text-center"
                        >
                            <p className="text-2xl font-black text-indigo-300">
                                {item.stat}
                            </p>
                            <p className="text-gray-400 text-xs mt-1">
                                {item.label}
                            </p>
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
                        Create account
                    </h1>
                    <p className="text-gray-500 mb-8">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-indigo-600 font-semibold hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">
                                Full name
                            </label>
                            <div className="relative">
                                <FiUser
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                    size={16}
                                />
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="John Doe"
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white transition"
                                />
                            </div>
                        </div>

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
                                    placeholder="At least 6 characters"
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

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">
                                Confirm password
                            </label>
                            <div className="relative">
                                <FiLock
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                    size={16}
                                />
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Repeat password"
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white transition"
                                />
                            </div>
                        </div>

                        {displayError && (
                            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                                ⚠️ {displayError}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-indigo-200 mt-2"
                        >
                            {loading ? (
                                <>
                                    <FiLoader className="animate-spin" />{" "}
                                    Creating account...
                                </>
                            ) : (
                                "Create Account →"
                            )}
                        </button>

                        <p className="text-xs text-gray-400 text-center">
                            By signing up, you agree to our Terms of Service and
                            Privacy Policy.
                        </p>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default RegisterPage
