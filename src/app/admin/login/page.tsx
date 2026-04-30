
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert, Loader2, ArrowRight } from "lucide-react";
import { useUser, useFirestore, setDocumentNonBlocking, useDoc, useMemoFirebase, useAuth, initiateAnonymousSignIn } from "@/firebase";
import { doc } from "firebase/firestore";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isElevating, setIsElevating] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();

  // Watch for user session to complete elevation if it was pending
  useEffect(() => {
    if (user && isElevating) {
      const roleRef = doc(db, "adminRoles", user.uid);
      setDocumentNonBlocking(roleRef, {
        id: user.uid,
        role: "admin",
        grantedAt: new Date().toISOString(),
        username: "abenezer" // Based on the verified credential
      }, { merge: true });
      
      localStorage.setItem("wava_admin_auth", "true");
      
      toast({
        title: "Access Granted",
        description: "Identity verified. Redirecting to core systems...",
      });
      
      setTimeout(() => {
        router.push("/admin");
      }, 1500);
      
      setIsElevating(false);
      setLoading(false);
    }
  }, [user, isElevating, db, router, toast]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Verify hardcoded credentials
    if (username === "abenezer" && password === "abeni123$") {
      if (user) {
        // User is already logged in, elevate immediately
        const roleRef = doc(db, "adminRoles", user.uid);
        setDocumentNonBlocking(roleRef, {
          id: user.uid,
          role: "admin",
          grantedAt: new Date().toISOString(),
          username: username
        }, { merge: true });
        
        localStorage.setItem("wava_admin_auth", "true");
        toast({
          title: "Access Granted",
          description: "Identity verified. Redirecting to core systems...",
        });
        
        setTimeout(() => {
          router.push("/admin");
        }, 1500);
      } else {
        // Provision an anonymous session so we have a UID to grant roles to
        setIsElevating(true);
        initiateAnonymousSignIn(auth);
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

  if (isUserLoading && !isElevating) {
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
                  disabled={loading}
                  autoComplete="username"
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
                  disabled={loading}
                  autoComplete="current-password"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-primary h-12 font-black uppercase" disabled={loading}>
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    <span>Verifying...</span>
                  </div>
                ) : "Authorize Access"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
