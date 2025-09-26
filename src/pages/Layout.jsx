

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Building2, 
  LayoutDashboard, 
  Upload, 
  MapPin, 
  BarChart3, 
  LogOut
} from "lucide-react";
import { User } from "@/api/entities";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
    active: true,
  },
  {
    title: "Customer Data",
    url: createPageUrl("CustomerData"),
    icon: Upload,
    active: false,
  },
  {
    title: "Location Mapping",
    url: createPageUrl("LocationMapping"),
    icon: MapPin,
    active: false,
  },
  {
    title: "Reports",
    url: createPageUrl("Reports"), 
    icon: BarChart3,
    active: false,
  }
];

const BRANDS = [
  { id: "pnb", name: "P&B Bank", outlets: 2847 },
  { id: "sbi", name: "State Bank of India", outlets: 4521 },
  { id: "hdfc", name: "HDFC Bank", outlets: 3892 },
  { id: "icici", name: "ICICI Bank", outlets: 3456 }
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [showBrandSetup, setShowBrandSetup] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await User.me();
        setUser(userData);
        
        // Load saved brand selection
        const savedBrand = localStorage.getItem('selectedBrand');
        if (savedBrand) {
          setSelectedBrand(JSON.parse(savedBrand));
        } else {
          setShowBrandSetup(true);
        }
      } catch (error) {
        // User not logged in
      }
    };
    loadUser();
  }, []);

  const handleBrandSelection = (brandId) => {
    const brand = BRANDS.find(b => b.id === brandId);
    setSelectedBrand(brand);
    localStorage.setItem('selectedBrand', JSON.stringify(brand));
    localStorage.setItem('authToken', 'authenticated');
    setShowBrandSetup(false);
  };

  const handleLogout = async () => {
    localStorage.removeItem('selectedBrand');
    localStorage.removeItem('authToken');
    setSelectedBrand(null);
    await User.logout();
  };

  // Show brand selection if user is logged in but no brand selected
  if (user && showBrandSetup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              GMB Manager
            </h1>
            <p className="text-slate-600">
              Select your bank brand to continue
            </p>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Bank Brand</label>
            <Select onValueChange={handleBrandSelection}>
              <SelectTrigger>
                <SelectValue placeholder="Choose your bank brand" />
              </SelectTrigger>
              <SelectContent>
                {BRANDS.map((brand) => (
                  <SelectItem key={brand.id} value={brand.id}>
                    <div className="flex items-center justify-between w-full">
                      <span>{brand.name}</span>
                      <span className="text-xs text-slate-500 ml-2">
                        {brand.outlets} outlets
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-50">
        <Sidebar className="border-r border-slate-200 bg-white">
          <SidebarHeader className="border-b border-slate-100 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="font-bold text-slate-900 text-lg">GMB Manager</h2>
                <p className="text-xs text-slate-500">Google My Business</p>
              </div>
            </div>
            
            {selectedBrand && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-900">{selectedBrand.name}</p>
                    <p className="text-xs text-blue-600">Active Brand</p>
                  </div>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    Connected
                  </Badge>
                </div>
              </div>
            )}
          </SidebarHeader>
          
          <SidebarContent className="p-2">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2">
                Navigation
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <TooltipProvider delayDuration={100}>
                    {navigationItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        {item.active ? (
                          <SidebarMenuButton 
                            asChild 
                            className={`hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 rounded-lg mb-1 ${
                              location.pathname === item.url ? 'bg-blue-50 text-blue-700 shadow-sm' : ''
                            }`}
                          >
                            <Link to={item.url} className="flex items-center gap-3 px-3 py-2.5">
                              <item.icon className="w-4 h-4" />
                              <span className="font-medium">{item.title}</span>
                            </Link>
                          </SidebarMenuButton>
                        ) : (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex items-center gap-3 px-3 py-2.5 text-slate-400 cursor-not-allowed">
                                <item.icon className="w-4 h-4" />
                                <span className="font-medium">{item.title}</span>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                              <p>Coming soon</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </SidebarMenuItem>
                    ))}
                  </TooltipProvider>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-slate-100 p-4">
            {user && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                    <span className="text-slate-600 font-medium text-sm">
                      {user.full_name?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 text-sm truncate">
                      {user.full_name || 'User'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="w-full"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white border-b border-slate-200 px-6 py-4 lg:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors duration-200" />
              <h1 className="text-xl font-bold text-slate-900">GMB Manager</h1>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

