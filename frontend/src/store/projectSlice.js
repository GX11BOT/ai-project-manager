import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { projectAPI } from '../services/apiService.js';

// Thunks
export const fetchProjects = createAsyncThunk(
  'projects/fetchProjects',
  async (_, { rejectWithValue }) => {
    try {
      return await projectAPI.getProjects();
    } catch (error) {
      return rejectWithValue(error.error || 'Failed to fetch projects');
    }
  }
);

export const generateProject = createAsyncThunk(
  'projects/generateProject',
  async (projectData, { rejectWithValue }) => {
    try {
      const transformedData = {
        name: projectData.projectName,
        description: projectData.description,
        budget: projectData.budget,
        teamSize: projectData.teamSize,
        deadline: projectData.deadline,
      };
      return await projectAPI.generatePlan(transformedData);
    } catch (error) {
      return rejectWithValue(error.error || 'Failed to generate project');
    }
  }
);

export const fetchProjectDetails = createAsyncThunk(
  'projects/fetchProjectDetails',
  async (projectId, { rejectWithValue }) => {
    try {
      return await projectAPI.getProject(projectId);
    } catch (error) {
      return rejectWithValue(error.error || 'Failed to fetch project');
    }
  }
);

export const fetchProjectDashboard = createAsyncThunk(
  'projects/fetchDashboard',
  async (projectId, { rejectWithValue }) => {
    try {
      return await projectAPI.getDashboard(projectId);
    } catch (error) {
      return rejectWithValue(error.error || 'Failed to fetch dashboard');
    }
  }
);

// Feature 1: Selective Regeneration thunks
export const regenerateTasks = createAsyncThunk(
  'projects/regenerateTasks',
  async (projectId, { rejectWithValue }) => {
    try {
      return await projectAPI.regenerateTasks(projectId);
    } catch (error) {
      return rejectWithValue(error.error || 'Failed to regenerate tasks');
    }
  }
);

export const regenerateTimeline = createAsyncThunk(
  'projects/regenerateTimeline',
  async (projectId, { rejectWithValue }) => {
    try {
      return await projectAPI.regenerateTimeline(projectId);
    } catch (error) {
      return rejectWithValue(error.error || 'Failed to regenerate timeline');
    }
  }
);

export const regenerateRisks = createAsyncThunk(
  'projects/regenerateRisks',
  async (projectId, { rejectWithValue }) => {
    try {
      return await projectAPI.regenerateRisks(projectId);
    } catch (error) {
      return rejectWithValue(error.error || 'Failed to regenerate risks');
    }
  }
);

export const regenerateInsights = createAsyncThunk(
  'projects/regenerateInsights',
  async (projectId, { rejectWithValue }) => {
    try {
      return await projectAPI.regenerateInsights(projectId);
    } catch (error) {
      return rejectWithValue(error.error || 'Failed to regenerate insights');
    }
  }
);

// Slice
const projectSlice = createSlice({
  name: 'projects',
  initialState: {
    projects: [],
    currentProject: null,
    dashboard: null,
    loading: false,
    regenerating: false,
    error: null,
    success: false,
  },
  reducers: {
    clearError: (state) => { state.error = null; },
    clearSuccess: (state) => { state.success = false; },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Projects
      .addCase(fetchProjects.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProjects.fulfilled, (state, action) => { state.loading = false; state.projects = action.payload; })
      .addCase(fetchProjects.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Generate Project
      .addCase(generateProject.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(generateProject.fulfilled, (state, action) => {
        state.loading = false;
        state.projects.push(action.payload.project);
        state.currentProject = action.payload.project;
        state.success = true;
      })
      .addCase(generateProject.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Fetch Project Details
      .addCase(fetchProjectDetails.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProjectDetails.fulfilled, (state, action) => { state.loading = false; state.currentProject = action.payload; })
      .addCase(fetchProjectDetails.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Fetch Dashboard
      .addCase(fetchProjectDashboard.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProjectDashboard.fulfilled, (state, action) => { state.loading = false; state.dashboard = action.payload; })
      .addCase(fetchProjectDashboard.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      // Regenerate (all 4 share the same pending/fulfilled/rejected pattern)
      .addCase(regenerateTasks.pending, (state) => { state.regenerating = true; state.error = null; })
      .addCase(regenerateTasks.fulfilled, (state) => { state.regenerating = false; state.success = true; })
      .addCase(regenerateTasks.rejected, (state, action) => { state.regenerating = false; state.error = action.payload; })

      .addCase(regenerateTimeline.pending, (state) => { state.regenerating = true; state.error = null; })
      .addCase(regenerateTimeline.fulfilled, (state) => { state.regenerating = false; state.success = true; })
      .addCase(regenerateTimeline.rejected, (state, action) => { state.regenerating = false; state.error = action.payload; })

      .addCase(regenerateRisks.pending, (state) => { state.regenerating = true; state.error = null; })
      .addCase(regenerateRisks.fulfilled, (state) => { state.regenerating = false; state.success = true; })
      .addCase(regenerateRisks.rejected, (state, action) => { state.regenerating = false; state.error = action.payload; })

      .addCase(regenerateInsights.pending, (state) => { state.regenerating = true; state.error = null; })
      .addCase(regenerateInsights.fulfilled, (state) => { state.regenerating = false; state.success = true; })
      .addCase(regenerateInsights.rejected, (state, action) => { state.regenerating = false; state.error = action.payload; });
  },
});

export const { clearError, clearSuccess } = projectSlice.actions;
export default projectSlice.reducer;
