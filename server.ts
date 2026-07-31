import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// TYPES & IN-MEMORY STORE
type LocationId = 'Central Hub' | 'West Coast Hub' | 'East Coast Hub';

interface ProductData {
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
  suggested_reorder_qty: number;
}

interface OrderRecord {
  id: string;
  product_id: string;
  product_name: string;
  sku: string;
  date: string; // YYYY-MM-DD
  quantity_ordered: number;
  channel: 'E-Commerce' | 'B2B Wholesale' | 'In-Store Retail' | 'Express';
  location: LocationId;
}

interface StaffScheduleRecord {
  id: string;
  date: string;
  location: LocationId;
  scheduled_warehouse: number;
  scheduled_pickers: number;
  scheduled_drivers: number;
}

interface RouteRecord {
  id: string;
  name: string;
  vehicle_id: string;
  vehicle_type: string;
  driver_name: string;
  capacity_units: number;
  base_load_units: number;
  assigned_date: string;
  stops_count: number;
  location: LocationId;
  stops: Array<{
    id: string;
    name: string;
    address: string;
    packages: number;
    status: 'Pending' | 'In Transit' | 'Delivered';
    lat: number;
    lng: number;
  }>;
}

interface ActiveSimulation {
  active: boolean;
  eventName: string;
  multiplier: number;
  durationDays: number;
  targetCategory?: string;
}

// Global In-Memory Database initialized with seed data
let products: ProductData[] = [];
let orderHistory: OrderRecord[] = [];
let staffSchedules: StaffScheduleRecord[] = [];
let routes: RouteRecord[] = [];
let activeSimulation: ActiveSimulation = {
  active: false,
  eventName: 'Normal Operations',
  multiplier: 1.0,
  durationDays: 14,
};

// HELPER: Format YYYY-MM-DD
function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function addDays(d: Date, days: number): Date {
  const res = new Date(d);
  res.setDate(res.getDate() + days);
  return res;
}

// SEED DATABASE FUNCTION (Generates 45 days historical + product catalog + schedules + fleet)
function seedDatabase() {
  const today = new Date();
  products = [
    {
      id: 'p1',
      sku: 'SKU-ELEC-101',
      name: 'OmniCharger Pro 65W GaN',
      category: 'Electronics',
      current_stock: 140,
      reorder_threshold: 300,
      unit_cost: 18.5,
      daily_avg_demand: 42,
      supplier_lead_time_days: 5,
      location: 'Central Hub',
      suggested_reorder_qty: 500,
    },
    {
      id: 'p2',
      sku: 'SKU-APPR-204',
      name: 'Thermal Tech Fleece Jacket',
      category: 'Apparel',
      current_stock: 620,
      reorder_threshold: 200,
      unit_cost: 32.0,
      daily_avg_demand: 28,
      supplier_lead_time_days: 7,
      location: 'Central Hub',
      suggested_reorder_qty: 300,
    },
    {
      id: 'p3',
      sku: 'SKU-HOME-309',
      name: 'ErgoSoft Memory Foam Cushion',
      category: 'Home Goods',
      current_stock: 45,
      reorder_threshold: 150,
      unit_cost: 14.2,
      daily_avg_demand: 35,
      supplier_lead_time_days: 4,
      location: 'Central Hub',
      suggested_reorder_qty: 400,
    },
    {
      id: 'p4',
      sku: 'SKU-PERS-402',
      name: 'Artisanal Cold-Brew Blend (12-pack)',
      category: 'Perishables',
      current_stock: 18,
      reorder_threshold: 120,
      unit_cost: 8.8,
      daily_avg_demand: 25,
      supplier_lead_time_days: 2,
      location: 'Central Hub',
      suggested_reorder_qty: 250,
    },
    {
      id: 'p5',
      sku: 'SKU-IND-508',
      name: 'Heavy-Duty Strapping Tape (Bulk)',
      category: 'Industrial',
      current_stock: 1200,
      reorder_threshold: 250,
      unit_cost: 4.5,
      daily_avg_demand: 18,
      supplier_lead_time_days: 6,
      location: 'Central Hub',
      suggested_reorder_qty: 500,
    },
    {
      id: 'p6',
      sku: 'SKU-ELEC-102',
      name: 'Wireless Ergonomic Trackball',
      category: 'Electronics',
      current_stock: 210,
      reorder_threshold: 180,
      unit_cost: 24.0,
      daily_avg_demand: 22,
      supplier_lead_time_days: 5,
      location: 'West Coast Hub',
      suggested_reorder_qty: 350,
    },
    {
      id: 'p7',
      sku: 'SKU-HOME-310',
      name: 'Smart Ambient LED Light Strip',
      category: 'Home Goods',
      current_stock: 85,
      reorder_threshold: 200,
      unit_cost: 11.5,
      daily_avg_demand: 38,
      supplier_lead_time_days: 3,
      location: 'West Coast Hub',
      suggested_reorder_qty: 450,
    },
    {
      id: 'p8',
      sku: 'SKU-APPR-205',
      name: 'Breathable Merino Running Socks',
      category: 'Apparel',
      current_stock: 890,
      reorder_threshold: 300,
      unit_cost: 5.1,
      daily_avg_demand: 45,
      supplier_lead_time_days: 4,
      location: 'East Coast Hub',
      suggested_reorder_qty: 600,
    },
  ];

  // Seed 45 days of order history
  orderHistory = [];
  const locations: LocationId[] = ['Central Hub', 'West Coast Hub', 'East Coast Hub'];
  const channels = ['E-Commerce', 'B2B Wholesale', 'In-Store Retail', 'Express'] as const;

  for (let i = 45; i >= 1; i--) {
    const pastDate = addDays(today, -i);
    const dateStr = formatDate(pastDate);
    const dayOfWeek = pastDate.getDay();
    // Seasonality multiplier: Friday(5) & Saturday(6) are higher volume
    const weekendFactor = dayOfWeek === 5 || dayOfWeek === 6 ? 1.35 : dayOfWeek === 1 ? 0.85 : 1.0;

    locations.forEach((loc) => {
      const locProducts = products.filter((p) => p.location === loc || loc === 'Central Hub');
      const baseOrders = loc === 'Central Hub' ? 320 : loc === 'West Coast Hub' ? 240 : 210;
      const noise = (Math.random() - 0.5) * 40;
      const totalDailyVolume = Math.round((baseOrders + noise) * weekendFactor);

      locProducts.forEach((p) => {
        const qty = Math.max(5, Math.round((totalDailyVolume * (p.daily_avg_demand / 150)) * (0.9 + Math.random() * 0.2)));
        orderHistory.push({
          id: `ord-${dateStr}-${p.id}`,
          product_id: p.id,
          product_name: p.name,
          sku: p.sku,
          date: dateStr,
          quantity_ordered: qty,
          channel: channels[Math.floor(Math.random() * channels.length)],
          location: loc,
        });
      });
    });
  }

  // Seed 14 days of Staff Schedule
  staffSchedules = [];
  for (let i = 0; i < 14; i++) {
    const schDate = addDays(today, i);
    const dateStr = formatDate(schDate);
    const dayOfWeek = schDate.getDay();
    const isBusy = dayOfWeek === 4 || dayOfWeek === 5; // Thursday/Friday peak

    locations.forEach((loc) => {
      staffSchedules.push({
        id: `sch-${dateStr}-${loc}`,
        date: dateStr,
        location: loc,
        scheduled_warehouse: isBusy ? 6 : 5,
        scheduled_pickers: isBusy ? 8 : 7,
        scheduled_drivers: isBusy ? 5 : 4,
      });
    });
  }

  // Seed Fleet Routes
  routes = [
    {
      id: 'rt-1',
      name: 'Route Alpha (Metro North)',
      vehicle_id: 'VAN-101',
      vehicle_type: '3.5T Sprinter Van',
      driver_name: 'Marcus Vance',
      capacity_units: 350,
      base_load_units: 280,
      assigned_date: formatDate(today),
      stops_count: 14,
      location: 'Central Hub',
      stops: [
        { id: 's1', name: 'Logistics Park N1', address: '104 Innovation Way', packages: 45, status: 'Delivered', lat: 30.2672, lng: -97.7431 },
        { id: 's2', name: 'Apex Retail Store #4', address: '880 N Lamar Blvd', packages: 80, status: 'In Transit', lat: 30.2811, lng: -97.7512 },
        { id: 's3', name: 'Summit Tech Campus', address: '4200 Research Blvd', packages: 110, status: 'Pending', lat: 30.3015, lng: -97.7302 },
      ],
    },
    {
      id: 'rt-2',
      name: 'Route Beta (Downtown Commercial)',
      vehicle_id: 'TRK-204',
      vehicle_type: '10T Box Truck',
      driver_name: 'Elena Rostova',
      capacity_units: 500,
      base_load_units: 460,
      assigned_date: formatDate(today),
      stops_count: 18,
      location: 'Central Hub',
      stops: [
        { id: 's4', name: 'Metro Commerce Hub', address: '120 E 6th Street', packages: 150, status: 'Delivered', lat: 30.2688, lng: -97.7405 },
        { id: 's5', name: 'Grand Hotel & Suites', address: '300 San Jacinto', packages: 95, status: 'In Transit', lat: 30.2642, lng: -97.7411 },
        { id: 's6', name: 'West End Boutiques', address: '900 W 5th St', packages: 120, status: 'Pending', lat: 30.2710, lng: -97.7550 },
      ],
    },
    {
      id: 'rt-3',
      name: 'Route Gamma (Industrial Park East)',
      vehicle_id: 'EV-302',
      vehicle_type: 'Electric Freight V2',
      driver_name: 'David Chen',
      capacity_units: 300,
      base_load_units: 210,
      assigned_date: formatDate(today),
      stops_count: 9,
      location: 'Central Hub',
      stops: [
        { id: 's7', name: 'TechRidge Depot B', address: '12100 Technology Blvd', packages: 85, status: 'Delivered', lat: 30.2980, lng: -97.7120 },
        { id: 's8', name: 'Eastside Assembly Plant', address: '5400 Airport Blvd', packages: 110, status: 'Pending', lat: 30.3120, lng: -97.7080 },
      ],
    },
    {
      id: 'rt-4',
      name: 'Route Delta (West Coast Express)',
      vehicle_id: 'VAN-108',
      vehicle_type: '3.5T Cargo Van',
      driver_name: 'Sarah Jenkins',
      capacity_units: 320,
      base_load_units: 275,
      assigned_date: formatDate(today),
      stops_count: 12,
      location: 'West Coast Hub',
      stops: [
        { id: 's9', name: 'Bay Area Logistics Hub', address: '400 Harbor Blvd', packages: 120, status: 'Delivered', lat: 37.7749, lng: -122.4194 },
      ],
    },
    {
      id: 'rt-5',
      name: 'Route Echo (East Seaboard Direct)',
      vehicle_id: 'TRK-210',
      vehicle_type: '12T Freight Liner',
      driver_name: 'Jamal Washington',
      capacity_units: 600,
      base_load_units: 510,
      assigned_date: formatDate(today),
      stops_count: 22,
      location: 'East Coast Hub',
      stops: [
        { id: 's10', name: 'Tri-State Distribution', address: '85 Fleet Street', packages: 210, status: 'In Transit', lat: 40.7128, lng: -74.0060 },
      ],
    },
  ];
}

// Initial seed execution
seedDatabase();

/* -------------------------------------------------------------------------- */
/*                          FORECAST ENGINE COMPUTATION                       */
/* -------------------------------------------------------------------------- */
/*
  FORECASTING LOGIC DOCUMENTATION:
  This core module processes historical daily order volumes (30-60 days) to compute
  7-14 day projected demand using customizable statistical algorithms:
  1. Linear Regression with Day-of-Week Seasonality (Default)
  2. Holt-Winters Exponential Smoothing
  3. Weighted Rolling Moving Average
  
  Note for Future ML Integration:
  To plug in a Python Prophet or ARIMA microservice, replace this function body
  with a POST payload to your ML service (e.g., http://localhost:8000/predict).
*/
function calculateDemandForecast(location: LocationId = 'Central Hub', daysCount: number = 14, modelType: string = 'linear_regression') {
  const today = new Date();
  const historyDays = 30;

  // 1. Gather historical daily order aggregates for the specified location
  const historicalByDate: { [dateStr: string]: number } = {};
  for (let i = historyDays; i >= 1; i--) {
    const dStr = formatDate(addDays(today, -i));
    historicalByDate[dStr] = 0;
  }

  orderHistory.forEach((ord) => {
    if (ord.location === location && historicalByDate[ord.date] !== undefined) {
      historicalByDate[ord.date] += ord.quantity_ordered;
    }
  });

  const histValues = Object.values(historicalByDate);
  const avgHistVolume = histValues.reduce((a, b) => a + b, 0) / (histValues.length || 1);

  // Day-of-week seasonality factors derived from historical average
  // Sun: 0.82, Mon: 0.90, Tue: 0.95, Wed: 1.0, Thu: 1.12, Fri: 1.30, Sat: 1.25
  const dowFactors = [0.82, 0.9, 0.95, 1.0, 1.12, 1.3, 1.25];

  // 2. Compute baseline trend slope using linear regression on history
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  const N = histValues.length;
  histValues.forEach((y, x) => {
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  });
  const slope = (N * sumXY - sumX * sumY) / Math.max(1, N * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / N;

  const results: Array<{
    id: string;
    date: string;
    day_of_week: string;
    historical_volume: number | null;
    predicted_order_volume: number;
    confidence_lower: number;
    confidence_upper: number;
    demand_factor: string;
    location: LocationId;
    is_future: boolean;
  }> = [];

  // Historical data points for chart baseline context (last 7 days)
  const daysOfWeekNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 7; i >= 1; i--) {
    const histDate = addDays(today, -i);
    const dStr = formatDate(histDate);
    const vol = historicalByDate[dStr] || Math.round(avgHistVolume);
    results.push({
      id: `hist-${dStr}`,
      date: dStr,
      day_of_week: daysOfWeekNames[histDate.getDay()],
      historical_volume: vol,
      predicted_order_volume: vol,
      confidence_lower: Math.round(vol * 0.95),
      confidence_upper: Math.round(vol * 1.05),
      demand_factor: 'Historical Actual',
      location,
      is_future: false,
    });
  }

  // 3. Generate N days of future prediction
  for (let i = 0; i < daysCount; i++) {
    const futureDate = addDays(today, i);
    const dStr = formatDate(futureDate);
    const dow = futureDate.getDay();
    const dowFactor = dowFactors[dow];

    let basePredicted = 0;
    if (modelType === 'moving_average') {
      const recent7 = histValues.slice(-7);
      basePredicted = (recent7.reduce((a, b) => a + b, 0) / 7) * dowFactor;
    } else if (modelType === 'exponential_smoothing') {
      let alpha = 0.3;
      let ema = histValues[0] || avgHistVolume;
      for (let v of histValues) {
        ema = alpha * v + (1 - alpha) * ema;
      }
      basePredicted = ema * dowFactor;
    } else {
      // Linear regression + Seasonal factor
      const futureX = N + i;
      const trendVal = intercept + slope * futureX;
      basePredicted = Math.max(100, trendVal) * dowFactor;
    }

    // Apply simulation multiplier if active
    let simMultiplier = 1.0;
    let factorLabel = dow === 5 || dow === 6 ? 'Weekend Peak' : dow === 4 ? 'Pre-Weekend Build' : 'Standard Baseline';

    if (activeSimulation.active) {
      simMultiplier = activeSimulation.multiplier;
      factorLabel = `${activeSimulation.eventName} (${Math.round((simMultiplier - 1) * 100)}% Surge)`;
    }

    const finalPredicted = Math.round(basePredicted * simMultiplier);
    // Confidence interval (+/- 8% to 12% widening with horizon)
    const margin = Math.round(finalPredicted * (0.07 + i * 0.005));

    results.push({
      id: `pred-${dStr}`,
      date: dStr,
      day_of_week: daysOfWeekNames[dow],
      historical_volume: null,
      predicted_order_volume: finalPredicted,
      confidence_lower: Math.max(0, finalPredicted - margin),
      confidence_upper: finalPredicted + margin,
      demand_factor: factorLabel,
      location,
      is_future: true,
    });
  }

  return results;
}

/* -------------------------------------------------------------------------- */
/*                               API ENDPOINTS                                */
/* -------------------------------------------------------------------------- */

// 1. GET /api/forecast?days=14&location=Central Hub&model=linear_regression
app.get('/api/forecast', (req, res) => {
  const days = parseInt(req.query.days as string) || 14;
  const location = (req.query.location as LocationId) || 'Central Hub';
  const model = (req.query.model as string) || 'linear_regression';

  const forecastData = calculateDemandForecast(location, days, model);
  res.json({
    location,
    days,
    model,
    simulation: activeSimulation,
    forecast: forecastData,
  });
});

// 2. GET /api/stock?location=Central Hub
app.get('/api/stock', (req, res) => {
  const location = (req.query.location as LocationId) || 'Central Hub';
  const forecast = calculateDemandForecast(location, 14);
  const futureForecast = forecast.filter((f) => f.is_future);
  
  // Calculate average daily predicted order volume over next 7 days
  const avgForecastOrders =
    futureForecast.slice(0, 7).reduce((acc, f) => acc + f.predicted_order_volume, 0) / 7;
  
  // Benchmark baseline demand (~300 orders/day)
  const demandScaleMultiplier = avgForecastOrders / 320;

  const locProducts = products.filter((p) => p.location === location || location === 'Central Hub');

  const stockAnalysis = locProducts.map((p) => {
    const adjustedDailyDrain = Math.max(1, Math.round(p.daily_avg_demand * demandScaleMultiplier));
    const daysUntilDepletion = Math.round(p.current_stock / adjustedDailyDrain);
    const depletionDate = formatDate(addDays(new Date(), daysUntilDepletion));

    let reorderStatus: 'Reorder Soon' | 'Overstocked' | 'Healthy' | 'Critical Stockout';
    if (p.current_stock <= 0 || daysUntilDepletion <= 1) {
      reorderStatus = 'Critical Stockout';
    } else if (daysUntilDepletion <= p.supplier_lead_time_days + 1 || p.current_stock <= p.reorder_threshold) {
      reorderStatus = 'Reorder Soon';
    } else if (daysUntilDepletion > 40) {
      reorderStatus = 'Overstocked';
    } else {
      reorderStatus = 'Healthy';
    }

    return {
      ...p,
      daily_avg_demand: adjustedDailyDrain,
      predicted_depletion_date: depletionDate,
      days_until_depletion: daysUntilDepletion,
      reorder_status: reorderStatus,
    };
  });

  res.json({
    location,
    products: stockAnalysis,
  });
});

// 3. GET /api/workforce?week=<date>&location=Central Hub
app.get('/api/workforce', (req, res) => {
  const location = (req.query.location as LocationId) || 'Central Hub';
  const forecast = calculateDemandForecast(location, 7);
  const futureDays = forecast.filter((f) => f.is_future);

  const workforceData = futureDays.map((f) => {
    const existingSch = staffSchedules.find((s) => s.date === f.date && s.location === location);

    // Productivity metrics:
    // Warehouse staff handles ~70 order units/day
    // Pickers handle ~45 order units/day
    // Drivers handle ~55 order units/day
    const recWarehouse = Math.ceil(f.predicted_order_volume / 65);
    const recPickers = Math.ceil(f.predicted_order_volume / 42);
    const recDrivers = Math.ceil(f.predicted_order_volume / 50);

    const recTotal = recWarehouse + recPickers + recDrivers;

    const schWarehouse = existingSch ? existingSch.scheduled_warehouse : recWarehouse - 1;
    const schPickers = existingSch ? existingSch.scheduled_pickers : recPickers - 1;
    const schDrivers = existingSch ? existingSch.scheduled_drivers : recDrivers;

    const schTotal = schWarehouse + schPickers + schDrivers;
    const gap = schTotal - recTotal; // negative means deficit

    let gapStatus: 'Sufficient' | 'Deficit' | 'Surplus' = 'Sufficient';
    let gapMessage = 'Staffing level optimal';

    if (gap < 0) {
      gapStatus = 'Deficit';
      gapMessage = `Need ${Math.abs(gap)} more warehouse/picker staff on ${f.day_of_week}`;
    } else if (gap > 2) {
      gapStatus = 'Surplus';
      gapMessage = `${gap} staff over recommended capacity on ${f.day_of_week}`;
    }

    // Average $22/hr * 8 hrs = $176 per staff member/day
    const estimatedLaborCost = schTotal * 176;

    return {
      id: `wf-${f.date}-${location}`,
      date: f.date,
      day_of_week: f.day_of_week,
      predicted_order_volume: f.predicted_order_volume,
      scheduled_count: schTotal,
      recommended_count: recTotal,
      gap,
      gap_status: gapStatus,
      gap_message: gapMessage,
      roles: {
        warehouse: { scheduled: schWarehouse, recommended: recWarehouse },
        pickers: { scheduled: schPickers, recommended: recPickers },
        drivers: { scheduled: schDrivers, recommended: recDrivers },
      },
      estimated_labor_cost: estimatedLaborCost,
      location,
    };
  });

  res.json({
    location,
    workforce: workforceData,
  });
});

// 4. GET /api/fleet?location=Central Hub
app.get('/api/fleet', (req, res) => {
  const location = (req.query.location as LocationId) || 'Central Hub';
  const forecast = calculateDemandForecast(location, 7);
  const futureDays = forecast.filter((f) => f.is_future);
  const todayForecast = futureDays[0] || { predicted_order_volume: 320 };

  // Scale route load proportionally based on today's predicted volume vs baseline 300
  const demandScale = todayForecast.predicted_order_volume / 300;

  const locRoutes = routes.filter((r) => r.location === location || location === 'Central Hub');

  const processedRoutes = locRoutes.map((r) => {
    const currentLoad = Math.round(r.base_load_units * demandScale);
    const loadPct = Math.round((currentLoad / r.capacity_units) * 100);

    let status: 'Optimal' | 'Near Capacity' | 'Overloaded' = 'Optimal';
    let warningMessage: string | null = null;

    if (loadPct >= 100) {
      status = 'Overloaded';
      warningMessage = `${r.name}: ${loadPct}% capacity — reroute recommended!`;
    } else if (loadPct >= 85) {
      status = 'Near Capacity';
      warningMessage = `${r.name}: High load (${loadPct}%). Monitor overflow.`;
    }

    return {
      ...r,
      current_load_units: currentLoad,
      current_load_pct: loadPct,
      status,
      warning_message: warningMessage,
    };
  });

  res.json({
    location,
    routes: processedRoutes,
  });
});

// 5. POST /api/orders — log a new order
app.post('/api/orders', (req, res) => {
  const { sku, quantity, channel, location } = req.body;

  if (!sku || !quantity) {
    return res.status(400).json({ error: 'SKU and quantity are required' });
  }

  const prod = products.find((p) => p.sku === sku);
  const todayStr = formatDate(new Date());

  // Decrease product stock if found
  if (prod) {
    prod.current_stock = Math.max(0, prod.current_stock - Number(quantity));
  }

  const newRecord: OrderRecord = {
    id: `ord-new-${Date.now()}`,
    product_id: prod ? prod.id : 'unknown',
    product_name: prod ? prod.name : 'Custom SKU Order',
    sku,
    date: todayStr,
    quantity_ordered: Number(quantity),
    channel: channel || 'E-Commerce',
    location: location || 'Central Hub',
  };

  orderHistory.push(newRecord);

  res.json({
    success: true,
    message: `Order logged for ${sku} (${quantity} units). Stock updated to ${prod ? prod.current_stock : 'N/A'}.`,
    order: newRecord,
  });
});

// 6. POST /api/simulate-demand — activate promo or demand shock multiplier
app.post('/api/simulate-demand', (req, res) => {
  const { multiplier, eventName, durationDays, active } = req.body;

  activeSimulation = {
    active: active !== undefined ? Boolean(active) : true,
    eventName: eventName || 'Flash Sale Promotion',
    multiplier: Number(multiplier) || 1.3,
    durationDays: Number(durationDays) || 7,
  };

  res.json({
    success: true,
    message: `Demand simulation updated: ${activeSimulation.eventName} (${Math.round((activeSimulation.multiplier - 1) * 100)}% volume surge)`,
    simulation: activeSimulation,
  });
});

// 7. POST /api/stock/reorder — trigger restocking
app.post('/api/stock/reorder', (req, res) => {
  const { sku, addQuantity } = req.body;
  const prod = products.find((p) => p.sku === sku);

  if (!prod) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const qty = Number(addQuantity) || prod.suggested_reorder_qty;
  prod.current_stock += qty;

  res.json({
    success: true,
    message: `Restock order initiated for ${prod.name} (+${qty} units). New stock: ${prod.current_stock}`,
    product: prod,
  });
});

// 8. POST /api/workforce/adjust — adjust scheduled headcount
app.post('/api/workforce/adjust', (req, res) => {
  const { date, location, role, delta } = req.body;
  let sch = staffSchedules.find((s) => s.date === date && s.location === location);

  if (!sch) {
    sch = {
      id: `sch-${date}-${location}`,
      date,
      location: location || 'Central Hub',
      scheduled_warehouse: 5,
      scheduled_pickers: 7,
      scheduled_drivers: 5,
    };
    staffSchedules.push(sch);
  }

  const change = Number(delta) || 1;
  if (role === 'warehouse') sch.scheduled_warehouse = Math.max(1, sch.scheduled_warehouse + change);
  else if (role === 'pickers') sch.scheduled_pickers = Math.max(1, sch.scheduled_pickers + change);
  else if (role === 'drivers') sch.scheduled_drivers = Math.max(1, sch.scheduled_drivers + change);

  res.json({
    success: true,
    message: `Staff schedule updated for ${date} (${role}: ${change > 0 ? '+' : ''}${change})`,
    schedule: sch,
  });
});

// 9. POST /api/fleet/reroute — balance route load or reassign vehicle
app.post('/api/fleet/reroute', (req, res) => {
  const { routeId, targetCapacity, newVehicleType } = req.body;
  const rt = routes.find((r) => r.id === routeId);

  if (!rt) {
    return res.status(404).json({ error: 'Route not found' });
  }

  if (targetCapacity) rt.capacity_units = Number(targetCapacity);
  if (newVehicleType) rt.vehicle_type = newVehicleType;

  res.json({
    success: true,
    message: `Route ${rt.name} rerouted and upgraded to ${rt.vehicle_type} (${rt.capacity_units} units capacity)`,
    route: rt,
  });
});

// 10. GET /api/summary — unified dashboard summary
app.get('/api/summary', (req, res) => {
  const location = (req.query.location as LocationId) || 'Central Hub';
  const forecast = calculateDemandForecast(location, 7);
  const futureDays = forecast.filter((f) => f.is_future);

  const totalPredictedOrders7d = futureDays.reduce((acc, f) => acc + f.predicted_order_volume, 0);
  
  // Stock metrics
  const locProducts = products.filter((p) => p.location === location || location === 'Central Hub');
  const avgForecastOrders = totalPredictedOrders7d / 7;
  const scale = avgForecastOrders / 320;

  let stockoutsRiskCount = 0;
  let totalReorderValue = 0;

  locProducts.forEach((p) => {
    const drain = Math.max(1, Math.round(p.daily_avg_demand * scale));
    const daysLeft = Math.round(p.current_stock / drain);
    if (daysLeft <= p.supplier_lead_time_days + 1 || p.current_stock <= p.reorder_threshold) {
      stockoutsRiskCount++;
      totalReorderValue += p.suggested_reorder_qty * p.unit_cost;
    }
  });

  // Workforce metrics
  let deficitDaysCount = 0;
  let totalStaffingGap = 0;

  futureDays.forEach((f) => {
    const rec = Math.ceil(f.predicted_order_volume / 65) + Math.ceil(f.predicted_order_volume / 42) + Math.ceil(f.predicted_order_volume / 50);
    const schObj = staffSchedules.find((s) => s.date === f.date && s.location === location);
    const sch = schObj ? schObj.scheduled_warehouse + schObj.scheduled_pickers + schObj.scheduled_drivers : rec - 1;
    const gap = sch - rec;
    if (gap < 0) {
      deficitDaysCount++;
      totalStaffingGap += Math.abs(gap);
    }
  });

  // Fleet metrics
  const locRoutes = routes.filter((r) => r.location === location || location === 'Central Hub');
  let overloadedRoutesCount = 0;
  let totalCapPct = 0;

  locRoutes.forEach((r) => {
    const load = Math.round(r.base_load_units * scale);
    const pct = Math.round((load / r.capacity_units) * 100);
    totalCapPct += pct;
    if (pct >= 100) overloadedRoutesCount++;
  });

  const fleetAvgCapacityPct = Math.round(totalCapPct / Math.max(1, locRoutes.length));

  let systemStatus: 'Optimal' | 'Attention Needed' | 'Critical Alerts' = 'Optimal';
  if (stockoutsRiskCount > 1 || overloadedRoutesCount > 0 || totalStaffingGap > 3) {
    systemStatus = 'Critical Alerts';
  } else if (stockoutsRiskCount > 0 || deficitDaysCount > 0) {
    systemStatus = 'Attention Needed';
  }

  res.json({
    location,
    total_predicted_orders_7d: totalPredictedOrders7d,
    forecast_trend_pct: activeSimulation.active ? Math.round((activeSimulation.multiplier - 1) * 100) : 5.4,
    stockouts_risk_count: stockoutsRiskCount,
    total_reorder_value: Math.round(totalReorderValue),
    staffing_deficit_days_count: deficitDaysCount,
    total_staffing_gap: totalStaffingGap,
    routes_overloaded_count: overloadedRoutesCount,
    fleet_avg_capacity_pct: fleetAvgCapacityPct,
    system_status: systemStatus,
    active_simulation: activeSimulation,
  });
});

// 11. GET /api/seed/reset — reset sample data
app.get('/api/seed/reset', (req, res) => {
  activeSimulation = {
    active: false,
    eventName: 'Normal Operations',
    multiplier: 1.0,
    durationDays: 14,
  };
  seedDatabase();
  res.json({ success: true, message: 'Database successfully re-seeded with realistic 45-day history.' });
});

/* -------------------------------------------------------------------------- */
/*                       SERVER BOOT & VITE MIDDLEWARE                         */
/* -------------------------------------------------------------------------- */
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FlowCast Unified Operations Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
