import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8787';

export const fetchProjects = createAsyncThunk(
    'workspace/fetchProjects',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { user } = getState().auth;
            const isAdmin = user?.role === 'admin';

            const response = await fetch(`${API_URL}/api/projects`);
            if (!response.ok) throw new Error("Failed to fetch projects");
            const data = await response.json();

            if (isAdmin) return data;

            // Regular users only see projects where they are the lead OR in the team_members array
            return data.filter(p => 
                p.lead_id === user?.id || 
                (p.team_members || []).includes(user?.id)
            );
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const fetchTasks = createAsyncThunk(
    'workspace/fetchTasks',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { user } = getState().auth;
            const isAdmin = user?.role === 'admin';

            const response = await fetch(`${API_URL}/api/tasks`);
            if (!response.ok) throw new Error("Failed to fetch tasks");
            const data = await response.json();

            if (isAdmin) return data;

            // To allow collaboration, users see tasks explicitly assigned to them, 
            // OR any tasks that belong to the projects they are permitted to see.
            const { projects } = getState().workspace;
            const permittedProjectIds = (projects || []).map(p => p.id);

            return data.filter(t => 
                t.assignee_id === user?.id || 
                permittedProjectIds.includes(t.project_id)
            );
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const fetchTeamMembers = createAsyncThunk("workspace/fetchTeamMembers", async () => {
    const response = await fetch(`${API_URL}/api/profiles`);
    if (!response.ok) throw new Error("Failed to fetch team members");
    return await response.json();
});

export const addProjectToDB = createAsyncThunk("workspace/addProjectToDB", async (project) => {
    const statusMap = {
        'PLANNING': 'Planning',
        'ACTIVE': 'In Progress',
        'COMPLETED': 'Completed',
        'ON_HOLD': 'On Hold',
        'CANCELLED': 'On Hold'
    };
    
    const formatPriority = (val) => {
        const validPriorities = ['Low', 'Medium', 'High', 'Urgent'];
        const match = validPriorities.find(p => p.toLowerCase() === String(val || '').toLowerCase());
        return match || 'Medium';
    };
    
    const sanitizedProject = {
        title: project.name || project.projectName || project.title,
        description: project.description || null,
        status: statusMap[project.status] || 'Planning',
        priority: formatPriority(project.priority),
        start_date: project.start_date || project.startDate || null,
        due_date: project.end_date || project.endDate || project.due_date || project.dueDate || null,
        lead_id: project.team_lead || project.leadId || null,
        team_members: project.team_members || project.teamMembers || [],
        progress: project.progress || 0
    };

    const response = await fetch(`${API_URL}/api/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sanitizedProject)
    });
    
    if (!response.ok) throw new Error("Failed to create project");
    return await response.json();
});

export const addTaskToDB = createAsyncThunk("workspace/addTaskToDB", async (payload) => {
    const statusMap = {
        'TODO': 'To Do',
        'IN_PROGRESS': 'In Progress',
        'DONE': 'Done',
        'To Do': 'To Do',
        'In Progress': 'In Progress',
        'Done': 'Done'
    };

    const formatPriority = (val) => {
        const validPriorities = ['Low', 'Medium', 'High', 'Urgent'];
        const match = validPriorities.find(p => p.toLowerCase() === String(val || '').toLowerCase());
        return match || 'Medium';
    };

    const statusStr = payload.status || 'To Do';

    const sanitizedPayload = {
        project_id: payload.projectId ? payload.projectId : null, // CRITICAL: Must be a valid UUID
        title: payload.title || payload.taskName,
        description: payload.description || null,
        status: statusMap[statusStr] || statusStr, // Ensure casing matches your DB check constraints
        priority: formatPriority(payload.priority),
        type: payload.type || 'TASK',
        assignee_id: payload.assigneeId ? payload.assigneeId : null, // Convert empty string to null safely
        due_date: payload.due_date || payload.dueDate || payload.end_date || payload.endDate ? payload.due_date || payload.dueDate || payload.end_date || payload.endDate : null
    };

    const response = await fetch(`${API_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sanitizedPayload)
    });
    
    if (!response.ok) throw new Error("Failed to create task");
    return await response.json();
});

export const updateProjectMembers = createAsyncThunk(
    'workspace/updateProjectMembers',
    async ({ projectId, teamMembers }, { rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/api/projects/${projectId}/members`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ team_members: teamMembers })
            });
            
            if (!response.ok) throw new Error("Failed to update members");
            return await response.json();
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const deleteProjectFromDB = createAsyncThunk(
    'workspace/deleteProjectFromDB',
    async (projectId, { rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/api/projects/${projectId}`, {
                method: "DELETE"
            });
            if (!response.ok) throw new Error("Failed to delete project");
            return projectId;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const deleteTaskFromDB = createAsyncThunk(
    'workspace/deleteTaskFromDB',
    async (taskIdOrArray, { rejectWithValue }) => {
        try {
            // Delete sequentially if array for simplicity
            const idsToDelete = Array.isArray(taskIdOrArray) ? taskIdOrArray : [taskIdOrArray];
            for (const id of idsToDelete) {
                const response = await fetch(`${API_URL}/api/tasks/${id}`, {
                    method: "DELETE"
                });
                if (!response.ok) throw new Error(`Failed to delete task ${id}`);
            }
            return taskIdOrArray;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    projects: [],
    tasks: [],
    members: [],
    loading: false,
    error: null,
};

const workspaceSlice = createSlice({
    name: "workspace",
    initialState,
    reducers: {
        setProjects: (state, action) => {
            state.projects = action.payload;
        },
        setMembers: (state, action) => {
            state.members = action.payload;
        },
        addMember: (state, action) => {
            const { name, email, role } = action.payload;
            const newMember = {
                role: role,
                user: {
                    id: crypto.randomUUID(),
                    name: name,
                    email: email,
                    image: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`
                }
            };
            state.members.push(newMember);
        },
        updateTask: (state, action) => {
            state.tasks = state.tasks.map((t) =>
                t.id === action.payload.id ? action.payload : t
            );
        },
        deleteTask: (state, action) => {
            state.tasks = state.tasks.filter((t) => !action.payload.includes(t.id));
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchProjects.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchProjects.fulfilled, (state, action) => { state.loading = false; state.projects = action.payload || []; })
            .addCase(fetchProjects.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
            
            .addCase(fetchTasks.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchTasks.fulfilled, (state, action) => { state.loading = false; state.tasks = action.payload || []; })
            .addCase(fetchTasks.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
            
            .addCase(fetchTeamMembers.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchTeamMembers.fulfilled, (state, action) => { state.loading = false; state.members = action.payload || []; })
            .addCase(fetchTeamMembers.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
            
            .addCase(addProjectToDB.fulfilled, (state, action) => { state.projects.push(action.payload); })
            .addCase(addTaskToDB.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(addTaskToDB.fulfilled, (state, action) => { 
                state.loading = false; 
                if (action.payload) {
                    state.tasks.push(action.payload);
                    const project = state.projects.find(p => p.id === action.payload.project_id);
                    if (project) {
                        if (!project.tasks) project.tasks = [];
                        project.tasks.push(action.payload);
                    }
                }
            })
            .addCase(addTaskToDB.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
            .addCase(updateProjectMembers.fulfilled, (state, action) => {
                const index = state.projects.findIndex(p => p.id === action.payload.id);
                if (index !== -1) {
                    // Retain locally populated fields like 'tasks' if needed, or simply update fields
                    state.projects[index] = { ...state.projects[index], ...action.payload };
                }
            })
            .addCase(deleteProjectFromDB.fulfilled, (state, action) => {
                state.projects = state.projects.filter(p => p.id !== action.payload);
            })
            .addCase(deleteTaskFromDB.fulfilled, (state, action) => {
                const idsToDelete = Array.isArray(action.payload) ? action.payload : [action.payload];
                state.tasks = state.tasks.filter(t => !idsToDelete.includes(t.id));
            });
    }
});

export const { setProjects, setMembers, addMember, updateTask, deleteTask } = workspaceSlice.actions;
export default workspaceSlice.reducer;