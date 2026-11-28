import { Outlet } from "react-router";
import Sidebar from "./Sidebar";

export default function MainLayout() {
    return (
        <div className="layout">
            <Sidebar />
            <main className="layout-content">
                <Outlet />
            </main>
        </div>
    );
}
