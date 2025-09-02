"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/auth/authStore";
import AuthForm from "@/components/auth/AuthForm";

export default function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") || "login";
  const { user, refreshAccessToken } = useAuthStore();

  useEffect(() => {
    const protectRoute = async () => {
      if (user) {
        await refreshAccessToken();
        router.push("/");
      }
    };
    protectRoute();
  }, [user, refreshAccessToken, router]);

  return (
    <div className="min-h-screen flex items-center justify-center py-10">
      <div className="w-full max-w-md">
        <AuthForm mode={mode} />
      </div>
    </div>
  );
}
