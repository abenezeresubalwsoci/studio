
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, User, LogOut, Wallet, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useUser } from "@/firebase";

export function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();

  const navItems = user ? [
    { label: "DASHBOARD", href: "/", icon: Home },
    { label: "CASH OUT", href: "/withdrawals", icon: Wallet },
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
      <nav className="fixed top-0 left-0 right-0 z-50 h-20 w-full px-8 md:px-16 flex items-center justify-between bg-white/90 backdrop-blur-2xl border-b border-primary/5 shadow-sm">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="size-11 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-black shadow-xl shadow-primary/30 transition-all group-hover:scale-110 group-hover:rotate-3">
            W
          </div>
          <span className="text-3xl font-black font-headline text-primary tracking-tighter uppercase italic">Wava</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "px-8 py-2.5 text-[10px] font-black tracking-[0.2em] rounded-full transition-all flex items-center gap-2.5",
                pathname === item.href 
                  ? "bg-primary text-primary-foreground shadow-2xl shadow-primary/40 scale-105" 
                  : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
              )}
            >
              <item.icon className="size-4" />
              <span>{item.label}</span>
            </Link>
          ))}
          {user && (
            <Button variant="ghost" size="sm" className="ml-8 text-destructive hover:bg-destructive/10 rounded-full font-black text-[10px] tracking-[0.2em]" asChild>
              <Link href="/login">LOGOUT</Link>
            </Button>
          )}
        </div>

        {/* Mobile Header Icons (Right side) */}
        {!user && (
          <div className="md:hidden">
            <Button size="sm" className="rounded-full font-black text-[10px] tracking-widest px-6 h-10 shadow-lg shadow-primary/20" asChild>
              <Link href="/login">SIGN IN</Link>
            </Button>
          </div>
        )}
      </nav>

      {/* Premium Bottom Dock - Mobile Only */}
      {user && (
        <nav className="md:hidden fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-white/95 backdrop-blur-3xl border border-white/50 flex items-center justify-between w-[90%] max-w-[420px] h-20 px-2 rounded-[32px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] ring-1 ring-black/5 animate-in slide-in-from-bottom-10 duration-700">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const isCenter = item.label === "CASH OUT";
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1.5 flex-1 h-full transition-all relative",
                  isActive ? "text-primary" : "text-muted-foreground opacity-40"
                )}
              >
                <div className={cn(
                  "transition-all duration-500 flex items-center justify-center",
                  isCenter 
                    ? isActive 
                      ? "size-14 bg-primary text-white rounded-2xl -translate-y-6 shadow-2xl shadow-primary/40 ring-4 ring-white" 
                      : "size-14 bg-primary/10 text-primary rounded-2xl -translate-y-2 border-2 border-primary/20"
                    : isActive 
                      ? "size-12 bg-primary/10 rounded-xl" 
                      : "size-12 rounded-xl"
                )}>
                  <item.icon className={cn(
                    isCenter ? "size-7" : "size-6",
                    isActive ? "stroke-[3px]" : "stroke-[2px]"
                  )} />
                </div>
                <span className={cn(
                  "text-[8px] font-black uppercase tracking-[0.2em] transition-all",
                  isCenter && isActive ? "opacity-100 -translate-y-4" : isCenter ? "opacity-0" : "opacity-100"
                )}>
                  {item.label}
                </span>
                {isActive && !isCenter && (
                  <div className="absolute bottom-2 size-1 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
