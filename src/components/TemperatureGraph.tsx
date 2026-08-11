"use client";

import { Checkpoint } from "@/types";
import { format } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine
} from "recharts";

interface TemperatureGraphProps {
  checkpoints: Checkpoint[];
  minSafeTemp: number;
  maxSafeTemp: number;
}

export default function TemperatureGraph({ checkpoints, minSafeTemp, maxSafeTemp }: TemperatureGraphProps) {
  if (!checkpoints || checkpoints.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-800">
        <p className="text-zinc-500">No temperature data available.</p>
      </div>
    );
  }

  // Sort checkpoints chronologically for the graph
  const data = [...checkpoints].sort((a, b) => a.timestamp - b.timestamp).map(cp => ({
    ...cp,
    formattedTime: format(new Date(cp.timestamp), "MMM d, HH:mm")
  }));

  const minTempInData = Math.min(...data.map(d => d.temperature));
  const maxTempInData = Math.max(...data.map(d => d.temperature));
  
  // Calculate reasonable Y-axis domain
  const yMin = Math.floor(Math.min(minSafeTemp - 5, minTempInData - 2));
  const yMax = Math.ceil(Math.max(maxSafeTemp + 5, maxTempInData + 2));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3f3f46" opacity={0.2} />
          <XAxis 
            dataKey="formattedTime" 
            tick={{ fill: '#71717a', fontSize: 12 }}
            tickMargin={10}
            minTickGap={30}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            domain={[yMin, yMax]}
            tick={{ fill: '#71717a', fontSize: 12 }}
            tickMargin={10}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => `${val}°C`}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(24, 24, 27, 0.9)', 
              borderRadius: '8px',
              border: '1px solid rgba(63, 63, 70, 0.4)',
              color: '#fff',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
            itemStyle={{ color: '#14b8a6' }}
            labelStyle={{ color: '#a1a1aa', marginBottom: '4px' }}
          />
          
          {/* Safe Zone Highlighting */}
          <ReferenceArea 
            y1={minSafeTemp} 
            y2={maxSafeTemp} 
            fill="#14b8a6" 
            fillOpacity={0.05} 
          />
          
          <ReferenceLine y={maxSafeTemp} stroke="#ef4444" strokeDasharray="3 3" opacity={0.5} />
          <ReferenceLine y={minSafeTemp} stroke="#ef4444" strokeDasharray="3 3" opacity={0.5} />

          <Line 
            type="monotone" 
            dataKey="temperature" 
            stroke="#14b8a6" 
            strokeWidth={3}
            dot={{ fill: '#14b8a6', strokeWidth: 2, r: 4, stroke: '#fff' }}
            activeDot={{ r: 6, strokeWidth: 0, fill: '#0d9488' }}
            animationDuration={1000}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
