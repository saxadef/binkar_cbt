/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface DashboardWidgetProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  colorClass?: string;
  subValue?: string;
}

export default function DashboardWidget({ title, value, icon, colorClass = "bg-blue-600", subValue }: DashboardWidgetProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between shadow-xs hover:shadow-sm transition">
      <div className="leading-tight space-y-1">
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">// {title}</p>
        <h4 className="text-2xl font-black text-slate-800 tracking-tight">{value}</h4>
        {subValue && (
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{subValue}</p>
        )}
      </div>
      
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${colorClass} shadow-md`}>
        {icon}
      </div>
    </div>
  );
}
