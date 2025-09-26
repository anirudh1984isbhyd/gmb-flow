import React from "react";
import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";

export default function GmbSyncButton({ onSync, isSyncing }) {
  return (
    <Button
      onClick={onSync}
      disabled={isSyncing}
      variant="outline"
      className="border-green-600 text-green-600 hover:bg-green-50 hover:text-green-700"
    >
      <Share2 className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
      {isSyncing ? "Syncing GMB..." : "Sync with GMB"}
    </Button>
  );
}