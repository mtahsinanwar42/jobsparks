import { Navigate, Route, Routes } from "react-router-dom";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Home from "@/pages/home";
import ProtectedRoute from "@/components/common/protectedRoute";
import Users from "@/pages/users";
import UserDetails from "@/pages/users/details";
import NewUser from "@/pages/users/new";
import UserSearch from "@/pages/users/search";
import Assets from "@/pages/assets";
import AssetDetails from "@/pages/assets/details";
import NewAsset from "@/pages/assets/new";
import AssetSearch from "@/pages/assets/search";
import UpdatePassword from "@/pages/me/updatePassword";
import MyProfile from "@/pages/me/myProfile";
import Keywords from "@/pages/cv/keywords";
import Jobs from "@/pages/jobs";
import Unauthorized from "@/pages/misc/unauthorized";
import NotFound from "@/pages/misc/notFound";
import Sponsors from "@/pages/sponsors";
import { UserRole } from "@/models/user";

export default function RouteConfig() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={<Home />} />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <MyProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile/update-password"
        element={
          <ProtectedRoute>
            <UpdatePassword />
          </ProtectedRoute>
        }
      />

      <Route
        path="/keywords"
        element={
          <ProtectedRoute>
            <Keywords />
          </ProtectedRoute>
        }
      />

      <Route path="/jobs" element={<Navigate to="/jobs/saved" replace />} />
      <Route
        path="/jobs/saved"
        element={
          <ProtectedRoute>
            <Jobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs/search"
        element={
          <ProtectedRoute>
            <Jobs />
          </ProtectedRoute>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <Users />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/new"
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <NewUser />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/search"
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <UserSearch />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/:userId"
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <UserDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/assets"
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <Assets />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assets/search"
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <AssetSearch />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assets/new"
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <NewAsset />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assets/:fileId"
        element={
          <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
            <AssetDetails />
          </ProtectedRoute>
        }
      />

      <Route path="/sponsors" element={<Sponsors />} />

      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/404-not-found" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404-not-found" replace />} />
    </Routes>
  );
}
