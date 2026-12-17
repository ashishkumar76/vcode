import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LoadingState } from "../ui/StateMessage";

// Login/signup pages redirect signed-in users.
export default function GuestRoute() {
    const { currentUser, loading } = useAuth();
    if (loading) return <LoadingState label="Checking your session…" />;
    if (currentUser) return <Navigate to="/problems" replace />;
    return <Outlet />;
}
