import { createSlice } from '@reduxjs/toolkit';


const initialState = {
  projects: [],
  activeTab: 'projects', // 'projects' | 'starred'
  isCreateModalOpen: false,
  loading: false,
  searchTerm: '',
};

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    setProjects: (state, action) => {
      state.projects = action.payload;
    },
    addProject: (state, action) => {
      state.projects.unshift(action.payload);
    },
    toggleStarProject: (state, action) => {
      const id = action.payload;
      const project = state.projects.find((p) => (p._id || p.id) === id);
      if (project) {
        const nextVal = !(project.starred ?? project.isStarred ?? false);
        project.starred = nextVal;
        project.isStarred = nextVal;
      }
    },
    removeProject: (state, action) => {
      const id = action.payload;
      state.projects = state.projects.filter((p) => (p._id || p.id) !== id);
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    setIsCreateModalOpen: (state, action) => {
      state.isCreateModalOpen = action.payload;
    },
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const {
  setProjects,
  addProject,
  toggleStarProject,
  removeProject,
  setActiveTab,
  setIsCreateModalOpen,
  setSearchTerm,
  setLoading,
} = projectSlice.actions;

export default projectSlice.reducer;
