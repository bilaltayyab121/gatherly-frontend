// "use client";

// import { Suspense, useEffect } from "react";
// import { useRouter, useSearchParams } from "next/navigation";
// import { useAuthStore } from "@/store/auth/authStore";
// import AuthForm from "@/components/auth/AuthForm";

// export default function AuthPage() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const mode = searchParams.get("mode") || "login";
//   const { user, refreshAccessToken } = useAuthStore();

//   useEffect(() => {
//     const protectRoute = async () => {
//       if (user) {
//         await refreshAccessToken();
//         router.push("/");
//       }
//     };
//     protectRoute();
//   }, [user, refreshAccessToken, router]);

//   return (
//     <div className="min-h-screen flex items-center justify-center py-10">
//       <div className="w-full max-w-md">
//         <Suspense fallback={<div>Loading...</div>}>
//           <AuthForm mode={mode} />
//         </Suspense>
//       </div>
//     </div>
//   );
// }

"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth/authStore";
import AuthForm from "@/components/auth/AuthForm";
import { useSearchParams } from "next/navigation";

function AuthPageContent() {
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

  return <AuthForm mode={mode} />;
}

export default function AuthPage() {
  return (
    <div className="min-h-screen flex items-center justify-center py-10">
      <div className="w-full max-w-md">
        <Suspense>
          <AuthPageContent />
        </Suspense>
      </div>
    </div>
  );
}
