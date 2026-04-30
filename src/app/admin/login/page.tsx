"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert, Loader2 } from "lucide-react";
import { useUser, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { doc } from "firebase/firestore";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  useEffect(() => {
    // Check if already logged in via local storage
    const isAdminLocal = localStorage.getItem("wava_admin_auth") === "true";
    if (isAdminLocal) {
      router.push("/admin");
    }
  }, [router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Verify hardcoded credentials
    if (username === "abenezer" && password === "abeni123$") {
      // Elevation logic: If a Firebase user is active, grant them the adminRole document
      if (user) {
        const adminRoleRef = doc(db, "adminRoles", user.uid);
        setDocumentNonBlocking(adminRoleRef, {
          id: user.uid,
          role: "admin",
          grantedAt: new Date().toISOString(),
          username: username
        }, { merge: true });
        
        localStorage.setItem("wava_admin_auth", "true");
        toast({
          title: "Access Granted",
          description: "System identity verified. Welcome, Administrator.",
        });
        
        // Short delay to allow Firestore to process the write
        setTimeout(() => {
          router.push("/admin");
        }, 1000);
      } else {
        toast({
          variant: "destructive",
          title: "Authentication Error",
          description: "Please sign in to your regular account before authorizing admin access.",
        });
        setLoading(false);
      }
    } else {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "Invalid administrator credentials.",
      });
      setLoading(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-3xl font-bold mb-4 shadow-lg">
            <ShieldAlert className="size-8" />
          </div>
          <h1 className="text-3xl font-bold text-primary font-headline">Admin Access</h1>
          <p className="text-muted-foreground">Database-backed security protocol active</p>
        </div>

        {!user && (
          <Card className="border-none shadow-xl bg-yellow-50 mb-4">
            <CardContent className="pt-6 text-sm text-yellow-800">
              <strong>Action Required:</strong> You must be logged in to a Wava account to authorize administrative session bridging.
            </CardContent>
          </Card>
        )}

        <Card className="border-none shadow-xl">
          <CardHeader>
            <CardTitle>System Login</CardTitle>
            <CardDescription>Enter administrative credentials to elevate privileges</CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Admin Username</Label>
                <Input 
                  id="username" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username" 
                  required 
                  disabled={!user}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Security Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required 
                  disabled={!user}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-primary" disabled={loading || !user}>
                {loading ? "Verifying Identity..." : "Authorize Access"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}