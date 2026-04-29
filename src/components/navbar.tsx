
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Landmark, User, ShieldCheck, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Navbar({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Withdrawals", href: "/withdrawals", icon: Landmark },
    { label: "Profile", href: "/profile", icon: User },
  ];

  if (isAdmin) {
    navItems.push({ label: "Admin", href: "/admin", icon: ShieldCheck });
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/80 backdrop-blur-md md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="hidden md:flex items-center gap-2">
          <div className="size-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">W</div>
          <span className="text-xl font-headline font-bold text-primary">Wava</span>
        </Link>

        <div className="flex w-full md:w-auto items-center justify-around md:gap-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col md:flex-row items-center gap-1 md:gap-2 px-3 py-2 text-xs md:text-sm font-medium transition-colors hover:text-primary",
                pathname === item.href ? "text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          ))}
          <Button variant="ghost" size="icon" className="md:hidden" asChild>
             <Link href="/login"><LogOut className="size-5" /></Link>
          </Button>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/login">Logout</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}
