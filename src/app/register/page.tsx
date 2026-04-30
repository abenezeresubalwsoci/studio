
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, useUser } from "@/firebase";
import { initiateEmailSignUp } from "@/firebase/non-blocking-login";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { doc, getFirestore, serverTimestamp } from "firebase/firestore";
import { UserPlus, Mail, Lock, User, Hash, Loader2, HandCoins } from "lucide-react";

function RegisterForm() {
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const searchParams = useSearchParams();
  const [refcode, setRefcode] = useState(searchParams.get("ref") || "");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();

  useEffect(() => {
    if (user) {
      const db = getFirestore();
      const userRef = doc(db, "users", user.uid);
      
      // Generate a unique 4-digit referral code
      const generatedCode = Math.floor(1000 + Math.random() * 9000).toString();

      setDocumentNonBlocking(userRef, {
        id: user.uid,
        username: fullname,
        email: email,
        referralCode: generatedCode,
        balance: 0,
        isAccountActivated: false,
        isAdmin: false,
        referrerId: refcode || null,
        createdAt: serverTimestamp(),
      }, { merge: true });

      router.push("/");
    }
  }, [user, router, fullname, email, refcode]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    initiateEmailSignUp(auth, email, password);
    setTimeout(() => setLoading(false), 8000);
  };

  return (
    <Card className="border-none shadow-2xl bg-card rounded-3xl overflow-hidden animate-in zoom-in-95 duration-300">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl flex items-center gap-2">
          <UserPlus className="size-5 text-primary" /> Create Account
        </CardTitle>
        <CardDescription>
          Join thousands of earners today
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleRegister}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullname" className="flex items-center gap-2">
              <User className="size-4 text-muted-foreground" /> Full Name
            </Label>
            <Input 
              id="fullname" 
              placeholder="John Doe" 
              className="bg-muted/50 focus:bg-background transition-all"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              required 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="size-4 text-muted-foreground" /> Email Address
            </Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="name@example.com" 
              className="bg-muted/50 focus:bg-background transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="flex items-center gap-2">
              <Lock className="size-4 text-muted-foreground" /> Password
            </Label>
            <Input 
              id="password" 
              type="password" 
              placeholder="Minimum 6 characters"
              className="bg-muted/50 focus:bg-background transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="refcode" className="flex items-center gap-2">
              <Hash className="size-4 text-muted-foreground" /> Referral Code (Optional)
            </Label>
            <Input 
              id="refcode" 
              placeholder="1234" 
              className="bg-muted/50 focus:bg-background transition-all font-mono"
              value={refcode}
              onChange={(e) => setRefcode(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button type="submit" className="w-full h-11 bg-primary font-bold shadow-lg shadow-primary/20 rounded-xl" disabled={loading}>
            {loading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating Account...</>
            ) : "Join the Network"}
          </Button>
          <p className="text-sm text-center text-muted-foreground">
            Already a member?{" "}
            <Link href="/login" className="text-primary font-bold hover:underline">Login here</Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30 hero-gradient">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <Link href="/">
            <div className="inline-flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-3xl font-bold mb-2 shadow-xl shadow-primary/25 transform -rotate-3 transition-transform hover:rotate-0">
              <HandCoins className="size-8" />
            </div>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-primary font-headline">Welcome to Wava</h1>
          <p className="text-muted-foreground">The future of social earning is here</p>
        </div>

        <Suspense fallback={<div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" /></div>}>
          <RegisterForm />
        </Suspense>

        <div className="text-center">
          <p className="text-xs text-muted-foreground/60">
            By joining, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
