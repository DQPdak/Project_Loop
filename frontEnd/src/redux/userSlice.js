import { createSlice } from "@reduxjs/toolkit";

// Đọc dữ liệu từ localStorage ngay lúc khởi tạo store
const savedData = JSON.parse(localStorage.getItem("userData"));

const initialState = {
  user: savedData?.user || null,
  token: savedData?.token || null,
  notificationSettings: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem("userData", JSON.stringify(action.payload));
    },
    clearUser: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem("userData");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
    setNotiSettings: (state, action) => {
      state.notificationSettings = action.payload;
    },
  },
});

export const { setUser, clearUser, setNotiSettings } = userSlice.actions;
export default userSlice.reducer;