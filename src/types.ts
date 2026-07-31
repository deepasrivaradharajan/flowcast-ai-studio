export type LocationId = 'Central Hub' | 'West Coast Hub' | 'East Coast Hub';

export type ForecastingModel = 'moving_average' | 'exponential_smoothing' | 'linear_regression' | 'seasonal_trend';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: 'Electronics' | 'Apparel' | 'Home Goods' | 'Perishables' | 'Industrial';
  current_stock: number;
  reorder_threshold: number;
  unit_cost: number;
  daily_avg_demand: number;
  supplier_lead_time_days: number;
  location: LocationId;
  predicted_depletion_date: string;
  days_until_depletion: number;
  reorder_status: 'Reorder Soon' | 'Overstocked' | 'Healthy' | 'Critical Stockout';
  suggested_reorder_qty: number;
}

export interface OrderHistoryItem {
  id: string;
  product_id: string;
  product_name: string;
  sku: string;
  date: string; // YYYY-MM-DD
  quantity_ordered: number;
  channel: 'E-Commerce' | 'B2B Wholesale' | 'In-Store Retail' | 'Express';
  location: LocationId;
}

export interface DemandForecastDay {
  id: string;
  date: string; // YYYY-MM-DD
  day_of_week: string;
  historical_volume: number | null;
  predicted_order_volume: number;
  confidence_lower: number;
  confidence_upper: number;
  demand_factor: string;
  location: LocationId;
  is_future: boolean;
}

export interface RoleStaffing {
  scheduled: number;
  recommended: number;
}

export interface StaffScheduleDay {
  id: string;
  date: string; // YYYY-MM-DD
  day_of_week: string;
  predicted_order_volume: number;
  scheduled_count: number;
  recommended_count: number;
  gap: number; // scheduled - recommended
  gap_status: 'Sufficient' | 'Deficit' | 'Surplus';
  gap_message: string;
  roles: {
    warehouse: RoleStaffing;
    pickers: RoleStaffing;
    drivers: RoleStaffing;
  };
  estimated_labor_cost: number;
  location: LocationId;
}

export interface RouteStop {
  id: string;
  name: string;
  address: string;
  packages: number;
  status: 'Pending' | 'In Transit' | 'Delivered';
  lat: number;
  lng: number;
}

export interface RouteItem {
  id: string;
  name: string;
  vehicle_id: string;
  vehicle_type: string;
  driver_name: string;
  capacity_units: number;
  current_load_units: number;
  current_load_pct: number;
  assigned_date: string;
  stops_count: number;
  status: 'Optimal' | 'Near Capacity' | 'Overloaded';
  warning_message: string | null;
  stops: RouteStop[];
  location: LocationId;
}

export interface SimulationConfig {
  active: boolean;
  eventName: string;
  multiplier: number;
  durationDays: number;
  targetCategory?: string;
}

export interface UnifiedSummary {
  total_predicted_orders_7d: number;
  forecast_trend_pct: number;
  stockouts_risk_count: number;
  total_reorder_value: number;
  staffing_deficit_days_count: number;
  total_staffing_gap: number;
  routes_overloaded_count: number;
  fleet_avg_capacity_pct: number;
  system_status: 'Optimal' | 'Attention Needed' | 'Critical Alerts';
  active_simulation: SimulationConfig | null;
}

export interface NewOrderPayload {
  sku: string;
  quantity: number;
  channel: 'E-Commerce' | 'B2B Wholesale' | 'In-Store Retail' | 'Express';
  location: LocationId;
}
