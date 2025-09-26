import React from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, MapPin, KeyRound } from "lucide-react";

export default function SyncActions({ 
  onSyncClaim,
  onSyncAccess,
  onSyncLocation, 
  isSyncingClaim,
  isSyncingAccess,
  isSyncingLocation 
}) {
  return (
    <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-lg">
        <Button
          onClick={onSyncClaim}
          disabled={isSyncingClaim}
          variant="ghost"
          size="sm"
          className="flex-1"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isSyncingClaim ? 'animate-spin' : ''}`} />
          {isSyncingClaim ? "Syncing..." : "Sync Claims"}
        </Button>
        
        <Button
          onClick={onSyncAccess}
          disabled={isSyncingAccess}
          variant="ghost"
          size="sm"
          className="flex-1"
        >
          <KeyRound className={`w-4 h-4 mr-2 ${isSyncingAccess ? 'animate-spin' : ''}`} />
          {isSyncingAccess ? "Syncing..." : "Sync Access"}
        </Button>
        
        <Button
          onClick={onSyncLocation}
          disabled={isSyncingLocation}
          variant="ghost"
          size="sm"
          className="flex-1"
        >
          <MapPin className={`w-4 h-4 mr-2 ${isSyncingLocation ? 'animate-spin' : ''}`} />
          {isSyncingLocation ? "Syncing..." : "Sync Matches"}
        </Button>
    </div>
  );
}