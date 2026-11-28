import { Suspense } from "react";
import { Outlet } from "react-router";
import Spinner from "../components/Spinner";
import Sidebar from "./Sidebar";

export default function MainLayout() {
    return (
        <div className="layout">
            <Sidebar />
            <main className="layout-content">
                <Suspense fallback={<Spinner label="Loading page..." />}>
                    <Outlet />
                </Suspense>
            </main>
        </div>
    );
}
