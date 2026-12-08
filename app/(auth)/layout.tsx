import React from "react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex max-w-screen max-h-dvh items-center justify-center px-6 py-12">
      <div className="w-full">{children}</div>
    </div>
  );
}