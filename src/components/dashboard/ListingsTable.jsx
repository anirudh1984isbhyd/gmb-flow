
import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ExternalLink, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const getClaimStatusBadge = (status) => {
  const configs = {
    "Not processed": "bg-red-100 text-red-800 border-red-200",
    "Pending Claim": "bg-amber-100 text-amber-800 border-amber-200",
    "Claimed": "bg-green-100 text-green-800 border-green-200",
    "Not applicable": "bg-emerald-100 text-emerald-800 border-emerald-200"
  };
  return configs[status] || configs["Not processed"];
};

const getAccessStatusBadge = (status) => {
  const configs = {
    "Unavailable": "bg-slate-100 text-slate-700 border-slate-200",
    "Access Requested": "bg-yellow-100 text-yellow-800 border-yellow-200",
    "Access available": "bg-sky-100 text-sky-800 border-sky-200",
  };
  return configs[status] || configs["Unavailable"];
};

const getLocationMatchBadge = (status, proximityDistance) => {
  const configs = {
    "Not activated": { color: "bg-gray-100 text-gray-700" },
    "Lat long matched": { color: "bg-green-100 text-green-700" },
    "Lat long proximity matched": { color: "bg-blue-100 text-blue-700" }
  };
  
  const config = configs[status] || configs["Not activated"];
  return (
    <div className="flex items-center gap-1">
      <Badge className={config.color}>
        {status}
      </Badge>
      {status === "Lat long proximity matched" && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Info className="w-3 h-3 text-blue-500" />
            </TooltipTrigger>
            <TooltipContent>
              <p>Distance: ~{proximityDistance}m</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  );
};

export default function ListingsTable({ 
  listings, 
  selectedListings, 
  setSelectedListings,
  onUpdateClaimStatus,
  onUpdatePresenceStatus
}) {
  const handleSelectAll = (checked) => {
    setSelectedListings(checked ? listings.map(l => l.id) : []);
  };

  const handleSelectListing = (listingId, checked) => {
    if (checked) {
      setSelectedListings(prev => [...prev, listingId]);
    } else {
      setSelectedListings(prev => prev.filter(id => id !== listingId));
    }
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50 hover:bg-slate-50/90">
            <TableHead className="w-12 px-4">
              <Checkbox
                checked={selectedListings.length === listings.length && listings.length > 0}
                indeterminate={selectedListings.length > 0 && selectedListings.length < listings.length}
                onCheckedChange={handleSelectAll}
              />
            </TableHead>
            <TableHead>System ID</TableHead>
            <TableHead>Listing Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Claim Status</TableHead>
            <TableHead>Access Status</TableHead>
            <TableHead>Presence Status</TableHead>
            <TableHead>Location Match</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {listings.map((listing) => (
            <TableRow key={listing.id} className="hover:bg-slate-50/50">
              <TableCell className="px-4">
                <Checkbox
                  checked={selectedListings.includes(listing.id)}
                  onCheckedChange={(checked) => handleSelectListing(listing.id, checked)}
                />
              </TableCell>
              <TableCell className="font-mono text-xs text-slate-600">
                {listing.system_id}
              </TableCell>
              <TableCell className="font-medium text-slate-800">
                {listing.listing_name}
                <div className="text-xs font-normal text-slate-500">
                  {listing.type} &middot; {listing.state} &middot; {listing.pincode}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  {listing.category}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <a
                    href={listing.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-sm"
                  >
                    View Map <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </TableCell>
              <TableCell>
                <Select
                  value={listing.claim_status}
                  onValueChange={(value) => onUpdateClaimStatus(listing.id, value)}
                >
                  <SelectTrigger className={`w-36 border-0 focus:ring-0 ${getClaimStatusBadge(listing.claim_status)}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Not processed">Not processed</SelectItem>
                    <SelectItem value="Pending Claim">Pending Claim</SelectItem>
                    <SelectItem value="Claimed">Claimed</SelectItem>
                    <SelectItem value="Not applicable">Not applicable</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>
                <Badge className={`${getAccessStatusBadge(listing.access_status)} w-32 justify-center`}>
                  {listing.access_status}
                </Badge>
              </TableCell>
              <TableCell>
                <Select
                  value={listing.presence_status}
                  onValueChange={(value) => onUpdatePresenceStatus(listing.id, value)}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Not visited">Not visited</SelectItem>
                    <SelectItem value="Found">Found</SelectItem>
                    <SelectItem value="Not Found">Not Found</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>
                {getLocationMatchBadge(listing.location_match_status, listing.proximity_distance)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
