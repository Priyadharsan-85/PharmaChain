"use client";

import { useMedicines } from "@/hooks/useMedicines";
import { format } from "date-fns";
import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";

export default function MedicinesPage() {
  return (
    <ProtectedRoute>
      <Medicines />
    </ProtectedRoute>
  );
}

function Medicines() {
  const { medicines, loading } = useMedicines();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "genuine" | "counterfeit">("all");

  const filteredMedicines = medicines.filter((med) => {
    const matchesSearch = med.name.toLowerCase().includes(search.toLowerCase()) || 
                          med.tagUID.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || med.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mb-1">Medicines</h1>
          <p className="text-zinc-500">Track all authenticated medicine units.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Search by name or ID..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all shadow-sm"
          />
        </div>
        
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl shadow-sm self-start sm:self-auto">
          {(["all", "genuine", "counterfeit"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg capitalize transition-colors ${
                statusFilter === status 
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-zinc-100 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-zinc-500 uppercase tracking-wider bg-zinc-50/50 dark:bg-zinc-800/50 border-b border-zinc-100 dark:border-zinc-800">
              <tr>
                <th className="px-6 py-4 font-medium">Name & ID</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Last Location</th>
                <th className="px-6 py-4 font-medium">Temperature</th>
                <th className="px-6 py-4 font-medium text-right">Expiry Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600"></div>
                  </td>
                </tr>
              ) : filteredMedicines.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                    No medicines found.
                  </td>
                </tr>
              ) : (
                filteredMedicines.map((med) => (
                  <tr key={med.tagUID} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link href={`/medicine/${med.tagUID}`} className="flex flex-col group-hover:text-teal-600 transition-colors">
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">{med.name}</span>
                        <span className="text-zinc-500 text-xs">{med.tagUID}</span>
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {med.status === 'genuine' ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400 text-xs font-semibold uppercase tracking-wider">
                          Genuine
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400 text-xs font-semibold uppercase tracking-wider">
                          Counterfeit
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-zinc-600 dark:text-zinc-400">
                      {med.lastScan?.location || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`font-medium ${med.lastScan?.temperature < med.minSafeTemp || med.lastScan?.temperature > med.maxSafeTemp ? 'text-red-500' : 'text-zinc-900 dark:text-zinc-100'}`}>
                        {med.lastScan?.temperature ? `${med.lastScan.temperature}°C` : '--'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-zinc-600 dark:text-zinc-400">
                      {med.expiryDate ? format(new Date(med.expiryDate), 'MMM d, yyyy') : '--'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
