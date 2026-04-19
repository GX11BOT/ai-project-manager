import React from "react"
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
} from "react-router-dom"
import { Provider } from "react-redux"
import { Toaster } from "react-hot-toast"
import store from "./store/store.js"

// Auth
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx"
import LoginPage from "./components/pages/LoginPage.jsx"
import RegisterPage from "./components/pages/RegisterPage.jsx"

// Pages
import LandingPage from "./components/pages/LandingPage.jsx"
import CreateProjectPage from "./components/pages/CreateProjectPage.jsx"
import ProjectDashboardPage from "./components/pages/ProjectDashboardPage.jsx"
import TasksBoardPage from "./components/pages/TasksBoardPage.jsx"
import ProjectsListPage from "./components/pages/ProjectsListPage.jsx"
import TimelinePage from "./components/pages/TimelinePage.jsx"
import RisksPage from "./components/pages/RisksPage.jsx"
import InsightsPage from "./components/pages/InsightsPage.jsx"
import NewTaskPage from "./components/pages/NewTaskPage.jsx"

import DependencyGraphPage from "./components/pages/DependencyGraphPage.jsx"
import MembersPage from "./components/pages/MembersPage.jsx"

// Styles
import "./styles/globals.css"

function App() {
    return (
        <Provider store={store}>
            <Router>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            fontFamily: "Outfit, sans-serif",
                            fontWeight: 600,
                        },
                        success: {
                            iconTheme: {
                                primary: "#4f46e5",
                                secondary: "#fff",
                            },
                        },
                    }}
                />
                <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    {/* Protected routes */}
                    <Route
                        path="/create"
                        element={
                            <ProtectedRoute>
                                <CreateProjectPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects"
                        element={
                            <ProtectedRoute>
                                <ProjectsListPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects/:projectId/dashboard"
                        element={
                            <ProtectedRoute>
                                <ProjectDashboardPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects/:projectId/tasks"
                        element={
                            <ProtectedRoute>
                                <TasksBoardPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects/:projectId/tasks/new"
                        element={
                            <ProtectedRoute>
                                <NewTaskPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects/:projectId/timeline"
                        element={
                            <ProtectedRoute>
                                <TimelinePage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects/:projectId/risks"
                        element={
                            <ProtectedRoute>
                                <RisksPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects/:projectId/insights"
                        element={
                            <ProtectedRoute>
                                <InsightsPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/projects/:projectId/dependencies"
                        element={
                            <ProtectedRoute>
                                <DependencyGraphPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects/:projectId/members"
                        element={
                            <ProtectedRoute>
                                <MembersPage />
                            </ProtectedRoute>
                        }
                    />

                    {/* Redirect unknown routes */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
        </Provider>
    )
}

export default App
