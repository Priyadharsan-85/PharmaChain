"use client";

import { useMedicines } from "@/hooks/useMedicines";
import { Medicine } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceArea } from "recharts";
import { Activity, AlertTriangle, Box, CheckCircle, Clock, Search, Truck } from "lucide-react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );
}

function Dashboard() {
  const { medicines, loading } = useMedicines();

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (medicines.length === 0) {
    return (
      <div className="flex flex-col h-[60vh] items-center justify-center text-center max-w-md mx-auto">
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-teal-100 rounded-full animate-ping opacity-75"></div>
          <div className="relative bg-teal-50 text-teal-600 p-4 rounded-full">
            <Activity className="w-8 h-8" />
          </div>
        </div>
        <h2 className="text-2xl font-semibold mb-2">Listening for scans...</h2>
        <p className="text-zinc-500">
          The dashboard is securely connected to PharmaChain. Waiting for the first RFID scan from an ESP32 device to populate data.
        </p>
      </div>
    );
  }

  // Calculate Stats
  const total = medicines.length;
  const counterfeitCount = medicines.filter(m => m.status === "counterfeit").length;
  // Let's assume 'delivered' if the last checkpoint is 'Pharmacy', else 'in transit'
  const delivered = medicines.filter(m => m.checkpoints?.some(c => c.location.toLowerCase().includes('pharmacy'))).length;
  const inTransit = total - delivered;
  const alerts = medicines.filter(m => {
    return m.status === 'counterfeit' || m.checkpoints?.some(c => c.temperature < m.minSafeTemp || c.temperature > m.maxSafeTemp);
  }).length;
  const expired = medicines.filter(m => new Date(m.expiryDate) < new Date()).length;

  const latestScanMedicine = medicines[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mb-1">Overview</h1>
        <p className="text-zinc-500">Real-time monitoring of the PharmaChain network.</p>
      </div>

      {/* Stat Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard label="Total Monitored" value={total} icon={<Box className="w-4 h-4" />} />
        <StatCard label="In Transit" value={inTransit} icon={<Truck className="w-4 h-4" />} />
        <StatCard label="Delivered" value={delivered} icon={<CheckCircle className="w-4 h-4" />} />
        <StatCard label="Active Alerts" value={alerts} icon={<AlertTriangle className="w-4 h-4" />} valueClass={alerts > 0 ? "text-red-500" : ""} />
        <StatCard label="Expired" value={expired} icon={<Clock className="w-4 h-4" />} valueClass={expired > 0 ? "text-amber-500" : ""} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Scans Feed */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium tracking-tight">Recent Scans</h2>
            <Link href="/medicines" className="text-sm text-teal-600 hover:text-teal-700 font-medium">View all</Link>
          </div>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-zinc-100 dark:border-zinc-800 flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {medicines.slice(0, 5).map((med) => (
                <motion.div
                  key={med.tagUID + (med.lastScan?.timestamp || 0)}
                  initial={{ opacity: 0, y: -20, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, scale: 0.95, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-start justify-between p-3 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                >
                  <Link href={`/medicine/${med.tagUID}`} className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-zinc-900 dark:text-zinc-100 truncate">{med.name}</span>
                      {med.status === 'genuine' ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 text-[10px] font-bold uppercase tracking-wider">Genuine</span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 text-[10px] font-bold uppercase tracking-wider">Counterfeit</span>
                      )}
                    </div>
                    <div className="flex items-center text-xs text-zinc-500 gap-1.5 truncate">
                      <span className="truncate">{med.lastScan?.location || 'Unknown location'}</span>
                      <span>&bull;</span>
                      <span>{med.lastScan?.temperature || '--'}°C</span>
                    </div>
                  </Link>
                  <div className="text-xs text-zinc-400 whitespace-nowrap ml-4">
                    {med.lastScan?.timestamp ? formatDistanceToNow(med.lastScan.timestamp, { addSuffix: true }) : ''}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Live Chart */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-medium tracking-tight">Latest Scan Temperature Profile</h2>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-zinc-100 dark:border-zinc-800 h-[400px] flex flex-col">
            <div className="mb-6 flex justify-between items-start">
              <div>
                <h3 className="font-medium text-zinc-900 dark:text-zinc-100">{latestScanMedicine?.name}</h3>
                <p className="text-sm text-zinc-500">ID: {latestScanMedicine?.tagUID}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {latestScanMedicine?.lastScan?.temperature}°C
                </div>
                <p className="text-xs text-zinc-500">Current Reading</p>
              </div>
            </div>
            
            <div className="flex-1 w-full min-h-0 relative">
              {latestScanMedicine?.checkpoints && latestScanMedicine.checkpoints.length > 0 ? (
                <div className="absolute inset-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={[...latestScanMedicine.checkpoints].sort((a, b) => a.timestamp - b.timestamp)} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                      <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(tick) => {
                      if (!tick) return '';
                      const d = new Date(tick);
                      return `${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
                    }}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#71717a' }}
                    dy={10}
                  />
                  <YAxis 
                    domain={['dataMin - 2', 'dataMax + 2']} 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#71717a' }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                    labelFormatter={(label) => label ? new Date(label as string | number).toLocaleString() : ''}
                  />
                  {/* Safe Range Area */}
                  {latestScanMedicine && (
                     <ReferenceArea 
                      y1={latestScanMedicine.minSafeTemp} 
                      y2={latestScanMedicine.maxSafeTemp} 
                      fill="#10b981" 
                      fillOpacity={0.05} 
                    />
                  )}
                  {/* Danger bounds */}
                  {latestScanMedicine && (
                    <ReferenceArea y1={-50} y2={latestScanMedicine.minSafeTemp} fill="#ef4444" fillOpacity={0.05} />
                  )}
                  {latestScanMedicine && (
                    <ReferenceArea y1={latestScanMedicine.maxSafeTemp} y2={100} fill="#ef4444" fillOpacity={0.05} />
                  )}
                  
                  <Line 
                    type="monotone" 
                    dataKey="temperature" 
                    stroke="#0f766e" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#0f766e', strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: '#0f766e', stroke: '#ccfbf1', strokeWidth: 4 }}
                  />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-zinc-400">
                  No checkpoint data available to display graph.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, valueClass = "" }: { label: string; value: number | string; icon: React.ReactNode, valueClass?: string }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-zinc-100 dark:border-zinc-800 flex flex-col gap-2 relative overflow-hidden group hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.1)] transition-all">
      <div className="text-zinc-400 dark:text-zinc-500 mb-1">
        {icon}
      </div>
      <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className={`text-3xl font-semibold tracking-tight ${valueClass || 'text-zinc-900 dark:text-zinc-50'}`}>
        {value}
      </div>
    </div>
  );
}
