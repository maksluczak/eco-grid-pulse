import { lazy } from "react";

export const HomePage = lazy(() => import("../pages/HomePage"));
export const BookPage = lazy(() => import("../pages/BookPage"));
export const MyReservationsPage = lazy(() => import("../pages/MyReservationsPage"));
export const LoginPage = lazy(() => import("../pages/LoginPage"));
export const RegisterPage = lazy(() => import("../pages/RegisterPage"));
export const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));