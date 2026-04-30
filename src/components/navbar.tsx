
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, User, LogOut, HandCoins, Gamepad2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useUser } from "@/firebase";

export function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();

  const navItems = user ? [
    { label: "DASHBOARD", href: "/", icon: Home },
    { label: "GAMING", href: "/#gaming", icon: Gamepad2 },
    { label: "PROFILE", href: "/profile", icon: User },
  ] : [
    { label: "HOME", href: "/", icon: Home },
    { label: "JOIN WAVA", href: "/register", icon: User },
  ];

  const isAdminPath = pathname.startsWith('/admin');
  if (isAdminPath) return null;

  return (
    <>
      {/* Top Navbar - Desktop & Brand Identity */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-24 w-full px-8 md:px-16 flex items-center justify-between bg-white/95 backdrop-blur-3xl border-b border-primary/10 shadow-sm">
        <Link href="/" className="flex items-center gap-4 group">
          <div className="size-14 rounded-[20px] bg-primary flex items-center justify-center text-primary-foreground shadow-2xl shadow-primary/40 transition-all group-hover:scale-110 group-hover:rotate-3">
            <HandCoins className="size-8" />
          </div>
          <span className="text-4xl font-black font-headline text-primary tracking-tighter uppercase italic">Wava</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-4">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "px-10 py-3.5 text-xs font-black tracking-[0.3em] rounded-2xl transition-all flex items-center gap-3",
                pathname === item.href 
                  ? "bg-primary text-primary-foreground shadow-2xl shadow-primary/40 scale-105" 
                  : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
              )}
            >
              <item.icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          ))}
          {user && (
            <Button variant="ghost" size="sm" className="ml-10 text-destructive hover:bg-destructive/10 rounded-2xl font-black text-xs tracking-[0.3em] px-8 h-12" asChild>
              <Link href="/login">LOGOUT</Link>
            </Button>
          )}
        </div>

        {/* Mobile Header Icons (Right side) */}
        {!user && (
          <div className="md:hidden">
            <Button size="sm" className="rounded-2xl font-black text-xs tracking-widest px-8 h-12 shadow-2xl shadow-primary/30" asChild>
              <Link href="/login">SIGN IN</Link>
            </Button>
          </div>
        )}
      </nav>

      {/* Premium Bottom Dock - Mobile Only */}
      {user && (
        <nav className="md:hidden fixed bottom-10 left-1/2 -translate-x-1/2 z-50 bg-white/95 backdrop-blur-3xl border border-white/50 flex items-center justify-around w-[95%] max-w-[500px] h-24 px-4 rounded-[40px] shadow-[0_40px_80px_-20px_rgba(163,126,41,0.5)] ring-1 ring-black/5 animate-in slide-in-from-bottom-10 duration-700">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href === "/#gaming" && pathname === "/");
            
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-2 flex-1 h-full transition-all relative",
                  isActive ? "text-primary" : "text-muted-foreground opacity-40"
                )}
              >
                <div className={cn(
                  "transition-all duration-500 flex items-center justify-center size-14",
                  isActive ? "bg-primary/10 rounded-[20px]" : "rounded-[20px]"
                )}>
                  <item.icon className={cn(
                    "size-8",
                    isActive ? "stroke-[3px]" : "stroke-[2px]"
                  )} />
                </div>
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-[0.2em] transition-all",
                  isActive ? "opacity-100" : "opacity-0"
                )}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute bottom-3 size-1.5 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
