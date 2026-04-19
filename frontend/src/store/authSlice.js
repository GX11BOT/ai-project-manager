import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { authAPI } from "../services/apiService.js"

export const loginUser = createAsyncThunk(
    "auth/login",
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const data = await authAPI.login({ email, password })
            localStorage.setItem("authToken", data.token)
            return data
        } catch (err) {
            return rejectWithValue(err.error || err.message || "Login failed")
        }
    }
)

export const registerUser = createAsyncThunk(
    "auth/register",
    async ({ name, email, password }, { rejectWithValue }) => {
        try {
            const data = await authAPI.register({ name, email, password })
            localStorage.setItem("authToken", data.token)
            return data
        } catch (err) {
            return rejectWithValue(
                err.error || err.message || "Registration failed"
            )
        }
    }
)

export const fetchCurrentUser = createAsyncThunk(
    "auth/fetchMe",
    async (_, { rejectWithValue }) => {
        try {
            return await authAPI.getMe()
        } catch (err) {
            localStorage.removeItem("authToken")
            return rejectWithValue(err.error || "Session expired")
        }
    }
)

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        token: localStorage.getItem("authToken"),
        loading: false,
        error: null,
    },
    reducers: {
        logout: (state) => {
            state.user = null
            state.token = null
            state.error = null
            localStorage.removeItem("authToken")
        },
        clearAuthError: (state) => {
            state.error = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false
                state.user = action.payload.user
                state.token = action.payload.token
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            .addCase(registerUser.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false
                state.user = action.payload.user
                state.token = action.payload.token
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            .addCase(fetchCurrentUser.pending, (state) => {
                state.loading = true
            })
            .addCase(fetchCurrentUser.fulfilled, (state, action) => {
                state.loading = false
                state.user = action.payload
            })
            .addCase(fetchCurrentUser.rejected, (state, action) => {
                state.loading = false
                state.user = null
                state.token = null
                state.error = action.payload
            })
    },
})

export const { logout, clearAuthError } = authSlice.actions
export default authSlice.reducer
