import { queryClient } from "@/main";
import type { AppDispatch } from "@/stores/store";
import { logout } from "@/stores/authSlice";

export const handleLogout = (dispatch: AppDispatch) => {
  queryClient.clear();
  dispatch(logout());
};
