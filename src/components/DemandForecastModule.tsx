import React, { useState } from 'react';
import {
  TrendingUp,
  Cpu,
  Zap,
  Sliders,
  Calendar,
  Code,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { DemandForecastDay, ForecastingModel, LocationId, SimulationConfig } from '../types';

interface DemandForecastModuleProps {
  forecast: DemandForecastDay[];
  currentModel: ForecastingModel;
  setCurrentModel: (model: ForecastingModel) => void;
  selectedLocation: LocationId;
  forecastDays: number;
  setForecastDays: (days: number) => void;
  activeSimulation: SimulationConfig | null;
  onOpenSimulationModal: () => void;
}

export const DemandForecastModule: React.FC<DemandForecastModuleProps> = ({
  forecast,
  currentModel,
  setCurrentModel,
  selectedLocation,
  forecastDays,
  setForecastDays,
  activeSimulation,
  onOpenSimulationModal,
}) => {
  const [showCodeSnippet, setShowCodeSnippet] = useState(false);

  const futureData = forecast.filter((f) => f.is_future);
  const totalPredictedOrders = futureData.reduce((acc, f) => acc + f.predicted_order_volume, 0);
  const avgDailyOrders = Math.round(totalPredictedOrders / (futureData.length || 1));
  const peakDay = futureData.reduce(
    (max, f) => (f.predicted_order_volume > max.predicted_order_volume ? f : max),
    futureData[0] || { predicted_order_volume: 0, day_of_week: 'Thu' }
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 rounded-lg bg-[#0F6B5C]/10 text-[#0F6B5C]">
              <TrendingUp className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Demand Forecast Engine</h2>
              <p className="text-xs text-gray-500">
                The single prediction core feeding inventory restocking, staffing, and fleet routing.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Horizon toggle */}
          <div className="flex items-center space-x-2 bg-white border border-gray-200 rounded-lg p-1 text-xs">
            <span className="text-gray-400 pl-2 font-medium">Horizon:</span>
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                onClick={() => setForecastDays(d)}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                  forecastDays === d ? 'bg-[#0F6B5C] text-white' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {d} Days
              </button>
            ))}
          </div>

          {/* Trigger Simulation Button */}
          <button
            onClick={onOpenSimulationModal}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              activeSimulation?.active
                ? 'bg-[#E8A33D] text-white border-[#E8A33D] shadow-sm'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>{activeSimulation?.active ? 'Simulating Surge' : 'Test Demand Surge'}</span>
          </button>
        </div>
      </div>

      {/* Model Selection Bar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Cpu className="w-5 h-5 text-[#0F6B5C]" />
          <div>
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Forecasting Algorithm</h3>
            <p className="text-xs text-gray-500">Select statistical model for demand curve computation</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full md:w-auto">
          {[
            { id: 'linear_regression', label: 'Linear Regression', desc: 'Trend + Seasonality' },
            { id: 'exponential_smoothing', label: 'Holt-Winters EMA', desc: 'Weighted Recent Vol' },
            { id: 'moving_average', label: '7-Day Rolling MA', desc: 'Simple Baseline' },
            { id: 'seasonal_trend', label: 'Seasonal Trend', desc: 'Day-of-Week Factor' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setCurrentModel(m.id as ForecastingModel)}
              className={`p-2.5 rounded-lg border text-left transition-all ${
                currentModel === m.id
                  ? 'border-[#0F6B5C] bg-[#0F6B5C]/10 text-[#0F6B5C] shadow-xs'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="text-xs font-bold">{m.label}</div>
              <div className="text-[10px] text-gray-500">{m.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">Total Horizon Demand</p>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">
            {totalPredictedOrders.toLocaleString()} <span className="text-xs font-normal text-gray-500">orders</span>
          </p>
          <p className="text-[11px] text-gray-400 mt-1">Across next {forecastDays} calendar days</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">Avg Daily Order Volume</p>
          <p className="text-2xl font-extrabold text-[#0F6B5C] mt-1">
            {avgDailyOrders.toLocaleString()} <span className="text-xs font-normal text-gray-500">orders/day</span>
          </p>
          <p className="text-[11px] text-gray-400 mt-1">Feeds stock drain & staff ratio</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">Projected Peak Day</p>
          <p className="text-2xl font-extrabold text-[#E8A33D] mt-1">
            {peakDay ? `${peakDay.day_of_week} (${peakDay.predicted_order_volume})` : 'N/A'}
          </p>
          <p className="text-[11px] text-gray-400 mt-1">Requires maximum fleet & staff focus</p>
        </div>
      </div>

      {/* Demand Line Chart with Confidence Band */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-gray-900 text-base">Demand Horizon Chart & Confidence Interval</h3>
            <p className="text-xs text-gray-500">
              Solid line is predicted volume; shaded area represents 95% statistical confidence bounds.
            </p>
          </div>
          <button
            onClick={() => setShowCodeSnippet(!showCodeSnippet)}
            className="flex items-center space-x-1 text-xs font-semibold text-[#0F6B5C] hover:underline bg-[#0F6B5C]/10 px-2.5 py-1 rounded"
          >
            <Code className="w-3.5 h-3.5 mr-1" />
            <span>{showCodeSnippet ? 'Hide ML Integration' : 'Python Prophet/ARIMA Code'}</span>
          </button>
        </div>

        {/* Python ML Extension Code Snippet Accordion */}
        {showCodeSnippet && (
          <div className="mb-4 p-4 rounded-xl bg-gray-900 text-gray-200 text-xs font-mono space-y-2 overflow-x-auto border border-gray-800">
            <div className="flex items-center justify-between text-gray-400 text-[11px] border-b border-gray-800 pb-1">
              <span>backend/forecasting_engine.py (Python / Scikit-Learn / Prophet microservice interface)</span>
              <span className="text-[#38bdf8]">Pluggable Architecture</span>
            </div>
            <pre className="text-green-400">
{`# Clear ML Extension Interface for FlowCast Engine
import pandas as pd
from prophet import Prophet # or statsmodels.tsa.arima.model.ARIMA

def generate_flowcast_prediction(df_history, forecast_days=14):
    """
    Inputs: df_history with columns ['ds', 'y'] (date, order_volume)
    Returns: DataFrame with ['ds', 'yhat', 'yhat_lower', 'yhat_upper']
    """
    m = Prophet(seasonality_mode='multiplicative', yearly_seasonality=False)
    m.fit(df_history)
    future = m.make_future_dataframe(periods=forecast_days)
    forecast = m.predict(future)
    return forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']]`}
            </pre>
            <p className="text-gray-400 text-[11px]">
              Note: FlowCast's REST API `/api/forecast` formats this output into unified JSON for stock, workforce, and fleet prediction.
            </p>
          </div>
        )}

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={forecast} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="confidenceBand" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0F6B5C" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0F6B5C" stopOpacity={0.02} />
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
                      <div className="bg-gray-900 text-white p-3 rounded-lg text-xs shadow-xl space-y-1">
                        <p className="font-bold border-b border-gray-700 pb-1">
                          {data.date} ({data.day_of_week})
                        </p>
                        <p className="text-[#38bdf8] font-bold text-sm">
                          {data.predicted_order_volume} Projected Orders
                        </p>
                        <p className="text-gray-300">Factor: {data.demand_factor}</p>
                        <p className="text-gray-400 text-[10px]">
                          Confidence Bounds: {data.confidence_lower} – {data.confidence_upper}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
              <Area
                type="monotone"
                dataKey="confidence_upper"
                stroke="transparent"
                fill="url(#confidenceBand)"
                name="Confidence Upper Bound"
              />
              <Area
                type="monotone"
                dataKey="confidence_lower"
                stroke="transparent"
                fill="#ffffff"
                name="Confidence Lower Bound"
              />
              <Line
                type="monotone"
                dataKey="historical_volume"
                stroke="#9CA3AF"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 3, fill: '#9CA3AF' }}
                name="Historical Baseline"
              />
              <Line
                type="monotone"
                dataKey="predicted_order_volume"
                stroke="#0F6B5C"
                strokeWidth={3.5}
                dot={{ r: 4, fill: '#0F6B5C' }}
                activeDot={{ r: 6, fill: '#E8A33D' }}
                name="Demand Prediction"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Downstream Interconnection Explanation Card */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-xl p-5 shadow-sm space-y-3">
        <div className="flex items-center space-x-2 text-[#38bdf8] font-bold text-sm">
          <Zap className="w-4 h-4 text-[#E8A33D]" />
          <span>How this Shared Forecast Drives All 3 Operational Modules</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-300 pt-1">
          <div className="bg-gray-800/80 p-3 rounded-lg border border-gray-700">
            <span className="font-bold text-white block mb-1">1. Smart Stock Panel</span>
            Divides current SKU stock by daily forecasted order consumption to calculate exact depletion date and trigger reorders before stockout.
          </div>
          <div className="bg-gray-800/80 p-3 rounded-lg border border-gray-700">
            <span className="font-bold text-white block mb-1">2. Workforce Predictor</span>
            Translates daily order volume into needed warehouse, picker, and driver headcounts to flag staffing gaps ahead of time.
          </div>
          <div className="bg-gray-800/80 p-3 rounded-lg border border-gray-700">
            <span className="font-bold text-white block mb-1">3. Fleet Flow View</span>
            Multiplies delivery route package load by forecasted volume surge to warn if trucks will exceed 100% capacity and require rerouting.
          </div>
        </div>
      </div>
    </div>
  );
};
