"use client";

import Link from "next/link";
import { Activity, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { ConnectionStatus } from "@/components/ConnectionStatus";
import { useRouter } from "next/navigation";

export function Header() {
  const { currentUser } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <header className="sticky top-0 z-10 bg-[var(--background)]/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <Activity className="w-6 h-6 text-teal-600 dark:text-teal-500" />
            <span className="font-semibold text-lg tracking-tight">PharmaChain</span>
          </Link>
          
          {currentUser && (
            <nav className="hidden md:flex gap-6">
              <Link href="/" className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                Dashboard
              </Link>
              <Link href="/medicines" className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                All Medicines
              </Link>
            </nav>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          <ConnectionStatus />
          {currentUser && (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
