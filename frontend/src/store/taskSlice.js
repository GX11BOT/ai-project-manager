import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { taskAPI } from "../services/apiService.js"

// Thunks
export const fetchTasksBoard = createAsyncThunk(
    "tasks/fetchTasksBoard",
    async (projectId, { rejectWithValue }) => {
        try {
            return await taskAPI.getTasksBoard(projectId)
        } catch (error) {
            return rejectWithValue(error.error || "Failed to fetch tasks")
        }
    }
)

export const updateTaskStatus = createAsyncThunk(
    "tasks/updateStatus",
    async ({ projectId, taskId, status }, { rejectWithValue }) => {
        try {
            return await taskAPI.updateTask(projectId, taskId, { status })
        } catch (error) {
            return rejectWithValue(error.error || "Failed to update task")
        }
    }
)

export const createNewTask = createAsyncThunk(
    "tasks/createNew",
    async ({ projectId, ...taskData }, { rejectWithValue }) => {
        try {
            return await taskAPI.createTask(projectId, taskData)
        } catch (error) {
            return rejectWithValue(error.error || "Failed to create task")
        }
    }
)

export const deleteTaskById = createAsyncThunk(
    "tasks/delete",
    async ({ projectId, taskId }, { rejectWithValue }) => {
        try {
            await taskAPI.deleteTask(projectId, taskId)
            return taskId
        } catch (error) {
            return rejectWithValue(error.error || "Failed to delete task")
        }
    }
)

// Feature 6: AI Reprioritization
export const reprioritizeTasksThunk = createAsyncThunk(
    "tasks/reprioritize",
    async ({ projectId, criteria }, { rejectWithValue }) => {
        try {
            return await taskAPI.reprioritizeTasks(projectId, criteria)
        } catch (error) {
            return rejectWithValue(error.error || "Failed to reprioritize tasks")
        }
    }
)

// Slice
const taskSlice = createSlice({
    name: "tasks",
    initialState: {
        board: {
            todo: [],
            "in-progress": [],
            completed: [],
            blocked: [],
        },
        tasks: [],
        loading: false,
        reprioritizing: false,
        error: null,
        success: false,
    },
    reducers: {
        clearError: (state) => { state.error = null },
        clearSuccess: (state) => { state.success = false },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Tasks Board
            .addCase(fetchTasksBoard.pending, (state) => { state.loading = true; state.error = null })
            .addCase(fetchTasksBoard.fulfilled, (state, action) => {
                state.loading = false
                state.board = action.payload
                state.tasks = [
                    ...(action.payload.todo || []),
                    ...(action.payload["in-progress"] || []),
                    ...(action.payload.completed || []),
                    ...(action.payload.blocked || []),
                ]
            })
            .addCase(fetchTasksBoard.rejected, (state, action) => { state.loading = false; state.error = action.payload })

            // Update Task Status
            .addCase(updateTaskStatus.pending, (state) => { state.loading = true; state.error = null })
            .addCase(updateTaskStatus.fulfilled, (state, action) => {
                state.loading = false
                state.success = true
                const task = action.payload
                Object.keys(state.board).forEach((col) => {
                    state.board[col] = state.board[col].filter((t) => t._id !== task._id)
                })
                const statusList = state.board[task.status] || []
                state.board[task.status] = [...statusList, task]
            })
            .addCase(updateTaskStatus.rejected, (state, action) => { state.loading = false; state.error = action.payload })

            // Create Task
            .addCase(createNewTask.pending, (state) => { state.loading = true; state.error = null })
            .addCase(createNewTask.fulfilled, (state, action) => {
                state.loading = false
                state.success = true
                state.tasks.push(action.payload)
                if (state.board.todo) state.board.todo.push(action.payload)
            })
            .addCase(createNewTask.rejected, (state, action) => { state.loading = false; state.error = action.payload })

            // Delete Task
            .addCase(deleteTaskById.pending, (state) => { state.loading = true; state.error = null })
            .addCase(deleteTaskById.fulfilled, (state, action) => {
                state.loading = false
                state.success = true
                const deletedId = action.payload
                state.tasks = state.tasks.filter((t) => t._id !== deletedId)
                Object.keys(state.board).forEach((col) => {
                    state.board[col] = state.board[col].filter((t) => t._id !== deletedId)
                })
            })
            .addCase(deleteTaskById.rejected, (state, action) => { state.loading = false; state.error = action.payload })

            // Reprioritize
            .addCase(reprioritizeTasksThunk.pending, (state) => { state.reprioritizing = true; state.error = null })
            .addCase(reprioritizeTasksThunk.fulfilled, (state) => { state.reprioritizing = false; state.success = true })
            .addCase(reprioritizeTasksThunk.rejected, (state, action) => { state.reprioritizing = false; state.error = action.payload })
    },
})

export const { clearError, clearSuccess } = taskSlice.actions
export default taskSlice.reducer
