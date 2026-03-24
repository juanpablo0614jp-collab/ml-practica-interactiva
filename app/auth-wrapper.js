"use client";
import { AuthProvider } from "@/lib/auth-context";

export default function AuthWrapper({ children }) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
