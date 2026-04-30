
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert, Loader2, ArrowRight } from "lucide-react";
import { useUser, useFirestore, setDocumentNonBlocking, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  // Check if current user is already an admin
  const adminRoleRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(db, "adminRoles", user.uid);
  }, [user, db]);
  const { data: adminRole } = useDoc(adminRoleRef);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Verify hardcoded credentials
    if (username === "abenezer" && password === "abeni123$") {
      if (user) {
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
        toast({
          variant: "destructive",
          title: "Session Error",
          description: "Please sign in to your regular Wava account first.",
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

        {adminRole && (
          <Card className="border-none shadow-xl bg-primary text-primary-foreground mb-6">
            <CardContent className="pt-6 flex items-center justify-between">
              <span className="text-sm font-bold">Admin session detected</span>
              <Button variant="secondary" size="sm" onClick={() => router.push("/admin")} className="font-black uppercase">
                Go to Panel <ArrowRight className="ml-2 size-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {!user && (
          <Card className="border-none shadow-xl bg-yellow-50 mb-4">
            <CardContent className="pt-6 text-sm text-yellow-800 font-medium">
              <strong>Action Required:</strong> Please log in to your standard account before authenticating for admin privileges.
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
                  disabled={!user || loading}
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
                  disabled={!user || loading}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-primary h-12 font-black uppercase" disabled={loading || !user}>
                {loading ? "Verifying Identity..." : "Authorize Access"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
