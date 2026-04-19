import React, { useEffect } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { fetchCurrentUser } from "../../store/authSlice.js"

const ProtectedRoute = ({ children }) => {
    const dispatch = useDispatch()
    const { user, token, loading } = useSelector((state) => state.auth)
    const location = useLocation()

    useEffect(() => {
        if (token && !user) {
            dispatch(fetchCurrentUser())
        }
    }, [token, user, dispatch])

    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    if (!user) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">
                        Authenticating...
                    </p>
                </div>
            </div>
        )
    }

    return children
}

export default ProtectedRoute
