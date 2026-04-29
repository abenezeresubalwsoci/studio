"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Landmark, User, LogOut, Menu, X } from "lucide-react";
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

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b-0 h-16">
      <div className="container mx-auto flex h-full items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="size-9 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-black shadow-lg shadow-primary/25 transition-transform group-hover:scale-110">W</div>
          <span className="text-2xl font-black font-headline text-primary tracking-tighter">Wava</span>
        </Link>

        {/* Desktop Navigation */}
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

        {/* Mobile Menu Trigger */}
        <button 
          className="md:hidden p-2 text-primary"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 bg-background/95 backdrop-blur-xl z-40 p-4 animate-in slide-in-from-top-4 duration-300">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 p-4 text-lg font-bold rounded-2xl",
                  pathname === item.href ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "bg-white border"
                )}
              >
                <item.icon className="size-5" />
                <span>{item.label}</span>
              </Link>
            ))}
            {user && (
              <Button 
                variant="destructive" 
                size="lg" 
                className="mt-4 rounded-2xl font-bold h-14" 
                asChild
              >
                <Link href="/login">Sign Out</Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}