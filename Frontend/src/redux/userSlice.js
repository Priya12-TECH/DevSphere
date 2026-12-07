import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  userData: null,
  loading: true,
  theme: 'dark',
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserData: (state, action) => {
      state.userData = action.payload;
      state.loading = false;
    },
    logout: (state) => {
      state.userData = null;
      state.loading = false;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
});

export const { setUserData, logout, setLoading, toggleTheme } = userSlice.actions;
export default userSlice.reducer;