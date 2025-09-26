import React from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

export default function SyncButton({ onSync, isSyncing }) {
  return (
    <Button
      onClick={onSync}
      disabled={isSyncing}
      className="bg-blue-600 hover:bg-blue-700 text-white"
    >
      <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
      {isSyncing ? "Syncing..." : "Sync with Pulse_IQ"}
    </Button>
  );
}