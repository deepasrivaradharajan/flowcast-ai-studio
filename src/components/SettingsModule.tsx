import React, { useState } from 'react';
import {
  Settings,
  Database,
  Cpu,
  RefreshCw,
  CheckCircle,
  Code,
  Layers,
  Server,
  Zap,
} from 'lucide-react';

interface SettingsModuleProps {
  onResetSeed: () => Promise<void>;
  isRefreshing: boolean;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  onResetSeed,
  isRefreshing,
}) => {
  const [resetDone, setResetDone] = useState(false);

  const handleResetClick = async () => {
    await onResetSeed();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-center space-x-2">
          <span className="p-2 rounded-lg bg-[#0F6B5C]/10 text-[#0F6B5C]">
            <Settings className="w-6 h-6" />
          </span>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Engine & Settings</h2>
            <p className="text-xs text-gray-500">
              FlowCast platform configuration, REST API endpoints, and sample database controls.
            </p>
          </div>
        </div>
      </div>

      {/* Database & Seed Controls */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-[#0F6B5C]" />
            <div>
              <h3 className="font-bold text-gray-900 text-sm">Sample Database & Order History Seed</h3>
              <p className="text-xs text-gray-500">
                Resets the database and populates 45 days of realistic sample order history.
              </p>
            </div>
          </div>
          <button
            id="btn-settings-reset-seed"
            onClick={handleResetClick}
            disabled={isRefreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-[#0F6B5C] hover:bg-[#0c574b] text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Re-seeding...' : 'Reset Sample Order History'}</span>
          </button>
        </div>

        {resetDone && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-800 rounded-lg text-xs font-bold flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span>Database successfully re-seeded with 45 days of fresh historical orders!</span>
          </div>
        )}
      </div>

      {/* REST API Endpoints Specification */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center space-x-2 border-b border-gray-100 pb-3">
          <Server className="w-5 h-5 text-[#0F6B5C]" />
          <div>
            <h3 className="font-bold text-gray-900 text-sm">FlowCast REST API Routes</h3>
            <p className="text-xs text-gray-500">Provided by the Express backend (`server.ts`)</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {[
            {
              method: 'GET',
              path: '/api/forecast?days=14&location=Central Hub',
              desc: 'Returns predicted order volume and confidence bounds over N days.',
            },
            {
              method: 'GET',
              path: '/api/stock?location=Central Hub',
              desc: 'Returns product list with computed depletion date and reorder alerts.',
            },
            {
              method: 'GET',
              path: '/api/workforce?week=<date>',
              desc: 'Returns daily staffing recommendations, gaps, and role breakdowns.',
            },
            {
              method: 'GET',
              path: '/api/fleet?location=Central Hub',
              desc: 'Returns route capacity loads, overload warnings, and stops.',
            },
            {
              method: 'POST',
              path: '/api/orders',
              desc: 'Logs new orders to feed fresh historical data into the forecast model.',
            },
            {
              method: 'POST',
              path: '/api/simulate-demand',
              desc: 'Triggers promo/demand surge multipliers to demonstrate ripple effects.',
            },
          ].map((api, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
              <div className="flex items-center justify-between font-mono font-bold">
                <span className="text-[#0F6B5C]">{api.path}</span>
                <span className="px-2 py-0.5 rounded bg-gray-200 text-gray-800 text-[10px]">
                  {api.method}
                </span>
              </div>
              <p className="text-gray-500 text-[11px]">{api.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Schema Models Breakdown */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center space-x-2 border-b border-gray-100 pb-3">
          <Layers className="w-5 h-5 text-[#0F6B5C]" />
          <div>
            <h3 className="font-bold text-gray-900 text-sm">FlowCast Core Data Schema</h3>
            <p className="text-xs text-gray-500">Relational & TypeScript interfaces</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-gray-700">
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <span className="font-bold text-gray-900 block mb-1">Product</span>
            <code className="text-[10px] text-gray-600 block leading-tight">
              id, sku, name, category, current_stock, reorder_threshold, unit_cost, daily_avg_demand, supplier_lead_time_days
            </code>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <span className="font-bold text-gray-900 block mb-1">DemandForecast</span>
            <code className="text-[10px] text-gray-600 block leading-tight">
              id, date, day_of_week, predicted_order_volume, confidence_lower, confidence_upper, demand_factor
            </code>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <span className="font-bold text-gray-900 block mb-1">Route & StaffSchedule</span>
            <code className="text-[10px] text-gray-600 block leading-tight">
              Route: vehicle_id, capacity_units, current_load_units, stops | Staff: scheduled_count, recommended_count, gap
            </code>
          </div>
        </div>
      </div>
    </div>
  );
};
