
"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, ShieldCheck, LogOut, Loader2, Hash, AlertCircle } from "lucide-react";
import { useUser, useDoc, useMemoFirebase, updateDocumentNonBlocking, useAuth } from "@/firebase";
import { getFirestore, doc } from "firebase/firestore";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [username, setUsername] = useState("");

  const userRef = useMemoFirebase(() => {
    if (!user) return null;
    const db = getFirestore();
    return doc(db, "users", user.uid);
  }, [user?.uid]);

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

  const handleLogout = async () => {
    await auth.signOut();
    router.push("/login");
  };

  if (isUserLoading || (user && isUserDataLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="size-12 animate-spin text-primary" />
          <p className="text-xs font-black uppercase tracking-[0.2em] text-primary/40">Synchronizing Identity...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (!userData) {
    return (
      <div className="min-h-screen bg-background pt-24">
        <Navbar />
        <main className="max-w-xl mx-auto px-4 flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
          <div className="size-20 rounded-3xl bg-destructive/10 flex items-center justify-center text-destructive">
            <AlertCircle className="size-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-black uppercase italic tracking-tighter">Profile Not Found</h1>
            <p className="text-muted-foreground font-medium">We couldn't synchronize your network identity. This might happen if your account setup is incomplete.</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="rounded-xl font-black uppercase px-8">
            Return to Login
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-32">
      <Navbar />
      
      <main className="max-w-xl mx-auto px-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-black text-primary font-headline uppercase italic tracking-tighter">IDENTITY</h1>
          <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Manage your network profile</p>
        </header>

        <Card className="border-none shadow-2xl rounded-[40px] overflow-hidden bg-white">
          <div className="h-32 bg-gradient-to-br from-primary to-accent/40" />
          <CardContent className="pt-0 relative px-6 md:px-10">
            <div className="flex flex-col items-center -mt-16 text-center">
              <Avatar className="size-32 border-8 border-white shadow-2xl bg-white">
                <AvatarImage src={`https://picsum.photos/seed/${user.uid}/400`} />
                <AvatarFallback className="text-3xl font-black bg-primary/10 text-primary">
                  {(userData.username || "U").substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="mt-6 space-y-1">
                <h2 className="text-3xl font-black uppercase italic tracking-tight">{userData.username}</h2>
                <div className="flex items-center justify-center gap-2">
                  <ShieldCheck className={cn("size-4", userData.isAccountActivated ? "text-primary" : "text-muted-foreground/40")} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    {userData.isAccountActivated ? "Verified Partner" : "Pending Verification"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-12 space-y-6 pb-6">
              <div className="p-6 rounded-[24px] bg-primary/5 border-2 border-primary/10 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Network ID</div>
                  <div className="text-2xl font-black text-primary font-mono tracking-tighter">{userData.referralCode || "N/A"}</div>
                </div>
                <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Hash className="size-6 text-primary" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Display Name</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input 
                      value={username} 
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter name"
                      className="h-12 pl-12 rounded-2xl border-2 border-muted bg-muted/20 focus:bg-white focus:border-primary font-bold"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Email Channel</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input 
                      value={userData.email || ""} 
                      disabled 
                      className="h-12 pl-12 rounded-2xl border-2 border-muted bg-muted/10 font-bold opacity-60"
                    />
                  </div>
                </div>
              </div>
              <Button className="w-full h-14 rounded-2xl bg-primary text-xl font-black uppercase italic shadow-xl shadow-primary/20" onClick={handleUpdateProfile}>
                Update Profile
              </Button>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/30 border-t flex justify-between items-center px-10 py-6">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
              Joined: {userData.createdAt ? new Date(userData.createdAt).toLocaleDateString() : 'Active'}
            </span>
            <Button 
              variant="ghost" 
              onClick={handleLogout}
              className="text-destructive hover:bg-destructive/10 rounded-xl font-black text-[10px] tracking-widest uppercase flex items-center gap-2"
            >
              <LogOut className="size-4" /> Sign Out
            </Button>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
