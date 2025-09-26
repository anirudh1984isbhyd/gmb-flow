import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Download, X } from "lucide-react";

export default function BulkActions({ 
  selectedCount, 
  onExportCSV,
  onClearSelection 
}) {
  return (
    <Card className="shadow-sm border-slate-200">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">
          Bulk Actions
        </CardTitle>
        <p className="text-sm text-slate-600">
          {selectedCount} listing{selectedCount !== 1 ? 's' : ''} selected
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-slate-500 text-center px-4">
          Individual actions are available on each listing row. Use this panel for bulk exports.
        </p>
        
        <Separator />
        
        <Button
          variant="outline"
          className="w-full"
          onClick={onExportCSV}
          disabled={selectedCount === 0}
        >
          <Download className="w-4 h-4 mr-2" />
          Export CSV for Tickets
        </Button>
        
        {selectedCount > 0 && (
          <Button
            variant="ghost"
            className="w-full text-slate-500"
            onClick={onClearSelection}
          >
            <X className="w-4 h-4 mr-2" />
            Clear Selection
          </Button>
        )}
      </CardContent>
    </Card>
  );
}