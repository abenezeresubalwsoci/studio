"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, User, LogOut, HandCoins } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useUser, useAuth } from "@/firebase";
import { useRouter } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const navItems = user ? [
    { label: "DASHBOARD", href: "/", icon: Home },
    { label: "PROFILE", href: "/profile", icon: User },
  ] : [
    { label: "HOME", href: "/", icon: Home },
    { label: "JOIN WAVA", href: "/register", icon: User },
  ];

  const isAdminPath = pathname.startsWith('/admin');
  if (isAdminPath) return null;

  const handleLogout = async () => {
    try {
      await auth.signOut();
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      // Fallback redirect even if signOut fails (e.g. session already expired)
      router.push("/login");
    }
  };

  return (
    <>
      {/* Top Navbar - Desktop & Mobile */}
      <nav className="fixed top-0 left-0 right-0 z-[100] h-20 w-full px-4 md:px-16 flex items-center justify-between bg-white/80 backdrop-blur-xl border-b border-primary/10">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="size-10 md:size-12 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 transition-all group-hover:scale-105">
            <HandCoins className="size-6 md:size-7" />
          </div>
          <span className="text-2xl md:text-3xl font-black font-headline text-primary tracking-tighter uppercase italic">Wava</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-2">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "px-6 py-2.5 text-[10px] font-black tracking-[0.2em] rounded-xl transition-all flex items-center gap-2",
                pathname === item.href 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                  : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
              )}
            >
              <item.icon className="size-4" />
              <span>{item.label}</span>
            </Link>
          ))}
          {user && (
            <Button 
              variant="ghost" 
              onClick={handleLogout}
              className="ml-4 text-destructive hover:bg-destructive/10 rounded-xl font-black text-[10px] tracking-[0.2em] px-6 h-10 uppercase"
            >
              LOGOUT
            </Button>
          )}
        </div>

        {/* Mobile Action (Login) */}
        {!user && (
          <div className="md:hidden">
            <Button size="sm" className="rounded-xl font-black text-[10px] tracking-widest px-6 h-10 shadow-lg shadow-primary/20" asChild>
              <Link href="/login">SIGN IN</Link>
            </Button>
          </div>
        )}
      </nav>

      {/* Mobile Floating Bottom Nav */}
      {user && (
        <div className="md:hidden fixed bottom-6 left-0 right-0 z-[100] px-4 flex justify-center">
          <nav className="bg-white/90 backdrop-blur-2xl border border-white/40 flex items-center justify-around w-full max-w-[400px] h-18 py-3 rounded-[28px] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.2)] ring-1 ring-black/5 animate-in slide-in-from-bottom-8 duration-500">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all relative",
                    isActive ? "text-primary" : "text-muted-foreground/60"
                  )}
                >
                  <div className={cn(
                    "transition-all duration-300 flex items-center justify-center size-10",
                    isActive ? "bg-primary/10 rounded-xl" : ""
                  )}>
                    <item.icon className={cn(
                      "size-6",
                      isActive ? "stroke-[2.5px]" : "stroke-[2px]"
                    )} />
                  </div>
                  <span className={cn(
                    "text-[8px] font-black uppercase tracking-[0.1em] transition-all",
                    isActive ? "opacity-100" : "opacity-0"
                  )}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full text-destructive/60 hover:text-destructive transition-all"
            >
              <div className="flex items-center justify-center size-10">
                <LogOut className="size-6 stroke-[2px]" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-[0.1em] opacity-0">EXIT</span>
            </button>
          </nav>
        </div>
      )}
    </>
  );
}
