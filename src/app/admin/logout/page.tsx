"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogoutPage() {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/admin/auth", { method: "DELETE" }).then(() => {
      router.push("/admin/login");
    });
  }, [router]);

  return (
    <div className="flex items-center justify-center py-24">
      <p className="text-gray-500">Αποσύνδεση...</p>
    </div>
  );
}
