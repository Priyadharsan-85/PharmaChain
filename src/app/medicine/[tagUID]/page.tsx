"use client";

import { useMedicines } from "@/hooks/useMedicines";
import { format, differenceInDays } from "date-fns";
import { AlertTriangle, ArrowLeft, Calendar, Info, MapPin, Package, Thermometer } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { use } from "react";
import TemperatureGraph from "@/components/TemperatureGraph";

function formatDateSafe(dateVal: any, fmt: string) {
  if (!dateVal) return 'Unknown';
  const d = new Date(dateVal);
  return isNaN(d.getTime()) ? 'Unknown' : format(d, fmt);
}

export default function MedicineDetailPage(props: { params: Promise<{ tagUID: string }> }) {
  const params = use(props.params);
  const { medicines, loading } = useMedicines();
  
  const medicine = medicines.find(m => m.tagUID === params.tagUID);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (!medicine) {
    return (
      <div className="flex flex-col h-[60vh] items-center justify-center text-center max-w-md mx-auto">
        <div className="bg-zinc-100 text-zinc-400 p-4 rounded-full mb-4">
          <Package className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-semibold mb-2">Medicine not found</h2>
        <p className="text-zinc-500 mb-6">We couldn't find a record with that ID.</p>
        <Link href="/medicines" className="text-teal-600 hover:text-teal-700 font-medium flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Medicines
        </Link>
      </div>
    );
  }

  const expDate = medicine.expiryDate ? new Date(medicine.expiryDate) : null;
  const isValidExp = expDate && !isNaN(expDate.getTime());
  const daysToExpiry = isValidExp ? differenceInDays(expDate, new Date()) : 0;
  const expiryPercent = isValidExp ? Math.max(0, Math.min(100, (daysToExpiry / 365) * 100)) : 0;
  const isExpired = isValidExp && daysToExpiry < 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 text-zinc-500">
        <Link href="/medicines" className="hover:text-zinc-900 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <span>Medicine Details</span>
      </div>

      {/* Header Profile */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-zinc-100 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mb-1">{medicine.name}</h1>
            <p className="text-zinc-500 flex items-center gap-2">
              UID: <span className="font-mono text-zinc-900 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-sm">{medicine.tagUID}</span>
            </p>
          </div>
          <div className="self-start">
            {medicine.status === 'genuine' ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 text-sm font-bold uppercase tracking-wider">
                ✓ Genuine
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 text-sm font-bold uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" /> Counterfeit
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-zinc-100 dark:border-zinc-800">
          <div>
            <div className="text-sm text-zinc-500 mb-1 flex items-center gap-1.5"><Info className="w-4 h-4" /> Batch</div>
            <div className="font-medium text-zinc-900 dark:text-zinc-100">{medicine.batch}</div>
          </div>
          <div>
            <div className="text-sm text-zinc-500 mb-1 flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Manufactured</div>
            <div className="font-medium text-zinc-900 dark:text-zinc-100">{formatDateSafe(medicine.manufactureDate, 'MMM d, yyyy')}</div>
          </div>
          <div>
            <div className="text-sm text-zinc-500 mb-1 flex items-center gap-1.5"><Thermometer className="w-4 h-4" /> Safe Range</div>
            <div className="font-medium text-zinc-900 dark:text-zinc-100">{medicine.minSafeTemp}°C - {medicine.maxSafeTemp}°C</div>
          </div>
          <div>
            <div className="text-sm text-zinc-500 mb-1 flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Current Loc</div>
            <div className="font-medium text-zinc-900 dark:text-zinc-100">{medicine.lastScan?.location || 'Unknown'}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-8">
          {/* Temperature Graph */}
          <div className="space-y-4">
            <h2 className="text-xl font-medium tracking-tight">Temperature History</h2>
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-zinc-100 dark:border-zinc-800">
              <TemperatureGraph 
                checkpoints={medicine.checkpoints} 
                minSafeTemp={medicine.minSafeTemp} 
                maxSafeTemp={medicine.maxSafeTemp} 
              />
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-4">
            <h2 className="text-xl font-medium tracking-tight">Supply Chain Journey</h2>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-zinc-100 dark:border-zinc-800">
            {(!medicine.checkpoints || medicine.checkpoints.length === 0) ? (
              <p className="text-zinc-500 italic">No checkpoints recorded yet.</p>
            ) : (
              <div className="relative border-l-2 border-zinc-200 dark:border-zinc-700 ml-4 space-y-8 pb-4">
                {[...medicine.checkpoints].reverse().map((checkpoint, idx) => {
                  const isOutlier = checkpoint.temperature < medicine.minSafeTemp || checkpoint.temperature > medicine.maxSafeTemp;
                  return (
                    <div key={idx} className="relative pl-8">
                      {/* Timeline Node */}
                      <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white dark:border-zinc-900 shadow-sm ${
                        isOutlier ? 'bg-red-500' : 'bg-teal-500'
                      }`}></div>
                      
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-1">
                        <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">{checkpoint.location}</h3>
                        <span className="text-sm text-zinc-400 font-medium">
                          {formatDateSafe(checkpoint.timestamp, 'MMM d, h:mm a')}
                        </span>
                      </div>
                      
                      <div className="inline-flex items-center gap-2 mt-1 px-2.5 py-1 rounded bg-zinc-50 dark:bg-zinc-800/50">
                        <Thermometer className={`w-4 h-4 ${isOutlier ? 'text-red-500' : 'text-zinc-500'}`} />
                        <span className={`font-medium ${isOutlier ? 'text-red-500' : 'text-zinc-700 dark:text-zinc-300'}`}>
                          {checkpoint.temperature}°C
                        </span>
                        {isOutlier && (
                          <span className="text-xs text-red-500 ml-1 bg-red-50 dark:bg-red-500/10 px-1.5 rounded uppercase font-semibold">Alert</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        </div>

        {/* Expiry Widget */}
        <div className="md:col-span-1 space-y-4">
          <h2 className="text-xl font-medium tracking-tight">Status & Expiry</h2>
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-zinc-100 dark:border-zinc-800">
            
            <div className="mb-2 flex justify-between text-sm font-medium">
              <span className="text-zinc-500">Expiry Countdown</span>
              <span className={isExpired ? "text-red-500" : "text-zinc-900 dark:text-zinc-100"}>
                {isValidExp ? (isExpired ? "Expired" : `${daysToExpiry} days`) : 'Unknown'}
              </span>
            </div>
            
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2.5 mb-6 overflow-hidden">
              <div 
                className={`h-2.5 rounded-full ${isExpired ? 'bg-red-500' : (expiryPercent < 20 ? 'bg-amber-500' : 'bg-teal-500')}`} 
                style={{ width: `${isExpired ? 100 : Math.max(5, expiryPercent)}%` }}
              ></div>
            </div>
            
            <div className="text-sm text-zinc-500">
              Expires on <span className="font-medium text-zinc-900 dark:text-zinc-100">{formatDateSafe(medicine.expiryDate, 'MMMM d, yyyy')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}