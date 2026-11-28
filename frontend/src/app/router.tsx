import { createBrowserRouter } from "react-router";
import ProtectedRoute from "../features/auth/ProtectedRoute";
import MainLayout from "../layouts/MainLayout";
import { HomePage, LoginPage, NotFoundPage, RegisterPage, ReservationPage } from "./pages";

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
