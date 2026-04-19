// Notification Slice - Feature 5
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { notificationAPI } from "../services/apiService.js"

export const fetchNotifications = createAsyncThunk(
    "notifications/fetch",
    async (_, { rejectWithValue }) => {
        try {
            return await notificationAPI.getNotifications()
        } catch (error) {
            return rejectWithValue(error.error || "Failed to fetch notifications")
        }
    }
)

export const markNotificationRead = createAsyncThunk(
    "notifications/markRead",
    async (id, { rejectWithValue }) => {
        try {
            return await notificationAPI.markRead(id)
        } catch (error) {
            return rejectWithValue(error.error || "Failed to mark notification as read")
        }
    }
)

export const markAllNotificationsRead = createAsyncThunk(
    "notifications/markAllRead",
    async (_, { rejectWithValue }) => {
        try {
            return await notificationAPI.markAllRead()
        } catch (error) {
            return rejectWithValue(error.error || "Failed to mark all as read")
        }
    }
)

const notificationSlice = createSlice({
    name: "notifications",
    initialState: {
        notifications: [],
        unreadCount: 0,
        loading: false,
        error: null,
    },
    reducers: {
        clearError: (state) => { state.error = null },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotifications.pending, (state) => { state.loading = true })
            .addCase(fetchNotifications.fulfilled, (state, action) => {
                state.loading = false
                state.notifications = action.payload.notifications || []
                state.unreadCount = state.notifications.filter((n) => !n.read).length
            })
            .addCase(fetchNotifications.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })

            .addCase(markNotificationRead.fulfilled, (state, action) => {
                const updated = action.payload.notification
                const idx = state.notifications.findIndex((n) => n._id === updated._id)
                if (idx !== -1) state.notifications[idx] = updated
                state.unreadCount = state.notifications.filter((n) => !n.read).length
            })

            .addCase(markAllNotificationsRead.fulfilled, (state) => {
                state.notifications = state.notifications.map((n) => ({ ...n, read: true }))
                state.unreadCount = 0
            })
    },
})

export const { clearError } = notificationSlice.actions
export default notificationSlice.reducer
