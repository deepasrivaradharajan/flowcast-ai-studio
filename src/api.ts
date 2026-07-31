import {
  LocationId,
  ForecastingModel,
  Product,
  DemandForecastDay,
  StaffScheduleDay,
  RouteItem,
  UnifiedSummary,
  NewOrderPayload,
  SimulationConfig,
} from './types';

const BASE_URL = '';

export async function fetchSummary(location: LocationId = 'Central Hub'): Promise<UnifiedSummary> {
  const res = await fetch(`${BASE_URL}/api/summary?location=${encodeURIComponent(location)}`);
  if (!res.ok) throw new Error('Failed to fetch summary');
  return res.json();
}

export async function fetchForecast(
  location: LocationId = 'Central Hub',
  days: number = 14,
  model: ForecastingModel = 'linear_regression'
): Promise<{
  location: LocationId;
  days: number;
  model: ForecastingModel;
  simulation: SimulationConfig;
  forecast: DemandForecastDay[];
}> {
  const res = await fetch(
    `${BASE_URL}/api/forecast?location=${encodeURIComponent(location)}&days=${days}&model=${model}`
  );
  if (!res.ok) throw new Error('Failed to fetch forecast');
  return res.json();
}

export async function fetchStock(
  location: LocationId = 'Central Hub'
): Promise<{ location: LocationId; products: Product[] }> {
  const res = await fetch(`${BASE_URL}/api/stock?location=${encodeURIComponent(location)}`);
  if (!res.ok) throw new Error('Failed to fetch stock');
  return res.json();
}

export async function fetchWorkforce(
  location: LocationId = 'Central Hub'
): Promise<{ location: LocationId; workforce: StaffScheduleDay[] }> {
  const res = await fetch(`${BASE_URL}/api/workforce?location=${encodeURIComponent(location)}`);
  if (!res.ok) throw new Error('Failed to fetch workforce');
  return res.json();
}

export async function fetchFleet(
  location: LocationId = 'Central Hub'
): Promise<{ location: LocationId; routes: RouteItem[] }> {
  const res = await fetch(`${BASE_URL}/api/fleet?location=${encodeURIComponent(location)}`);
  if (!res.ok) throw new Error('Failed to fetch fleet');
  return res.json();
}

export async function logNewOrder(payload: NewOrderPayload): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to log order');
  return res.json();
}

export async function simulateDemand(payload: {
  multiplier: number;
  eventName: string;
  durationDays: number;
  active: boolean;
}): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/api/simulate-demand`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update simulation');
  return res.json();
}

export async function triggerReorder(sku: string, addQuantity?: number): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/api/stock/reorder`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sku, addQuantity }),
  });
  if (!res.ok) throw new Error('Failed to reorder');
  return res.json();
}

export async function adjustWorkforce(
  date: string,
  location: LocationId,
  role: 'warehouse' | 'pickers' | 'drivers',
  delta: number
): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/api/workforce/adjust`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, location, role, delta }),
  });
  if (!res.ok) throw new Error('Failed to adjust workforce');
  return res.json();
}

export async function rerouteFleet(
  routeId: string,
  targetCapacity?: number,
  newVehicleType?: string
): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/api/fleet/reroute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ routeId, targetCapacity, newVehicleType }),
  });
  if (!res.ok) throw new Error('Failed to reroute fleet');
  return res.json();
}

export async function resetDatabaseSeed(): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/api/seed/reset`);
  if (!res.ok) throw new Error('Failed to reset seed data');
  return res.json();
}
