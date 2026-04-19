import { configureStore } from "@reduxjs/toolkit"
import projectSlice from "./projectSlice.js"
import taskSlice from "./taskSlice.js"
import uiSlice from "./uiSlice.js"
import authSlice from "./authSlice.js"
import notificationSlice from "./notificationSlice.js"

const store = configureStore({
    reducer: {
        auth: authSlice,
        projects: projectSlice,
        tasks: taskSlice,
        ui: uiSlice,
        notifications: notificationSlice,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
})

export default store
