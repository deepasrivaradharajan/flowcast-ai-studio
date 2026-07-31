import React from 'react';
import {
  TrendingUp,
  PackageX,
  Users,
  Truck,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Zap,
  ShoppingBag,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  UnifiedSummary,
  DemandForecastDay,
  Product,
  StaffScheduleDay,
  RouteItem,
  ActiveTab,
} from '../types';

interface UnifiedDashboardProps {
  summary: UnifiedSummary | null;
  forecast: DemandForecastDay[];
  products: Product[];
  workforce: StaffScheduleDay[];
  routes: RouteItem[];
  setActiveTab: (tab: ActiveTab) => void;
  onOpenSimulationModal: () => void;
  onOpenLogOrderModal: () => void;
}

export const UnifiedDashboard: React.FC<UnifiedDashboardProps> = ({
  summary,
  forecast,
  products,
  workforce,
  routes,
  setActiveTab,
  onOpenSimulationModal,
  onOpenLogOrderModal,
}) => {
  if (!summary) {
    return (
      <div className="p-8 text-center text-gray-500 animate-pulse">
        Loading FlowCast Unified Operations Engine...
      </div>
    );
  }

  // Filter top at-risk stock items
  const urgentProducts = products
    .filter((p) => p.reorder_status === 'Critical Stockout' || p.reorder_status === 'Reorder Soon')
    .slice(0, 4);

  // Filter workforce deficit days
  const deficitDays = workforce.filter((w) => w.gap_status === 'Deficit');

  // Filter fleet route warnings
  const alertRoutes = routes.filter((r) => r.status === 'Overloaded' || r.status === 'Near Capacity');

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Heading & Ripple Effect Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Unified Operations Dashboard</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Connecting restocking, staffing, and fleet capacity off <strong className="text-[#0F6B5C]">ONE shared demand forecast</strong>.
          </p>
        </div>

        {summary.active_simulation?.active ? (
          <div className="bg-[#E8A33D]/10 border border-[#E8A33D] rounded-xl p-3 flex items-center space-x-3 text-xs text-[#825411]">
            <Zap className="w-5 h-5 text-[#E8A33D] flex-shrink-0 animate-bounce" />
            <div>
              <p className="font-bold text-[#9e620d]">Active Simulation: {summary.active_simulation.eventName}</p>
              <p className="text-[11px] text-[#825411]">
                Volume scaled by {Math.round((summary.active_simulation.multiplier - 1) * 100)}%. All 3 modules recalculated.
              </p>
            </div>
            <button
              onClick={onOpenSimulationModal}
              className="px-2.5 py-1 bg-[#E8A33D] text-white font-semibold rounded hover:bg-[#d49230] transition-colors text-[11px]"
            >
              Adjust
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-3">
            <button
              onClick={onOpenLogOrderModal}
              className="flex items-center space-x-2 px-3.5 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-lg shadow-sm transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-[#0F6B5C]" />
              <span>Simulate Real Order</span>
            </button>
            <button
              onClick={onOpenSimulationModal}
              className="flex items-center space-x-2 px-3.5 py-2 bg-[#0F6B5C] text-white text-xs font-semibold rounded-lg shadow-sm hover:bg-[#0c574b] transition-colors"
            >
              <Zap className="w-4 h-4" />
              <span>Test Demand Surge</span>
            </button>
          </div>
        )}
      </div>

      {/* 4 Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Shared Demand Forecast */}
        <div
          id="card-summary-demand"
          onClick={() => setActiveTab('forecast')}
          className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">7-Day Demand Forecast</span>
            <div className="w-8 h-8 rounded-lg bg-[#0F6B5C]/10 text-[#0F6B5C] flex items-center justify-center group-hover:scale-105 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-gray-900 tracking-tight">
              {summary.total_predicted_orders_7d.toLocaleString()}
            </span>
            <span className="text-xs text-gray-500">orders</span>
          </div>
          <div className="mt-2 flex items-center text-xs text-[#0F6B5C] font-semibold">
            <span>+{summary.forecast_trend_pct}% projected growth</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Card 2: Smart Stock Alert */}
        <div
          id="card-summary-stock"
          onClick={() => setActiveTab('stock')}
          className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Stock Reorder Risk</span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform ${
                summary.stockouts_risk_count > 0 ? 'bg-[#E8A33D]/10 text-[#E8A33D]' : 'bg-green-100 text-green-700'
              }`}
            >
              <PackageX className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span
              className={`text-2xl font-extrabold tracking-tight ${
                summary.stockouts_risk_count > 0 ? 'text-[#E8A33D]' : 'text-gray-900'
              }`}
            >
              {summary.stockouts_risk_count} SKUs
            </span>
            <span className="text-xs text-gray-500">need restock</span>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <span>${summary.total_reorder_value.toLocaleString()} est. reorder cost</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-[#E8A33D]" />
          </div>
        </div>

        {/* Card 3: Workforce Gap */}
        <div
          id="card-summary-workforce"
          onClick={() => setActiveTab('workforce')}
          className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Staffing Deficit</span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform ${
                summary.total_staffing_gap > 0 ? 'bg-red-100 text-[#C0392B]' : 'bg-green-100 text-green-700'
              }`}
            >
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span
              className={`text-2xl font-extrabold tracking-tight ${
                summary.total_staffing_gap > 0 ? 'text-[#C0392B]' : 'text-gray-900'
              }`}
            >
              {summary.total_staffing_gap > 0 ? `-${summary.total_staffing_gap} staff` : 'Fully Staffed'}
            </span>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <span>{summary.staffing_deficit_days_count} days with labor gap</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-[#C0392B]" />
          </div>
        </div>

        {/* Card 4: Fleet Capacity */}
        <div
          id="card-summary-fleet"
          onClick={() => setActiveTab('fleet')}
          className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Fleet Route Load</span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform ${
                summary.routes_overloaded_count > 0 ? 'bg-red-100 text-[#C0392B]' : 'bg-[#0F6B5C]/10 text-[#0F6B5C]'
              }`}
            >
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-gray-900 tracking-tight">
              {summary.fleet_avg_capacity_pct}%
            </span>
            <span className="text-xs text-gray-500">avg capacity</span>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <span className={summary.routes_overloaded_count > 0 ? 'text-[#C0392B] font-semibold' : 'text-gray-500'}>
              {summary.routes_overloaded_count > 0
                ? `${summary.routes_overloaded_count} route overloaded!`
                : 'All routes optimal'}
            </span>
            <ArrowRight className="w-3.5 h-3.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-[#0F6B5C]" />
          </div>
        </div>
      </div>

      {/* Main Feature Chart: Demand Forecast Engine Overview */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center">
              <TrendingUp className="w-5 h-5 text-[#0F6B5C] mr-2" />
              Shared Demand Forecast Engine
            </h3>
            <p className="text-xs text-gray-500">
              Historical baseline orders (grey) & predicted volume with 95% confidence band (teal)
            </p>
          </div>
          <button
            onClick={() => setActiveTab('forecast')}
            className="text-xs font-semibold text-[#0F6B5C] hover:underline flex items-center"
          >
            Open Full Engine & Models <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecast} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0F6B5C" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0F6B5C" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorUpper" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E8A33D" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#E8A33D" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
              <XAxis dataKey="day_of_week" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as DemandForecastDay;
                    return (
                      <div className="bg-gray-900 text-white p-3 rounded-lg text-xs shadow-lg space-y-1">
                        <p className="font-bold border-b border-gray-700 pb-1">
                          {data.date} ({data.day_of_week})
                        </p>
                        <p className="text-gray-300">Factor: {data.demand_factor}</p>
                        <p className="text-[#38bdf8] font-semibold">
                          Predicted Volume: {data.predicted_order_volume} orders
                        </p>
                        <p className="text-gray-400 text-[10px]">
                          Range: {data.confidence_lower} – {data.confidence_upper}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="confidence_upper"
                stroke="#E8A33D"
                strokeWidth={1}
                strokeDasharray="2 2"
                fill="url(#colorUpper)"
                name="Confidence Upper"
              />
              <Area
                type="monotone"
                dataKey="predicted_order_volume"
                stroke="#0F6B5C"
                strokeWidth={3}
                fill="url(#colorForecast)"
                name="Predicted Orders"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3 Interconnected Module Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Module 1: Smart Stock Panel Highlight */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-sm flex items-center">
                <PackageX className="w-4 h-4 text-[#E8A33D] mr-2" />
                Inventory Depletion Alert
              </h3>
              <button
                onClick={() => setActiveTab('stock')}
                className="text-xs font-semibold text-[#0F6B5C] hover:underline"
              >
                View Stock Table
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {urgentProducts.length > 0 ? (
                urgentProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <p className="text-xs font-bold text-gray-900 line-clamp-1">{p.name}</p>
                      <p className="text-[11px] text-gray-500">
                        {p.sku} • Stock: <span className="font-semibold text-gray-800">{p.current_stock}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          p.reorder_status === 'Critical Stockout'
                            ? 'bg-red-100 text-[#C0392B]'
                            : 'bg-[#E8A33D]/20 text-[#9e620d]'
                        }`}
                      >
                        Depletes in {p.days_until_depletion}d
                      </span>
                      <p className="text-[10px] text-gray-400 mt-0.5">{p.predicted_depletion_date}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-gray-500 flex items-center justify-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  <span>All SKUs have healthy stock levels.</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 mt-4 text-[11px] text-gray-500">
            💡 Derived automatically from forecasted daily consumption rate.
          </div>
        </div>

        {/* Module 2: Workforce Staffing Gap Callout */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-sm flex items-center">
                <Users className="w-4 h-4 text-[#C0392B] mr-2" />
                Staffing Needs & Gap Callouts
              </h3>
              <button
                onClick={() => setActiveTab('workforce')}
                className="text-xs font-semibold text-[#0F6B5C] hover:underline"
              >
                View Staffing
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {deficitDays.length > 0 ? (
                deficitDays.map((w) => (
                  <div
                    key={w.id}
                    className="p-2.5 rounded-lg border border-red-200 bg-red-50/50 flex items-start space-x-3"
                  >
                    <AlertTriangle className="w-4 h-4 text-[#C0392B] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-gray-900">
                        {w.day_of_week} ({w.date})
                      </p>
                      <p className="text-[11px] text-[#C0392B] font-semibold">{w.gap_message}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        Predicted volume: {w.predicted_order_volume} | Scheduled: {w.scheduled_count} staff
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-gray-500 flex items-center justify-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  <span>Scheduled workforce meets predicted demand.</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 mt-4 text-[11px] text-gray-500">
            💡 Recommended count calculated at ~45 orders processed per worker.
          </div>
        </div>

        {/* Module 3: Fleet Route Capacity Status */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-sm flex items-center">
                <Truck className="w-4 h-4 text-[#0F6B5C] mr-2" />
                Fleet Capacity Warning
              </h3>
              <button
                onClick={() => setActiveTab('fleet')}
                className="text-xs font-semibold text-[#0F6B5C] hover:underline"
              >
                View Fleet Map
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {routes.map((r) => (
                <div key={r.id} className="p-2.5 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-900">
                    <span className="line-clamp-1">{r.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        r.status === 'Overloaded'
                          ? 'bg-red-100 text-[#C0392B]'
                          : r.status === 'Near Capacity'
                          ? 'bg-[#E8A33D]/20 text-[#9e620d]'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {r.current_load_pct}%
                    </span>
                  </div>

                  {/* Load Gauge Bar */}
                  <div className="w-full bg-gray-200 h-1.5 rounded-full mt-2 overflow-hidden">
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

                  {r.warning_message && (
                    <p className="text-[10px] text-[#C0392B] font-semibold mt-1">{r.warning_message}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 mt-4 text-[11px] text-gray-500">
            💡 Projected route load updates dynamically when demand increases.
          </div>
        </div>
      </div>
    </div>
  );
};
