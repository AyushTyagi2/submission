"use client";

import { useRouter } from "next/navigation";
import { Login } from "./components/login";
export default function Page() {
  const router = useRouter();

  const handleLogin = (user: {
    role: "student" | "instructor" | "admin";
    uniqueId: string;
  }) => {
    switch (user.role) {
      case "student":
        router.push(`/students/${user.uniqueId}`);
        break;
      case "instructor":
        router.push(`/instructors/${user.uniqueId}`);
        break;
      case "admin":
        router.push(`/admin`);
        break;
    }
  };

  return <Login onLogin={handleLogin} />;
}
