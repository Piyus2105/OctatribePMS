import { createSlice } from "@reduxjs/toolkit";

const storedUser = JSON.parse(localStorage.getItem('pms_user'));

const initialState = {
  user: storedUser || null,
  role: storedUser?.role || null,
  isAuthenticated: !!storedUser,
  loading: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setCredentials: (state, action) => {
            state.user = action.payload.user;
            state.role = action.payload.role;
            state.isAuthenticated = true;
        },
        logout: (state) => {
            state.user = null;
            state.role = null;
            state.isAuthenticated = false;
            localStorage.removeItem('pms_user');
        }
    }
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
