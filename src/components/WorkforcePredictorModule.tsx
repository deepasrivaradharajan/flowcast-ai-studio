import React, { useState } from 'react';
import {
  Users,
  AlertCircle,
  Plus,
  Minus,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  PackageCheck,
  Truck,
  ShieldAlert,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { StaffScheduleDay, LocationId } from '../types';

interface WorkforcePredictorModuleProps {
  workforce: StaffScheduleDay[];
  selectedLocation: LocationId;
  onAdjustWorkforce: (
    date: string,
    role: 'warehouse' | 'pickers' | 'drivers',
    delta: number
  ) => void;
}

export const WorkforcePredictorModule: React.FC<WorkforcePredictorModuleProps> = ({
  workforce,
  selectedLocation,
  onAdjustWorkforce,
}) => {
  const [selectedDayId, setSelectedDayId] = useState<string | null>(
    workforce[0] ? workforce[0].id : null
  );

  const selectedDay = workforce.find((w) => w.id === selectedDayId) || workforce[0];

  const totalWeeklyLaborCost = workforce.reduce((sum, w) => sum + w.estimated_labor_cost, 0);
  const totalDeficitCount = workforce.reduce(
    (sum, w) => (w.gap < 0 ? sum + Math.abs(w.gap) : sum),
    0
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Module Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 rounded-lg bg-[#0F6B5C]/10 text-[#0F6B5C]">
              <Users className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Workforce Predictor</h2>
              <p className="text-xs text-gray-500">
                Translating predicted daily order volumes into exact staffing recommendations and gap alerts.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Labor Summary Pills */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg font-bold text-gray-800 flex items-center space-x-1.5">
            <DollarSign className="w-4 h-4 text-[#0F6B5C]" />
            <span>Est. Weekly Labor: ${totalWeeklyLaborCost.toLocaleString()}</span>
          </div>

          <div
            className={`px-3 py-1.5 rounded-lg font-bold border flex items-center space-x-1.5 ${
              totalDeficitCount > 0
                ? 'bg-red-50 border-red-200 text-[#C0392B]'
                : 'bg-green-50 border-green-200 text-green-800'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{totalDeficitCount > 0 ? `${totalDeficitCount} Total Staff Deficit` : 'Fully Staffed'}</span>
          </div>
        </div>
      </div>

      {/* Staffing Bar Chart Comparison */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-gray-900 text-base">Weekly Headcount Comparison</h3>
            <p className="text-xs text-gray-500">
              Scheduled staff (Teal) vs Recommended staff (Amber) derived from forecasted volume.
            </p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={workforce} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
              <XAxis dataKey="day_of_week" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as StaffScheduleDay;
                    return (
                      <div className="bg-gray-900 text-white p-3 rounded-lg text-xs shadow-xl space-y-1">
                        <p className="font-bold border-b border-gray-700 pb-1">
                          {data.day_of_week} ({data.date})
                        </p>
                        <p className="text-gray-300">Predicted Orders: {data.predicted_order_volume}</p>
                        <p className="text-[#38bdf8] font-bold">Scheduled Staff: {data.scheduled_count}</p>
                        <p className="text-[#E8A33D] font-bold">Recommended Staff: {data.recommended_count}</p>
                        <p className={data.gap < 0 ? 'text-[#C0392B] font-bold' : 'text-green-400 font-bold'}>
                          {data.gap_message}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="scheduled_count" fill="#0F6B5C" name="Scheduled Headcount" radius={[4, 4, 0, 0]} />
              <Bar dataKey="recommended_count" fill="#E8A33D" name="Recommended Headcount" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Staffing Gap Callout Row (Prominent Highlight Row) */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
          Weekly Staffing Gap Callout Summary
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
          {workforce.map((w) => {
            const isSelected = selectedDay && selectedDay.id === w.id;
            return (
              <div
                key={w.id}
                onClick={() => setSelectedDayId(w.id)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#0F6B5C] bg-[#0F6B5C]/10 ring-1 ring-[#0F6B5C]'
                    : w.gap_status === 'Deficit'
                    ? 'border-red-200 bg-red-50/60 hover:bg-red-50'
                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-gray-900">
                  <span>{w.day_of_week}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                      w.gap < 0
                        ? 'bg-red-100 text-[#C0392B]'
                        : w.gap > 2
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {w.gap === 0 ? 'Optimal' : w.gap < 0 ? `${w.gap} Staff` : `+${w.gap} Surplus`}
                  </span>
                </div>
                <div className="text-[11px] text-gray-500 mt-1">
                  Vol: <strong className="text-gray-800">{w.predicted_order_volume}</strong>
                </div>
                <div className="text-[10px] text-gray-400 mt-0.5">
                  Sch: {w.scheduled_count} | Rec: {w.recommended_count}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Interactive Shift Adjuster */}
      {selectedDay && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <span className="text-[10px] font-bold text-[#0F6B5C] uppercase tracking-wider">
                Shift Allocation Manager
              </span>
              <h3 className="text-lg font-bold text-gray-900">
                {selectedDay.day_of_week}, {selectedDay.date} — Staffing Details
              </h3>
            </div>
            <div className="text-right">
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  selectedDay.gap < 0
                    ? 'bg-red-100 text-[#C0392B]'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {selectedDay.gap_message}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Role 1: Warehouse Handlers */}
            <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 text-xs flex items-center">
                  <PackageCheck className="w-4 h-4 text-[#0F6B5C] mr-1.5" />
                  Warehouse Handlers
                </span>
                <span className="text-[11px] text-gray-500">Rec: {selectedDay.roles.warehouse.recommended}</span>
              </div>
              <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-gray-200">
                <span className="text-xl font-extrabold text-gray-900">
                  {selectedDay.roles.warehouse.scheduled} <span className="text-xs text-gray-400 font-normal">staff</span>
                </span>
                <div className="flex items-center space-x-1">
                  <button
                    id={`btn-adj-wh-minus-${selectedDay.date}`}
                    onClick={() => onAdjustWorkforce(selectedDay.date, 'warehouse', -1)}
                    className="p-1.5 rounded-md border border-gray-300 hover:bg-gray-100 text-gray-700"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    id={`btn-adj-wh-plus-${selectedDay.date}`}
                    onClick={() => onAdjustWorkforce(selectedDay.date, 'warehouse', 1)}
                    className="p-1.5 rounded-md bg-[#0F6B5C] text-white hover:bg-[#0c574b]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Role 2: Order Pickers & Packlers */}
            <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 text-xs flex items-center">
                  <Users className="w-4 h-4 text-[#E8A33D] mr-1.5" />
                  Order Pickers & Packagers
                </span>
                <span className="text-[11px] text-gray-500">Rec: {selectedDay.roles.pickers.recommended}</span>
              </div>
              <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-gray-200">
                <span className="text-xl font-extrabold text-gray-900">
                  {selectedDay.roles.pickers.scheduled} <span className="text-xs text-gray-400 font-normal">staff</span>
                </span>
                <div className="flex items-center space-x-1">
                  <button
                    id={`btn-adj-pic-minus-${selectedDay.date}`}
                    onClick={() => onAdjustWorkforce(selectedDay.date, 'pickers', -1)}
                    className="p-1.5 rounded-md border border-gray-300 hover:bg-gray-100 text-gray-700"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    id={`btn-adj-pic-plus-${selectedDay.date}`}
                    onClick={() => onAdjustWorkforce(selectedDay.date, 'pickers', 1)}
                    className="p-1.5 rounded-md bg-[#0F6B5C] text-white hover:bg-[#0c574b]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Role 3: Delivery Drivers */}
            <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 text-xs flex items-center">
                  <Truck className="w-4 h-4 text-blue-600 mr-1.5" />
                  Delivery Drivers
                </span>
                <span className="text-[11px] text-gray-500">Rec: {selectedDay.roles.drivers.recommended}</span>
              </div>
              <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-gray-200">
                <span className="text-xl font-extrabold text-gray-900">
                  {selectedDay.roles.drivers.scheduled} <span className="text-xs text-gray-400 font-normal">staff</span>
                </span>
                <div className="flex items-center space-x-1">
                  <button
                    id={`btn-adj-drv-minus-${selectedDay.date}`}
                    onClick={() => onAdjustWorkforce(selectedDay.date, 'drivers', -1)}
                    className="p-1.5 rounded-md border border-gray-300 hover:bg-gray-100 text-gray-700"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    id={`btn-adj-drv-plus-${selectedDay.date}`}
                    onClick={() => onAdjustWorkforce(selectedDay.date, 'drivers', 1)}
                    className="p-1.5 rounded-md bg-[#0F6B5C] text-white hover:bg-[#0c574b]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
