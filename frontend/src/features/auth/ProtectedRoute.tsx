import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import Spinner from "../../components/Spinner";
import { useAuth } from "./useAuth";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
    const { status } = useAuth();
    const location = useLocation();

    if (status === "checking") {
        return <Spinner label="Checking your session..." showWakeUpHint />;
    }

    if (status === "guest") {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}
