import { lazy } from "react";

export const HomePage = lazy(() => import("../pages/HomePage"));
export const ReservationPage = lazy(() => import("../pages/ReservationPage"));
export const LoginPage = lazy(() => import("../pages/LoginPage"));
export const RegisterPage = lazy(() => import("../pages/RegisterPage"));
export const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));