"use client";

import { useRouter } from "next/navigation";
import { Login } from "../components/login";

export default function App() {
  const router = useRouter();

  const handleLogin = () => {
    // later you can store token/cookie here
    router.push("/dashboard"); // or any page
  };

  return <Login onLogin={handleLogin} />;
}
