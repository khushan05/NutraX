"use client";

import { useAppStore } from "@/stores/app-store";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useState, useEffect } from "react";

export function InstallPWAButton() {
  const { deferredPrompt, setDeferredPrompt } = useAppStore();
  const [isInstalled, setIsInstalled] = useState(false);

  // Check if already installed
  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the native install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);

    // Clear the deferredPrompt
    setDeferredPrompt(null);
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
  };

  if (!deferredPrompt || isInstalled) {
    return null;
  }

  return (
    <Button 
      onClick={handleInstallClick}
      className="w-full h-14 bg-[#7B61FF] hover:bg-[#6a52e6] text-white rounded-2xl font-bold shadow-lg shadow-purple-200 transition-all flex items-center justify-center gap-2"
    >
      <Download size={18} />
      Install NutraX App
    </Button>
  );
}
