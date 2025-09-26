
import React, { useState, useEffect } from "react";
import { GMBListing, ActivityLog } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  RefreshCw, 
  Download, 
  Building2
} from "lucide-react";

import SummaryCards from "../components/dashboard/SummaryCards";
import ListingsTable from "../components/dashboard/ListingsTable";
import BulkActions from "../components/dashboard/BulkActions";
import SyncActions from "../components/dashboard/SyncActions";

export default function Dashboard() {
  const [listings, setListings] = useState([]);
  const [selectedListings, setSelectedListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncingClaim, setIsSyncingClaim] = useState(false);
  const [isSyncingAccess, setIsSyncingAccess] = useState(false);
  const [isSyncingLocation, setIsSyncingLocation] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const initializePage = async () => {
      try {
        const userData = await User.me();
        setUser(userData);
        setIsAuthenticated(true);
        
        const savedBrand = localStorage.getItem('selectedBrand');
        if (savedBrand) {
          setSelectedBrand(JSON.parse(savedBrand));
          await loadListings();
        } else {
          setIsLoading(false);
        }
      } catch (error) {
        setIsLoading(false);
      }
    };
    
    initializePage();
  }, []);

  const loadListings = async () => {
    setIsLoading(true);
    try {
      const data = await GMBListing.list("-updated_date");
      setListings(data);
    } catch (error) {
      console.error("Error loading listings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const logActivity = async (action, details, listingId = null) => {
    try {
      await ActivityLog.create({
        action,
        details,
        listing_id: listingId,
        user_email: user?.email,
        brand: selectedBrand?.name
      });
    } catch (error) {
      console.error("Error logging activity:", error);
    }
  };

  const handleSyncClaimStatus = async () => {
    setIsSyncingClaim(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const allListings = await GMBListing.list();
      const updates = allListings.reduce((acc, listing) => {
        let shouldUpdate = false;
        let updateData = {};
        
        // Simulate random claim status updates from backend
        if (listing.claim_status === "Not processed" && Math.random() > 0.7) {
          // Changed to always set to "Pending Claim" for "Not processed"
          updateData.claim_status = "Pending Claim";
          shouldUpdate = true;
        }
        
        if (listing.claim_status === "Pending Claim" && Math.random() > 0.6) {
          updateData.claim_status = "Claimed";
          shouldUpdate = true;
        }

        if (shouldUpdate) {
          acc.push(GMBListing.update(listing.id, updateData));
        }
        return acc;
      }, []);

      await Promise.all(updates);
      await logActivity("Sync", "Synchronized claim statuses from backend");
      await loadListings();
    } catch (error) {
      console.error("Claim sync error:", error);
    } finally {
      setIsSyncingClaim(false);
    }
  };
  
  const handleSyncAccessStatus = async () => {
    setIsSyncingAccess(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const allListings = await GMBListing.list();
      const updates = allListings.reduce((acc, listing) => {
        let shouldUpdate = false;
        let updateData = {};
        
        // Simulate access status updates from backend
        if (listing.access_status === "Access Requested" && Math.random() > 0.5) {
          updateData.access_status = "Access available";
          shouldUpdate = true;
        }

        if (shouldUpdate) {
          acc.push(GMBListing.update(listing.id, updateData));
        }
        return acc;
      }, []);

      await Promise.all(updates);
      await logActivity("Sync", "Synchronized access statuses from backend");
      await loadListings();
    } catch (error) {
      console.error("Access sync error:", error);
    } finally {
      setIsSyncingAccess(false);
    }
  };

  const handleSyncLocationStatus = async () => {
    setIsSyncingLocation(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1800));
      
      const allListings = await GMBListing.list();
      const updates = allListings.reduce((acc, listing) => {
        let shouldUpdate = false;
        let updateData = {};
        
        // Simulate location matching from backend
        if (listing.location_match_status === "Not activated" && Math.random() > 0.4) {
          const rand = Math.random();
          if (rand > 0.7) {
            updateData.location_match_status = "Lat long matched";
          } else if (rand > 0.4) {
            updateData.location_match_status = "Lat long proximity matched";
            updateData.proximity_distance = Math.floor(Math.random() * 100) + 20;
          }
          shouldUpdate = true;
        }

        if (shouldUpdate) {
          acc.push(GMBListing.update(listing.id, updateData));
        }
        return acc;
      }, []);

      await Promise.all(updates);
      await logActivity("Sync", "Synchronized location match statuses from backend");
      await loadListings();
    } catch (error) {
      console.error("Location sync error:", error);
    } finally {
      setIsSyncingLocation(false);
    }
  };

  const handleUpdateClaimStatus = async (listingId, newStatus) => {
    const listing = listings.find(l => l.id === listingId);
    const updateData = { claim_status: newStatus };
    if (newStatus === "Pending Claim") {
      updateData.access_status = "Access Requested";
    }
    await GMBListing.update(listingId, updateData);
    await logActivity("Manual Update", `Updated claim status to ${newStatus} for ${listing.listing_name}`, listing.system_id);
    await loadListings();
  };

  const handleUpdatePresenceStatus = async (listingId, newStatus) => {
    const listing = listings.find(l => l.id === listingId);
    await GMBListing.update(listingId, { presence_status: newStatus });
    await logActivity("Presence Update", `Updated presence status to ${newStatus} for ${listing.listing_name}`, listing.system_id);
    await loadListings();
  };

  const exportTicketCSV = () => {
    const pendingClaimListings = listings.filter(l => 
      selectedListings.includes(l.id) && l.claim_status === "Pending Claim"
    );
    
    if (pendingClaimListings.length === 0) {
      alert("No pending claim listings selected");
      return;
    }

    const csvContent = [
      ["System ID", "Listing Name", "Type", "Category", "Address", "State", "Pincode", "Latitude", "Longitude"].join(','),
      ...pendingClaimListings.map(listing => [
        listing.system_id,
        `"${listing.listing_name}"`,
        listing.type,
        listing.category,
        `"${listing.address || ''}"`,
        listing.state,
        listing.pincode,
        listing.latitude,
        listing.longitude
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gmb_pending_claims_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isAuthenticated || !selectedBrand) {
    return (
      <div className="p-8 text-center">
        <div className="max-w-md mx-auto">
          <Building2 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Welcome to GMB Manager
          </h2>
          <p className="text-slate-600">
            Please login and select a bank brand to start managing your Google My Business listings.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 rounded-lg"></div>
            ))}
          </div>
          <div className="h-96 bg-slate-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-slate-50 min-h-screen">
      <div className="max-w-screen-xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              GMB Listings Dashboard
            </h1>
            <p className="text-slate-600 mt-1">
              Manage your Google My Business listings for {selectedBrand?.name}
            </p>
          </div>
          
          <SyncActions
            onSyncClaim={handleSyncClaimStatus}
            onSyncAccess={handleSyncAccessStatus}
            onSyncLocation={handleSyncLocationStatus}
            isSyncingClaim={isSyncingClaim}
            isSyncingAccess={isSyncingAccess}
            isSyncingLocation={isSyncingLocation}
          />
        </div>

        <SummaryCards listings={listings} />

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <Card className="shadow-sm border-slate-200 bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl font-semibold">
                  All Listings ({listings.length})
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={exportTicketCSV}
                    disabled={selectedListings.length === 0}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={loadListings}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ListingsTable
                  listings={listings}
                  selectedListings={selectedListings}
                  setSelectedListings={setSelectedListings}
                  onUpdateClaimStatus={handleUpdateClaimStatus}
                  onUpdatePresenceStatus={handleUpdatePresenceStatus}
                />
              </CardContent>
            </Card>
          </div>

          <div className="lg:w-80">
            <BulkActions
              selectedCount={selectedListings.length}
              onExportCSV={exportTicketCSV}
              onClearSelection={() => setSelectedListings([])}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
