"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Info, Copy, Check, Smartphone, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface ActivationPopupProps {
  isActive: boolean;
}

export function ActivationPopup({ isActive }: ActivationPopupProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const telebirrNumber = "+251904640569";
  const accountName = "Yezbalem";

  useEffect(() => {
    // Show popup after a short delay if account is not active
    if (!isActive) {
      const timer = setTimeout(() => {
        setOpen(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isActive]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(telebirrNumber);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Telebirr number copied to clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  if (isActive) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md rounded-[40px] border-none shadow-2xl p-0 overflow-hidden bg-background">
        <div className="bg-primary p-8 text-white relative overflow-hidden">
          <Zap className="absolute -right-4 -top-4 size-32 opacity-10 rotate-12" />
          <DialogHeader className="relative z-10">
            <div className="size-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-4">
              <Smartphone className="size-8 text-white" />
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter leading-none">
              Account <br/>Activation
            </DialogTitle>
            <DialogDescription className="text-white/80 font-bold uppercase tracking-widest text-[10px] mt-2">
              Action Required for Verification
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-8 space-y-6">
          <p className="text-lg font-medium text-foreground/80 leading-tight">
            To unlock your referral earnings and enable withdrawals, please deposit <span className="font-black text-primary">300 Birr</span> to the Telebirr account below.
          </p>

          <div className="space-y-4">
            <div className="bg-muted/30 rounded-2xl p-5 flex items-center justify-between border-2 border-transparent">
              <div>
                <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Account Holder</div>
                <div className="text-lg font-black text-primary uppercase italic">{accountName}</div>
              </div>
              <Info className="size-5 text-primary/30" />
            </div>

            <div className="bg-primary/5 rounded-2xl p-5 border-2 border-primary flex items-center justify-between group">
              <div>
                <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Telebirr Number</div>
                <div className="text-xl font-black text-primary font-mono tracking-tighter">{telebirrNumber}</div>
              </div>
              <Button 
                size="icon" 
                variant="ghost" 
                className="rounded-xl hover:bg-primary/10 text-primary transition-transform active:scale-90"
                onClick={copyToClipboard}
              >
                {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
              </Button>
            </div>
          </div>

          <Button 
            className="w-full h-14 rounded-2xl text-lg font-black uppercase italic shadow-xl shadow-primary/20"
            onClick={() => setOpen(false)}
          >
            I UNDERSTAND
          </Button>

          <p className="text-[9px] text-center font-black uppercase tracking-widest text-muted-foreground/40 italic">
            Integrity Check: Verification processed in 2-4 hours.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
