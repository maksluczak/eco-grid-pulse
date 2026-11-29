import { createBrowserRouter } from "react-router";
import GuestRoute from "../features/auth/GuestRoute";
import ProtectedRoute from "../features/auth/ProtectedRoute";
import MainLayout from "../layouts/MainLayout";
import { BookPage, HomePage, LoginPage, MyReservationsPage, NotFoundPage, RegisterPage } from "./pages";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <MainLayout />,
        children: [
            { index: true, element: <HomePage /> },
            { path: "book", element: <BookPage /> },
            { path: "my-reservations", element: <ProtectedRoute><MyReservationsPage /></ProtectedRoute> },
            { path: "login", element: <GuestRoute><LoginPage /></GuestRoute> },
            { path: "register", element: <GuestRoute><RegisterPage /></GuestRoute> },
            { path: "*", element: <NotFoundPage /> },
        ],
    },
]);
