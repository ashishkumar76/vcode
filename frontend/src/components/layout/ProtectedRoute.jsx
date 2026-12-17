import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LoadingState, ErrorState } from "../ui/StateMessage";

export default function ProtectedRoute({ roles = [] }) {
    const { currentUser, loading, authError, refreshUser } = useAuth();
    const location = useLocation();

    if (loading) return <LoadingState label="Checking your session…" />;

    if (authError) {
        return <ErrorState title="Unable to verify your session" message={authError} onRetry={refreshUser} />;
    }

    if (!currentUser) return <Navigate to="/login" replace state={{ from: location }} />;

    if (roles.length > 0 && !roles.includes(currentUser.role)) return <Navigate to="/unauthorized" replace />;

    return <Outlet />;
}
