import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import Spinner from "../../components/Spinner";
import { useAuth } from "./useAuth";

export default function GuestRoute({ children }: { children: ReactNode }) {
    const { status } = useAuth();
    const { state } = useLocation();

    if (status === "checking") {
        return <Spinner label="Checking your session..." showWakeUpHint />;
    }

    if (status === "authenticated") {
        return <Navigate to={state?.from ?? "/book"} replace />;
    }

    return children;
}
