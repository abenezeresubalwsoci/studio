
"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, Phone, ShieldCheck, LogOut } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pt-16">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-primary">My Profile</h1>
          <p className="text-muted-foreground">Manage your personal information</p>
        </header>

        <div className="space-y-6">
          <Card className="border-none shadow-md overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-primary/20 to-accent/20" />
            <CardContent className="pt-0 relative">
              <div className="flex flex-col items-center -mt-12 text-center">
                <Avatar className="size-24 border-4 border-white shadow-lg">
                  <AvatarImage src="https://picsum.photos/seed/user1/200" />
                  <AvatarFallback>AB</AvatarFallback>
                </Avatar>
                <div className="mt-4">
                  <h2 className="text-xl font-bold">Abebe Bekele</h2>
                  <p className="text-sm text-muted-foreground flex items-center justify-center gap-1 mt-1">
                    <ShieldCheck className="size-3 text-primary" /> Verified User
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-6">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <User className="size-4 text-muted-foreground" /> Full Name
                    </Label>
                    <Input defaultValue="Abebe Bekele" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Phone className="size-4 text-muted-foreground" /> Phone Number
                    </Label>
                    <Input defaultValue="0911223344" disabled />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Mail className="size-4 text-muted-foreground" /> Email Address
                    </Label>
                    <Input defaultValue="abebe.bekele@example.com" />
                  </div>
                </div>
                <Button className="w-full bg-primary">Save Changes</Button>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/30 border-t mt-6 flex justify-between items-center px-6 py-4">
              <span className="text-xs text-muted-foreground">Joined March 2024</span>
              <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" asChild>
                <Link href="/login" className="flex items-center gap-2">
                  <LogOut className="size-4" /> Sign Out
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
