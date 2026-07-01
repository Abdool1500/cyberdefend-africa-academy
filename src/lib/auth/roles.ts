import type { UserRole } from "@/types/database";

export const ROLE_HOME: Record<UserRole, string> = {
  student: "/dashboard",
  instructor: "/instructor",
  administrator: "/admin",
};

export const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/two-factor"];

export function isProtectedRoute(pathname: string) {
  return (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/instructor") ||
    pathname.startsWith("/admin")
  );
}

export function roleAllowed(pathname: string, role: UserRole) {
  if (pathname.startsWith("/admin")) return role === "administrator";
  if (pathname.startsWith("/instructor")) return role === "instructor" || role === "administrator";
  return true; // /dashboard is open to any authenticated role
}
