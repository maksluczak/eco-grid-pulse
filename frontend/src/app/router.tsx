import { createBrowserRouter } from "react-router";
import ProtectedRoute from "../features/auth/ProtectedRoute";
import MainLayout from "../layouts/MainLayout";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";
import RegisterPage from "../pages/RegisterPage";
import ReservationPage from "../pages/ReservationPage";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <MainLayout />,
        children: [
            { index: true, element: <HomePage /> },
            { path: "reservations", element: <ProtectedRoute><ReservationPage /></ProtectedRoute> },
            { path: "login", element: <LoginPage /> },
            { path: "register", element: <RegisterPage /> },
            { path: "*", element: <NotFoundPage /> },
        ],
    },
]);
