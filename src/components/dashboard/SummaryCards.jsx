import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { MapPin, Eye, ShieldCheck, KeyRound } from 'lucide-react';

const StatItem = ({ label, value, total, progressColor }) => (
  <div className="space-y-1">
    <div className="flex justify-between items-baseline">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="font-semibold text-slate-800">
        {value} <span className="text-xs text-slate-500 font-normal">/ {total}</span>
      </p>
    </div>
    <Progress value={(value / total) * 100} className="h-1.5" indicatorClassName={progressColor} />
  </div>
);

export default function SummaryCards({ listings }) {
  const total = listings.length;
  if (total === 0) return null;

  // Location Presence
  const found = listings.filter(l => l.presence_status === 'Found').length;

  // Claim Status
  const claimable = listings.filter(l => ['Not processed', 'Pending Claim', 'Claimed'].includes(l.claim_status)).length;
  const claimed = listings.filter(l => l.claim_status === 'Claimed').length;
  const unprocessed = listings.filter(l => l.claim_status === 'Not processed').length;
  
  // Access Status
  const hasAccess = listings.filter(l => l.access_status === 'Access available').length;
  const needsAccess = listings.filter(l => l.access_status === 'Access Requested').length;

  // Location Match
  const latLongMatch = listings.filter(l => l.location_match_status === 'Lat long matched').length;
  const proximityMatch = listings.filter(l => l.location_match_status === 'Lat long proximity matched').length;
  const unmatched = total - latLongMatch - proximityMatch;

  const summaryData = [
    {
      title: "Location Presence",
      icon: Eye,
      iconColor: "text-blue-600",
      stats: [
        { label: "Total Locations", value: total, total: total, color: "bg-blue-500" },
        { label: "Locations Found", value: found, total: total, color: "bg-blue-500" },
      ]
    },
    {
      title: "Claim Status",
      icon: ShieldCheck,
      iconColor: "text-green-600",
      stats: [
        { label: "Claimable", value: claimable, total: total, color: "bg-green-500" },
        { label: "Claimed", value: claimed, total: claimable, color: "bg-green-500" },
        { label: "Unprocessed", value: unprocessed, total: claimable, color: "bg-red-500" },
      ]
    },
    {
      title: "Access Status",
      icon: KeyRound,
      iconColor: "text-amber-600",
      stats: [
        { label: "Has Access", value: hasAccess, total: total, color: "bg-amber-500" },
        { label: "Needs Access", value: needsAccess, total: total, color: "bg-amber-500" },
      ]
    },
    {
      title: "Location Match",
      icon: MapPin,
      iconColor: "text-purple-600",
      stats: [
        { label: "Exact Match", value: latLongMatch, total: total, color: "bg-purple-500" },
        { label: "Proximity Match", value: proximityMatch, total: total, color: "bg-purple-500" },
        { label: "Unmatched", value: unmatched, total: total, color: "bg-slate-400" },
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {summaryData.map(card => (
        <Card key={card.title} className="shadow-sm border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold text-slate-800">{card.title}</CardTitle>
            <card.icon className={`w-5 h-5 ${card.iconColor}`} />
          </CardHeader>
          <CardContent className="space-y-4">
            {card.stats.map(stat => (
              <StatItem key={stat.label} label={stat.label} value={stat.value} total={stat.total} progressColor={stat.color} />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}