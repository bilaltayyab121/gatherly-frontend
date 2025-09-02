// "use client";

// import AuthForm from "@/components/auth/AuthForm";
// import { useSearchParams } from "next/navigation";
// import { Suspense } from "react";

// export default function ResetPasswordPage() {
//   const searchParams = useSearchParams();
//   const token = searchParams.get("token");

//   if (!token) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <p className="text-red-500 font-medium">
//           Invalid or missing reset link.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10">
//       <Suspense fallback={<div>Loading...</div>}>
//         <AuthForm mode="reset" token={token} />
//       </Suspense>
//     </div>
//   );
// }

"use client";

import AuthForm from "@/components/auth/AuthForm";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500 font-medium">
          Invalid or missing reset link.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10">
      <AuthForm mode="reset" token={token} />
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
