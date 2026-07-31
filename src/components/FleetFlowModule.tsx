import React, { useState } from 'react';
import {
  Truck,
  AlertTriangle,
  MapPin,
  CheckCircle,
  Navigation,
  Package,
  User,
  ShieldAlert,
  ArrowRight,
  Maximize2,
  RefreshCcw,
} from 'lucide-react';
import { RouteItem, LocationId } from '../types';

interface FleetFlowModuleProps {
  routes: RouteItem[];
  selectedLocation: LocationId;
  onRerouteFleet: (routeId: string, targetCap?: number, newVehicle?: string) => void;
}

export const FleetFlowModule: React.FC<FleetFlowModuleProps> = ({
  routes,
  selectedLocation,
  onRerouteFleet,
}) => {
  const [selectedRouteId, setSelectedRouteId] = useState<string>(
    routes[0] ? routes[0].id : 'rt-1'
  );
  const [isRerouteModalOpen, setIsRerouteModalOpen] = useState(false);
  const [targetCapInput, setTargetCapInput] = useState<number>(450);
  const [targetVehicleInput, setTargetVehicleInput] = useState<string>('10T Heavy Freight Truck');

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];

  const handleOpenReroute = (r: RouteItem) => {
    setSelectedRouteId(r.id);
    setTargetCapInput(r.capacity_units + 150);
    setIsRerouteModalOpen(true);
  };

  const handleConfirmReroute = async () => {
    if (!selectedRoute) return;
    await onRerouteFleet(selectedRoute.id, targetCapInput, targetVehicleInput);
    setIsRerouteModalOpen(false);
  };

  const overloadedCount = routes.filter((r) => r.status === 'Overloaded').length;
  const avgLoadPct = Math.round(
    routes.reduce((acc, r) => acc + r.current_load_pct, 0) / Math.max(1, routes.length)
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Module Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 rounded-lg bg-[#0F6B5C]/10 text-[#0F6B5C]">
              <Truck className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Fleet Flow View</h2>
              <p className="text-xs text-gray-500">
                Route load projections and capacity warning indicators driven by predicted order volume.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Fleet Summary Pills */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="bg-white border border-gray-200 px-3 py-1.5 rounded-lg font-bold text-gray-800 flex items-center space-x-1.5">
            <Navigation className="w-4 h-4 text-[#0F6B5C]" />
            <span>Avg Fleet Load: {avgLoadPct}%</span>
          </div>

          <div
            className={`px-3 py-1.5 rounded-lg font-bold border flex items-center space-x-1.5 ${
              overloadedCount > 0
                ? 'bg-red-50 border-red-200 text-[#C0392B]'
                : 'bg-green-50 border-green-200 text-green-800'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{overloadedCount > 0 ? `${overloadedCount} Routes Overloaded!` : 'Fleet Balanced'}</span>
          </div>
        </div>
      </div>

      {/* Routes & Map Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Route List & Capacity Warnings */}
        <div className="space-y-3 lg:col-span-1">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Active Delivery Routes</h3>

          {routes.map((r) => {
            const isSelected = selectedRoute && selectedRoute.id === r.id;
            return (
              <div
                key={r.id}
                onClick={() => setSelectedRouteId(r.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all shadow-xs ${
                  isSelected
                    ? 'border-[#0F6B5C] bg-[#0F6B5C]/5 ring-1 ring-[#0F6B5C]'
                    : r.status === 'Overloaded'
                    ? 'border-red-200 bg-red-50/50 hover:bg-red-50'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-xs line-clamp-1">{r.name}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      r.status === 'Overloaded'
                        ? 'bg-red-100 text-[#C0392B]'
                        : r.status === 'Near Capacity'
                        ? 'bg-[#E8A33D]/20 text-[#9e620d]'
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {r.current_load_pct}% Capacity
                  </span>
                </div>

                <div className="text-[11px] text-gray-500 mt-1 flex items-center justify-between">
                  <span>
                    Vehicle: <strong className="text-gray-800">{r.vehicle_type}</strong> ({r.vehicle_id})
                  </span>
                  <span>{r.stops_count} stops</span>
                </div>

                {/* Progress Bar Gauge */}
                <div className="w-full bg-gray-200 h-2 rounded-full mt-2.5 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      r.status === 'Overloaded'
                        ? 'bg-[#C0392B]'
                        : r.status === 'Near Capacity'
                        ? 'bg-[#E8A33D]'
                        : 'bg-[#0F6B5C]'
                    }`}
                    style={{ width: `${Math.min(100, r.current_load_pct)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-gray-400 mt-1.5">
                  <span>
                    Load: {r.current_load_units} / {r.capacity_units} units
                  </span>
                  <span>Driver: {r.driver_name}</span>
                </div>

                {/* Warning Callout + Reroute Trigger */}
                {r.warning_message && (
                  <div className="mt-2.5 p-2 rounded bg-red-100/80 border border-red-200 text-[#C0392B] text-[11px] flex items-center justify-between">
                    <span className="font-semibold">{r.warning_message}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenReroute(r);
                      }}
                      className="px-2 py-0.5 bg-[#C0392B] text-white rounded font-bold hover:bg-red-800 text-[10px] transition-colors"
                    >
                      Reroute
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Route Map & Stops Visualizer */}
        {selectedRoute && (
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-[#0F6B5C] uppercase tracking-wider">
                    Route Map & Stops Flow
                  </span>
                  <h3 className="text-base font-bold text-gray-900">{selectedRoute.name}</h3>
                  <p className="text-xs text-gray-500">
                    Assigned Vehicle: {selectedRoute.vehicle_type} ({selectedRoute.vehicle_id}) • Driver: {selectedRoute.driver_name}
                  </p>
                </div>
                <button
                  onClick={() => handleOpenReroute(selectedRoute)}
                  className="px-3.5 py-1.5 bg-[#0F6B5C] text-white font-semibold text-xs rounded-lg hover:bg-[#0c574b] transition-colors"
                >
                  Adjust Route Capacity
                </button>
              </div>

              {/* Simulated Map Canvas */}
              <div className="mt-4 h-56 bg-gray-900 rounded-xl relative overflow-hidden flex items-center justify-center border border-gray-800">
                {/* SVG Route Line Map */}
                <svg className="absolute inset-0 w-full h-full opacity-40">
                  <path
                    d="M 50 150 Q 180 40 320 120 T 550 80"
                    fill="none"
                    stroke="#0F6B5C"
                    strokeWidth="4"
                    strokeDasharray="6 6"
                  />
                </svg>

                <div className="relative z-10 w-full px-8 flex items-center justify-between">
                  {selectedRoute.stops.map((stop, idx) => (
                    <div key={stop.id} className="flex flex-col items-center group">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs text-white shadow-lg border-2 ${
                          stop.status === 'Delivered'
                            ? 'bg-green-600 border-green-400'
                            : stop.status === 'In Transit'
                            ? 'bg-[#E8A33D] border-amber-300 animate-pulse'
                            : 'bg-[#0F6B5C] border-teal-300'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <div className="mt-2 bg-gray-800/90 text-white p-2 rounded text-center text-[10px] border border-gray-700 shadow-md">
                        <p className="font-bold text-gray-100">{stop.name}</p>
                        <p className="text-gray-400">{stop.packages} pkgs</p>
                        <span
                          className={`text-[9px] font-bold ${
                            stop.status === 'Delivered'
                              ? 'text-green-400'
                              : stop.status === 'In Transit'
                              ? 'text-amber-400'
                              : 'text-teal-300'
                          }`}
                        >
                          {stop.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed Stops Table */}
              <div className="mt-4">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Manifest Delivery Stops</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedRoute.stops.map((s, idx) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 text-xs border border-gray-100"
                    >
                      <div className="flex items-center space-x-2.5">
                        <span className="w-5 h-5 rounded-full bg-gray-200 text-gray-700 font-bold flex items-center justify-center text-[10px]">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-bold text-gray-900">{s.name}</p>
                          <p className="text-[10px] text-gray-400">{s.address}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-800">{s.packages} Packages</p>
                        <span
                          className={`text-[10px] font-semibold ${
                            s.status === 'Delivered'
                              ? 'text-green-700'
                              : s.status === 'In Transit'
                              ? 'text-[#E8A33D]'
                              : 'text-[#0F6B5C]'
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 text-[11px] text-gray-500">
              💡 Fleet Flow automatically flags routes that exceed vehicle volume limits during peak demand days.
            </div>
          </div>
        )}
      </div>

      {/* Reroute & Capacity Upgrade Modal */}
      {isRerouteModalOpen && selectedRoute && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 border border-gray-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-[#0F6B5C] uppercase tracking-wider">Fleet Balancing</span>
                <h3 className="text-lg font-bold text-gray-900">Reroute & Upgrade Vehicle</h3>
              </div>
              <button
                onClick={() => setIsRerouteModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-600">
              Increase route capacity or assign a larger vehicle to handle forecasted order overload on{' '}
              <strong>{selectedRoute.name}</strong>.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-700 font-bold mb-1">Target Vehicle Type</label>
                <select
                  value={targetVehicleInput}
                  onChange={(e) => setTargetVehicleInput(e.target.value)}
                  className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold text-gray-900"
                >
                  <option value="10T Heavy Freight Truck">10T Heavy Freight Truck (550 Units)</option>
                  <option value="12T Double-Axle Liner">12T Double-Axle Liner (700 Units)</option>
                  <option value="Electric Freight Fleet V3">Electric Freight Fleet V3 (450 Units)</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-bold mb-1">Max Capacity Units</label>
                <input
                  type="number"
                  value={targetCapInput}
                  onChange={(e) => setTargetCapInput(Number(e.target.value))}
                  className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold text-gray-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-gray-100">
              <button
                onClick={() => setIsRerouteModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReroute}
                className="px-4 py-2 bg-[#0F6B5C] text-white rounded-lg text-xs font-semibold hover:bg-[#0c574b]"
              >
                Apply Reroute & Upgrade
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
