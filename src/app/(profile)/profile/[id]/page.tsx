"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useUserStore } from "@/store/user/userStore";
import ProfileForm from "@/components/user/ProfileForm";
import Loader from "@/components/common/Loader";

export default function ProfilePage() {
  const params = useParams();
  const id = params?.id as string | undefined;
  const { user, fetchUser } = useUserStore();
  const [error, setError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchUser(id)
        .catch(() => setError("Failed to load profile"))
        .finally(() => setInitialLoading(false));
    }
  }, [id, fetchUser]);

  if (error) {
    return <p className="text-center mt-10 text-red-500">{error}</p>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-10 bg-gray-50">
      {initialLoading && !user ? Loader() : <ProfileForm />}
    </div>
  );
}
