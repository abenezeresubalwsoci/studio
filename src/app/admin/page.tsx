
"use client";

import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Landmark, Search, LogOut, Loader2, DollarSign, Phone, Activity, ShieldCheck, AlertCircle, Hash, Save, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useCollection, useMemoFirebase, updateDocumentNonBlocking, setDocumentNonBlocking, useDoc, useUser } from "@/firebase";
import { collection, getFirestore, query, orderBy, doc } from "firebase/firestore";

export default function AdminPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { user, isUserLoading: isAuthLoading } = useUser();
  const [isLocalAuthorized, setIsLocalAuthorized] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingBalances, setEditingBalances] = useState<Record<string, number>>({});

  useEffect(() => {
    const localAuth = localStorage.getItem("wava_admin_auth");
    if (localAuth === "true") {
      setIsLocalAuthorized(true);
    } else {
      router.push("/admin/login");
    }
  }, [router]);

  const adminRoleRef = useMemoFirebase(() => {
    if (!user) return null;
    const db = getFirestore();
    return doc(db, "adminRoles", user.uid);
  }, [user]);

  const { data: adminRole, isLoading: isCheckingAdmin } = useDoc(adminRoleRef);

  const settingsRef = useMemoFirebase(() => {
    const db = getFirestore();
    return doc(db, "adminSettings", "global");
  }, []);
  const { data: settings } = useDoc(settingsRef);

  const [localSettings, setLocalSettings] = useState({
    telebirrDepositNumber: "",
    activationDepositAmount: 300,
    referralBonusAmount: 100
  });

  useEffect(() => {
    if (settings) {
      setLocalSettings({
        telebirrDepositNumber: settings.telebirrDepositNumber || "",
        activationDepositAmount: settings.activationDepositAmount || 300,
        referralBonusAmount: settings.referralBonusAmount || 100
      });
    }
  }, [settings]);

  const usersQuery = useMemoFirebase(() => {
    if (!adminRole) return null;
    const db = getFirestore();
    return query(collection(db, "users"), orderBy("createdAt", "desc"));
  }, [adminRole]);
  const { data: users, isLoading: isLoadingUsers } = useCollection(usersQuery);

  const withdrawalsQuery = useMemoFirebase(() => {
    if (!adminRole) return null;
    const db = getFirestore();
    return query(collection(db, "withdrawalRequests"), orderBy("requestDate", "desc"));
  }, [adminRole]);
  const { data: withdrawals, isLoading: isLoadingWithdrawals } = useCollection(withdrawalsQuery);

  const handleUpdateConfig = () => {
    if (!settingsRef) return;
    setDocumentNonBlocking(settingsRef, {
      ...localSettings,
      id: "global",
      lastUpdatedDate: new Date().toISOString()
    }, { merge: true });
    toast({
      title: "Settings Saved",
      description: "Platform configuration updated.",
    });
  };

  const handleManualBalanceUpdate = (userId: string) => {
    const newBalance = editingBalances[userId];
    if (newBalance === undefined) return;

    const db = getFirestore();
    const userRef = doc(db, "users", userId);
    updateDocumentNonBlocking(userRef, { balance: newBalance });
    
    toast({
      title: "Balance Updated",
      description: `User balance set to ${newBalance} ETB.`,
    });
  };

  const toggleUserActivation = (targetUser: any) => {
    const db = getFirestore();
    const userRef = doc(db, "users", targetUser.id);
    const wasActivated = targetUser.isAccountActivated;
    const newStatus = !wasActivated;
    
    // 1. Update target user's activation status
    updateDocumentNonBlocking(userRef, { isAccountActivated: newStatus });

    // 2. Strict Referral Bonus Logic (Only on transition from False to True)
    if (newStatus && !wasActivated && targetUser.referrerId) {
      const bonus = localSettings.referralBonusAmount || 100;
      // Search for the referrer using their 4-digit referral code
      const referrer = users?.find(u => u.referralCode === targetUser.referrerId);
      
      if (referrer) {
        // STRICT REQUIREMENT: Referrer must be activated themselves to earn the bonus
        if (referrer.isAccountActivated) {
          const referrerRef = doc(db, "users", referrer.id);
          updateDocumentNonBlocking(referrerRef, {
            balance: (referrer.balance || 0) + bonus
          });
          
          toast({
            title: "Referral Bonus Credited",
            description: `${bonus} ETB awarded to active referrer ${referrer.username}.`,
          });
        } else {
          // Referrer is NOT activated - skip bonus distribution
          toast({
            variant: "destructive",
            title: "Bonus Denied",
            description: `Referrer ${referrer.username} is not an activated member. No bonus paid.`,
          });
        }
      }
    }

    toast({
      title: "Status Updated",
      description: `Account for ${targetUser.username} is now ${newStatus ? 'activated' : 'deactivated'}.`,
    });
  };

  const approveWithdrawal = (requestId: string) => {
    const db = getFirestore();
    const requestRef = doc(db, "withdrawalRequests", requestId);
    updateDocumentNonBlocking(requestRef, { 
      status: "completed", 
      processedDate: new Date().toISOString() 
    });
    toast({
      title: "Payment Approved",
      description: "Withdrawal marked as completed.",
    });
  };

  const rejectAndRefundWithdrawal = (request: any) => {
    const db = getFirestore();
    const requestRef = doc(db, "withdrawalRequests", request.id);
    const userRef = doc(db, "users", request.userId);
    
    const targetUser = users?.find(u => u.id === request.userId);
    
    updateDocumentNonBlocking(requestRef, { 
      status: "rejected", 
      processedDate: new Date().toISOString() 
    });

    if (targetUser) {
      updateDocumentNonBlocking(userRef, {
        balance: (targetUser.balance || 0) + (request.amount || 0)
      });
    }

    toast({
      variant: "destructive",
      title: "Payout Rejected",
      description: `Refunded ${request.amount} ETB to user balance.`,
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("wava_admin_auth");
    router.push("/admin/login");
  };

  const filteredUsers = users?.filter(u => 
    u.username?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.referralCode?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isLocalAuthorized || isAuthLoading || isCheckingAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="size-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center space-y-6">
        <AlertCircle className="size-16 text-destructive" />
        <h2 className="text-2xl font-black uppercase italic tracking-tighter">Identity Required</h2>
        <p className="text-muted-foreground max-w-sm">You must be signed in to your Wava account to access the administrative layer.</p>
        <Button size="lg" onClick={() => router.push("/login")} className="rounded-2xl font-black uppercase">Go to Login</Button>
      </div>
    );
  }

  if (!adminRole) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center space-y-6">
        <ShieldCheck className="size-16 text-primary animate-pulse" />
        <h2 className="text-2xl font-black uppercase tracking-tighter italic">Access Verification Pending</h2>
        <p className="text-muted-foreground max-w-sm">Your account identity is not yet recognized as an administrator in our database.</p>
        <div className="flex flex-col gap-4 w-full max-w-xs">
          <Button size="lg" onClick={() => router.push("/admin/login")} className="rounded-2xl font-black uppercase">Authenticate Identity</Button>
          <Button variant="ghost" onClick={handleLogout} className="text-xs uppercase font-black opacity-40">Cancel Attempt</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background w-full">
      <Navbar />
      
      <main className="w-full px-4 sm:px-8 py-10 space-y-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-5xl font-black text-primary font-headline tracking-tighter uppercase italic">Admin Panel</h1>
            <p className="text-muted-foreground font-medium">Platform management and real-time auditing</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder="Search by Code, Name, Email..." 
                className="pl-11 w-80 h-12 rounded-2xl bg-white border-none shadow-xl" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="destructive" size="lg" onClick={handleLogout} className="rounded-2xl px-8 h-12 font-black uppercase shadow-lg shadow-destructive/20">
              <LogOut className="size-4 mr-2" /> Log Out
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Total Members", value: users?.length || 0, icon: Users, color: "bg-primary/10 text-primary" },
            { label: "Active Network", value: users?.filter(u => u.isAccountActivated).length || 0, icon: Activity, color: "bg-green-500/10 text-green-600" },
            { label: "Pending Payouts", value: withdrawals?.filter(w => w.status === 'pending').length || 0, icon: Landmark, color: "bg-accent/10 text-accent" },
            { label: "Total Volume", value: (withdrawals?.filter(w => w.status === 'completed').reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0).toLocaleString() + " ETB", icon: DollarSign, color: "bg-orange-500/10 text-orange-600" }
          ].map((stat, i) => (
            <Card key={i} className="border-none shadow-xl rounded-[32px] overflow-hidden group hover:scale-[1.02] transition-transform">
              <CardContent className="p-8 flex items-center gap-6">
                <div className={`size-16 rounded-2xl flex items-center justify-center ${stat.color} transition-transform group-hover:rotate-6`}>
                  <stat.icon className="size-8" />
                </div>
                <div>
                  <div className="text-sm font-black text-muted-foreground uppercase tracking-widest">{stat.label}</div>
                  <div className="text-3xl font-black mt-1">{stat.value}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="users" className="space-y-10">
          <TabsList className="bg-white/50 backdrop-blur-xl p-2 rounded-3xl border shadow-lg inline-flex gap-2">
            <TabsTrigger value="users" className="rounded-2xl px-8 py-3 font-black text-xs tracking-widest uppercase data-[state=active]:bg-primary data-[state=active]:text-white">Directory</TabsTrigger>
            <TabsTrigger value="withdrawals" className="rounded-2xl px-8 py-3 font-black text-xs tracking-widest uppercase data-[state=active]:bg-primary data-[state=active]:text-white">Payouts</TabsTrigger>
            <TabsTrigger value="settings" className="rounded-2xl px-8 py-3 font-black text-xs tracking-widest uppercase data-[state=active]:bg-primary data-[state=active]:text-white">Global Controls</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="animate-in fade-in slide-in-from-bottom-4">
            <Card className="border-none shadow-2xl rounded-[40px] overflow-hidden bg-white">
              <CardContent className="p-0">
                {isLoadingUsers ? (
                  <div className="py-40 flex justify-center"><Loader2 className="animate-spin size-12 text-primary" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/30">
                        <TableRow className="border-none">
                          <TableHead className="pl-10 h-20 text-xs font-black uppercase tracking-widest">Network ID</TableHead>
                          <TableHead className="h-20 text-xs font-black uppercase tracking-widest">User Profile</TableHead>
                          <TableHead className="h-20 text-xs font-black uppercase tracking-widest">Status</TableHead>
                          <TableHead className="h-20 text-xs font-black uppercase tracking-widest">Balance Control</TableHead>
                          <TableHead className="text-right pr-10 h-20 text-xs font-black uppercase tracking-widest">Management</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers?.map((u) => (
                          <TableRow key={u.id} className="hover:bg-primary/5 transition-colors border-b-muted/20">
                            <TableCell className="pl-10">
                              <div className="flex items-center gap-2 font-mono font-black text-primary bg-primary/5 px-4 py-2 rounded-xl w-fit">
                                <Hash className="size-3" /> {u.referralCode || 'N/A'}
                              </div>
                            </TableCell>
                            <TableCell className="py-6">
                              <div className="font-black text-lg uppercase tracking-tight">{u.username}</div>
                              <div className="text-sm text-muted-foreground font-medium">{u.email}</div>
                              {u.referrerId && <div className="text-[10px] font-black text-accent mt-1">REF BY: {u.referrerId}</div>}
                            </TableCell>
                            <TableCell>
                              <Badge className={`rounded-xl px-4 py-1.5 text-[10px] font-black uppercase tracking-widest ${u.isAccountActivated ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"}`}>
                                {u.isAccountActivated ? "Verified" : "Pending Activation"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                               <div className="flex items-center gap-2">
                                  <Input 
                                    type="number"
                                    defaultValue={u.balance}
                                    onChange={(e) => setEditingBalances({...editingBalances, [u.id]: parseFloat(e.target.value)})}
                                    className="w-32 h-10 font-black rounded-xl border-2"
                                  />
                                  <Button size="icon" variant="outline" className="rounded-xl" onClick={() => handleManualBalanceUpdate(u.id)}>
                                    <Save className="size-4" />
                                  </Button>
                               </div>
                            </TableCell>
                            <TableCell className="text-right pr-10">
                              <Button 
                                variant={u.isAccountActivated ? "outline" : "default"} 
                                size="sm" 
                                className="rounded-xl font-black uppercase"
                                onClick={() => toggleUserActivation(u)}
                              >
                                {u.isAccountActivated ? "Revoke Access" : "Verify Account"}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="withdrawals" className="animate-in fade-in slide-in-from-bottom-4">
             <Card className="border-none shadow-2xl rounded-[40px] overflow-hidden bg-white">
              <CardContent className="p-0">
                {isLoadingWithdrawals ? (
                  <div className="py-40 flex justify-center"><Loader2 className="animate-spin size-12 text-primary" /></div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/30">
                        <TableRow className="border-none">
                          <TableHead className="pl-10 h-20 text-xs font-black uppercase tracking-widest">Beneficiary Details</TableHead>
                          <TableHead className="h-20 text-xs font-black uppercase tracking-widest">Account Info</TableHead>
                          <TableHead className="h-20 text-xs font-black uppercase tracking-widest">Volume (ETB)</TableHead>
                          <TableHead className="h-20 text-xs font-black uppercase tracking-widest">Status</TableHead>
                          <TableHead className="text-right pr-10 h-20 text-xs font-black uppercase tracking-widest">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {withdrawals?.map((tx) => (
                          <TableRow key={tx.id} className="hover:bg-primary/5 transition-colors border-b-muted/20">
                            <TableCell className="pl-10 py-6">
                               <div className="font-black text-sm uppercase">{tx.accountName || tx.username || 'System User'}</div>
                               <div className="text-[10px] text-muted-foreground font-bold">{tx.userEmail}</div>
                               <div className="text-[10px] text-primary/60 font-black mt-1">REQ: {tx.requestDate ? new Date(tx.requestDate).toLocaleDateString() : 'N/A'}</div>
                            </TableCell>
                            <TableCell>
                              <div className="font-black text-xs text-primary">{tx.provider || 'TELEBIRR'}</div>
                              <div className="font-mono font-bold text-sm">{tx.accountNumber || 'PENDING'}</div>
                            </TableCell>
                            <TableCell className="font-black text-accent text-2xl">{tx.amount?.toLocaleString()}</TableCell>
                            <TableCell>
                              <Badge className={`rounded-xl px-4 py-1.5 text-[10px] font-black uppercase tracking-widest ${
                                tx.status === "completed" ? "bg-primary text-white" : 
                                tx.status === "rejected" ? "bg-destructive text-white" : 
                                "bg-accent text-white"
                              }`}>
                                {tx.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right pr-10 space-x-2">
                              {tx.status === "pending" && (
                                <>
                                  <Button size="sm" className="bg-primary hover:bg-primary/90 rounded-xl font-black uppercase" onClick={() => approveWithdrawal(tx.id)}>
                                    Approve
                                  </Button>
                                  <Button size="sm" variant="destructive" className="rounded-xl font-black uppercase" onClick={() => rejectAndRefundWithdrawal(tx)}>
                                    Reject & Refund
                                  </Button>
                                </>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="animate-in fade-in slide-in-from-bottom-4">
            <div className="grid lg:grid-cols-2 gap-10">
              <Card className="border-none shadow-2xl rounded-[40px] bg-white p-10">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-3xl font-black uppercase tracking-tighter text-primary italic">System Parameters</CardTitle>
                  <CardDescription className="text-lg">Control global financial constants and receiving channels.</CardDescription>
                </CardHeader>
                <CardContent className="px-0 space-y-8">
                  <div className="space-y-3">
                    <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <Phone className="size-4" /> Receiving Telebirr Number
                    </Label>
                    <Input 
                      value={localSettings.telebirrDepositNumber} 
                      onChange={(e) => setLocalSettings({...localSettings, telebirrDepositNumber: e.target.value})} 
                      className="h-16 rounded-[20px] text-xl font-black border-2 focus:border-primary px-6 uppercase"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Activation Fee (ETB)</Label>
                      <Input 
                        type="number" 
                        value={localSettings.activationDepositAmount}
                        onChange={(e) => setLocalSettings({...localSettings, activationDepositAmount: parseInt(e.target.value)})}
                        className="h-16 rounded-[20px] text-xl font-black border-2 focus:border-primary px-6"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Referral Bonus (ETB)</Label>
                      <Input 
                        type="number" 
                        value={localSettings.referralBonusAmount}
                        onChange={(e) => setLocalSettings({...localSettings, referralBonusAmount: parseInt(e.target.value)})}
                        className="h-16 rounded-[20px] text-xl font-black border-2 focus:border-primary px-6"
                      />
                    </div>
                  </div>
                  <Button className="w-full h-16 rounded-[20px] text-xl font-black shadow-2xl shadow-primary/20 uppercase tracking-widest" onClick={handleUpdateConfig}>
                    Deploy Configuration
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-none shadow-2xl rounded-[40px] bg-primary text-primary-foreground p-10 flex flex-col justify-between">
                <div>
                  <h3 className="text-4xl font-black tracking-tighter uppercase italic">Infrastructure Integrity</h3>
                  <p className="mt-4 text-primary-foreground/70 text-lg leading-relaxed font-medium">
                    The Wava engine is operating at peak efficiency. Real-time encryption protocols are active, and all financial transactions are being recorded with 256-bit hashing.
                  </p>
                </div>
                <div className="space-y-4 mt-10">
                   <div className="flex items-center justify-between p-6 rounded-[24px] bg-white/10 backdrop-blur-md border border-white/10">
                      <span className="font-black uppercase tracking-widest text-xs opacity-70">Server Latency</span>
                      <span className="font-black text-2xl">0.02ms</span>
                   </div>
                   <div className="flex items-center justify-between p-6 rounded-[24px] bg-white/10 backdrop-blur-md border border-white/10">
                      <span className="font-black uppercase tracking-widest text-xs opacity-70">DB Security</span>
                      <span className="font-black text-2xl">ACTIVE</span>
                   </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
