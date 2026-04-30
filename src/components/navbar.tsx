
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Landmark, User, LogOut, Menu, X, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useUser } from "@/firebase";

export function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = user ? [
    { label: "Dashboard", href: "/", icon: Home },
    { label: "Withdrawals", href: "/withdrawals", icon: Landmark },
    { label: "Profile", href: "/profile", icon: User },
  ] : [
    { label: "Home", href: "/", icon: Home },
    { label: "Join", href: "/register", icon: User },
  ];

  const isAdminPath = pathname.startsWith('/admin');
  if (isAdminPath) return null;

  return (
    <>
      {/* Top Navbar - Desktop & Brand Logo */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b-0 h-16 w-full px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="size-9 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-black shadow-lg shadow-primary/25 transition-transform group-hover:scale-110">W</div>
          <span className="text-2xl font-black font-headline text-primary tracking-tighter">Wava</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "px-4 py-2 text-sm font-bold rounded-full transition-all flex items-center gap-2",
                pathname === item.href 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                  : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
              )}
            >
              <item.icon className="size-4" />
              <span>{item.label}</span>
            </Link>
          ))}
          {user && (
            <Button variant="ghost" size="sm" className="ml-4 text-destructive hover:bg-destructive/10 rounded-full font-bold" asChild>
              <Link href="/login">Logout</Link>
            </Button>
          )}
        </div>

        {/* Mobile Header Icons (Right side) */}
        {!user && (
          <div className="md:hidden">
            <Button size="sm" className="rounded-full font-bold" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        )}
      </nav>

      {/* Bottom Navigation Bar - Mobile Only */}
      {user && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t flex items-center justify-around h-20 px-2 pb-safe shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 w-full h-full transition-all",
                pathname === item.href 
                  ? "text-primary" 
                  : "text-muted-foreground opacity-60"
              )}
            >
              <div className={cn(
                "p-2 rounded-2xl transition-all",
                pathname === item.href ? "bg-primary/10" : ""
              )}>
                <item.icon className={cn("size-6", pathname === item.href ? "fill-primary/10" : "")} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
