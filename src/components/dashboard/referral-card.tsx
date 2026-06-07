
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ReferralCardProps {
  referralCount: number;
  referralCode: string;
}

export function ReferralCard({ referralCount, referralCode }: ReferralCardProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  // Updated domain to the correct Netlify URL
  const referralLink = `https://wavaet.netlify.app/register?ref=${referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Referral link copied to clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="shadow-md">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">Referral Status</CardTitle>
        <Users className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="text-2xl font-bold">{referralCount}</div>
          <p className="text-xs text-muted-foreground">Successful referrals</p>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold">Your Referral Link</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 truncate rounded-md border bg-muted px-3 py-2 text-xs font-mono">
              {referralLink}
            </div>
            <Button size="icon" variant="outline" className="size-9 shrink-0" onClick={copyToClipboard}>
              {copied ? <Check className="size-4 text-green-500" /> : <Copy className="size-4" />}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
