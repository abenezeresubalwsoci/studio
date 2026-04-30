
"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Copy, Check, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ActivationBannerProps {
  isActive: boolean;
}

export function ActivationBanner({ isActive }: ActivationBannerProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const telebirrNumber = "+251904640569";
  const accountName = "Yezbalem";

  if (isActive) return null;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(telebirrNumber);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Telebirr number copied to clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Alert className="border-accent/30 bg-accent/5 rounded-[32px] p-8 shadow-2xl animate-in zoom-in-95 duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="size-16 rounded-2xl bg-accent flex items-center justify-center text-white shrink-0 shadow-lg shadow-accent/20">
          <Smartphone className="size-8" />
        </div>
        
        <div className="flex-1 space-y-2">
          <AlertTitle className="text-2xl font-black uppercase italic tracking-tighter text-accent">
            Account Activation Required
          </AlertTitle>
          <AlertDescription className="text-lg font-medium text-foreground/80 leading-tight">
            Deposit <span className="font-black text-accent">300 Birr</span> to the Telebirr account below to unlock your referral commissions and enable withdrawals.
          </AlertDescription>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-6 border-2 border-accent/10 flex items-center justify-between shadow-sm">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Account Name</div>
            <div className="text-xl font-black text-primary uppercase italic">{accountName}</div>
          </div>
          <Info className="size-6 text-primary/20" />
        </div>

        <div className="bg-white rounded-2xl p-6 border-2 border-accent flex items-center justify-between shadow-md group">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Telebirr Number</div>
            <div className="text-xl font-black text-accent font-mono tracking-tighter">{telebirrNumber}</div>
          </div>
          <Button 
            size="icon" 
            variant="ghost" 
            className="rounded-xl hover:bg-accent/10 text-accent transition-transform active:scale-90"
            onClick={copyToClipboard}
          >
            {copied ? <Check className="size-6" /> : <Copy className="size-6" />}
          </Button>
        </div>
      </div>
      
      <p className="mt-6 text-[10px] text-center font-black uppercase tracking-widest text-muted-foreground/50">
        Verification typically completes within 2-4 hours after deposit.
      </p>
    </Alert>
  );
}
