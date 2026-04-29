
"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, ShieldCheck, LogOut, Loader2 } from "lucide-react";
import Link from "next/link";
import { useUser, useDoc, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase";
import { getFirestore, doc } from "firebase/firestore";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const [username, setUsername] = useState("");

  const userRef = useMemoFirebase(() => {
    if (!user) return null;
    const db = getFirestore();
    return doc(db, "users", user.uid);
  }, [user]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc(userRef);

  useEffect(() => {
    if (userData) {
      setUsername(userData.username || "");
    }
  }, [userData]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  const handleUpdateProfile = () => {
    if (!userRef) return;
    updateDocumentNonBlocking(userRef, { username });
    toast({
      title: "Profile Updated",
      description: "Your changes have been saved successfully.",
    });
  };

  if (isUserLoading || isUserDataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !userData) return null;

  return (
    <div className="min-h-screen pb-20 md:pb-0 md:pt-16">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <header className="mb-8 text-center md:text-left">
          <h1 className="text-2xl font-bold text-primary">My Profile</h1>
          <p className="text-muted-foreground">Manage your personal information</p>
        </header>

        <div className="space-y-6">
          <Card className="border-none shadow-md overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-primary/20 to-accent/20" />
            <CardContent className="pt-0 relative">
              <div className="flex flex-col items-center -mt-12 text-center">
                <Avatar className="size-24 border-4 border-white shadow-lg bg-white">
                  <AvatarImage src={`https://picsum.photos/seed/${user.uid}/200`} />
                  <AvatarFallback>{(userData.username || "U").substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="mt-4">
                  <h2 className="text-xl font-bold">{userData.username}</h2>
                  <p className="text-sm text-muted-foreground flex items-center justify-center gap-1 mt-1">
                    <ShieldCheck className={`size-3 ${userData.isAccountActivated ? "text-primary" : "text-muted-foreground"}`} /> 
                    {userData.isAccountActivated ? "Verified Account" : "Unverified Account"}
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-6">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <User className="size-4 text-muted-foreground" /> Display Name
                    </Label>
                    <Input 
                      value={username} 
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Mail className="size-4 text-muted-foreground" /> Email Address
                    </Label>
                    <Input value={userData.email || ""} disabled />
                    <p className="text-[10px] text-muted-foreground">Contact support to change your primary email.</p>
                  </div>
                </div>
                <Button className="w-full bg-primary" onClick={handleUpdateProfile}>Save Changes</Button>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/30 border-t mt-6 flex justify-between items-center px-6 py-4">
              <span className="text-xs text-muted-foreground">
                Joined {userData.createdAt ? new Date(userData.createdAt).toLocaleDateString() : 'Recently'}
              </span>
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
