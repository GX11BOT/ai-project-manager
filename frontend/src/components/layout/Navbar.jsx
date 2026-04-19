import React, { useState, useRef, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { logout } from "../../store/authSlice.js"
import {
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} from "../../store/notificationSlice.js"
import {
    FiChevronDown,
    FiLogOut,
    FiUser,
    FiGrid,
    FiPlus,
    FiMenu,
    FiX,
    FiBell,
    FiCheckCircle,
    FiAlertTriangle,
    FiAlertCircle,
    FiClock,
    FiZap,
} from "react-icons/fi"

const TYPE_ICONS = {
    deadline_warning: <FiClock className="text-amber-500" size={14} />,
    task_overdue: <FiAlertCircle className="text-red-500" size={14} />,
    task_blocked: <FiAlertTriangle className="text-orange-500" size={14} />,
    high_risk_alert: <FiAlertCircle className="text-red-600" size={14} />,
    ai_insight: <FiZap className="text-indigo-500" size={14} />,
}

const NotificationBell = () => {
    const dispatch = useDispatch()
    const { notifications = [], loading } = useSelector((s) => s.notifications)
    const [open, setOpen] = useState(false)
    const bellRef = useRef(null)

    const unreadCount = notifications.filter((n) => !n.read).length
    const latest = notifications.slice(0, 10)

    // Poll every 60s
    useEffect(() => {
        dispatch(fetchNotifications())
        const timer = setInterval(() => dispatch(fetchNotifications()), 60000)
        return () => clearInterval(timer)
    }, [dispatch])

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (bellRef.current && !bellRef.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener("mousedown", handler)
        return () => document.removeEventListener("mousedown", handler)
    }, [])

    const handleMarkRead = (id) => dispatch(markNotificationRead(id))
    const handleMarkAll = () => dispatch(markAllNotificationsRead())

    const timeAgo = (date) => {
        const diff = Date.now() - new Date(date).getTime()
        const m = Math.floor(diff / 60000)
        if (m < 1) return "just now"
        if (m < 60) return `${m}m ago`
        const h = Math.floor(m / 60)
        if (h < 24) return `${h}h ago`
        return `${Math.floor(h / 24)}d ago`
    }

    return (
        <div className="relative" ref={bellRef}>
            <button
                onClick={() => setOpen(!open)}
                className="relative p-2 rounded-lg hover:bg-gray-100 transition text-gray-600"
                aria-label="Notifications"
            >
                <FiBell size={18} />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
                        <h3 className="font-bold text-gray-900 text-sm">Notifications</h3>
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAll}
                                className="text-xs text-indigo-600 font-semibold hover:underline"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                        {latest.length === 0 ? (
                            <div className="px-4 py-8 text-center text-gray-400 text-sm">
                                No notifications
                            </div>
                        ) : (
                            latest.map((n) => (
                                <div
                                    key={n._id}
                                    className={`px-4 py-3 flex gap-3 hover:bg-gray-50 transition cursor-pointer ${!n.read ? "bg-indigo-50/40" : ""}`}
                                    onClick={() => !n.read && handleMarkRead(n._id)}
                                >
                                    <div className="mt-0.5 flex-shrink-0">
                                        {TYPE_ICONS[n.type] || <FiBell size={14} className="text-gray-400" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm font-semibold text-gray-900 ${!n.read ? "font-bold" : ""}`}>
                                            {n.title}
                                        </p>
                                        <p className="text-xs text-gray-500 line-clamp-2">{n.message}</p>
                                        <p className="text-[11px] text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                                    </div>
                                    {!n.read && (
                                        <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

const Navbar = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const dispatch = useDispatch()
    const { user } = useSelector((state) => state.auth)
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const dropdownRef = useRef(null)

    // Close dropdown on outside click
    useEffect(() => {
        const handler = (e) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target)
            ) {
                setDropdownOpen(false)
            }
        }
        document.addEventListener("mousedown", handler)
        return () => document.removeEventListener("mousedown", handler)
    }, [])

    // Close mobile menu on route change
    useEffect(() => {
        setMobileMenuOpen(false)
    }, [location.pathname])

    const handleLogout = () => {
        dispatch(logout())
        navigate("/login")
    }

    const initials = user?.name
        ? user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
        : "?"

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="h-16 flex items-center justify-between">
                    {/* Logo */}
                    <button
                        onClick={() => navigate(user ? "/projects" : "/")}
                        className="flex items-center gap-2.5 group"
                    >
                        <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-indigo-300 transition-shadow">
                            <span className="text-white text-sm font-black">
                                AI
                            </span>
                        </div>
                        <span className="text-xl font-black text-gray-900 tracking-tight">
                            Plan<span className="text-indigo-600">AI</span>
                        </span>
                    </button>

                    {/* Desktop nav */}
                    {user && (
                        <div className="hidden md:flex items-center gap-1">
                            <button
                                onClick={() => navigate("/projects")}
                                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                                    location.pathname === "/projects"
                                        ? "bg-indigo-50 text-indigo-600"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                                }`}
                            >
                                <FiGrid size={15} /> My Projects
                            </button>
                            <button
                                onClick={() => navigate("/create")}
                                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition shadow-sm"
                            >
                                <FiPlus size={15} /> New Project
                            </button>
                        </div>
                    )}

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        {user && <NotificationBell />}
                        {user ? (
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() =>
                                        setDropdownOpen(!dropdownOpen)
                                    }
                                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition"
                                >
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow">
                                        {initials}
                                    </div>
                                    <span className="hidden sm:block text-sm font-semibold text-gray-700 max-w-[120px] truncate">
                                        {user.name}
                                    </span>
                                    <FiChevronDown
                                        size={14}
                                        className={`text-gray-400 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                                    />
                                </button>

                                {dropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
                                        <div className="px-4 py-3 bg-gradient-to-br from-indigo-50 to-purple-50 border-b border-gray-100">
                                            <p className="font-bold text-gray-900">
                                                {user.name}
                                            </p>
                                            <p className="text-xs text-gray-500 truncate">
                                                {user.email}
                                            </p>
                                        </div>
                                        <div className="py-1">
                                            <button
                                                onClick={() => {
                                                    setDropdownOpen(false)
                                                    navigate("/projects")
                                                }}
                                                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
                                            >
                                                <FiGrid
                                                    size={15}
                                                    className="text-gray-400"
                                                />{" "}
                                                My Projects
                                            </button>
                                            <button
                                                onClick={handleLogout}
                                                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition border-t border-gray-100 mt-1"
                                            >
                                                <FiLogOut size={15} /> Sign Out
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => navigate("/login")}
                                    className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-indigo-600 transition"
                                >
                                    Sign In
                                </button>
                                <button
                                    onClick={() => navigate("/register")}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition shadow-sm"
                                >
                                    Get Started
                                </button>
                            </div>
                        )}

                        {/* Mobile menu toggle */}
                        {user && (
                            <button
                                className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
                                onClick={() =>
                                    setMobileMenuOpen(!mobileMenuOpen)
                                }
                            >
                                {mobileMenuOpen ? <FiX /> : <FiMenu />}
                            </button>
                        )}
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileMenuOpen && user && (
                    <div className="md:hidden border-t border-gray-100 py-3 space-y-1">
                        <button
                            onClick={() => navigate("/projects")}
                            className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-lg transition"
                        >
                            <FiGrid size={15} /> My Projects
                        </button>
                        <button
                            onClick={() => navigate("/create")}
                            className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        >
                            <FiPlus size={15} /> New Project
                        </button>
                    </div>
                )}
            </div>
        </nav>
    )
}

export default Navbar
