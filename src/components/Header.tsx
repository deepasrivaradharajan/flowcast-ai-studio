import React from 'react';
import {
  MapPin,
  Calendar,
  PlusCircle,
  Zap,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { LocationId } from '../types';

interface HeaderProps {
  selectedLocation: LocationId;
  setSelectedLocation: (loc: LocationId) => void;
  forecastDays: number;
  setForecastDays: (days: number) => void;
  onOpenLogOrderModal: () => void;
  onOpenSimulationModal: () => void;
  onResetSeed: () => void;
  isRefreshing: boolean;
  activeSimulation: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  selectedLocation,
  setSelectedLocation,
  forecastDays,
  setForecastDays,
  onOpenLogOrderModal,
  onOpenSimulationModal,
  onResetSeed,
  isRefreshing,
  activeSimulation,
}) => {
  return (
    <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between sticky top-0 z-10">
      {/* Location Selector & Scope */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-700">
          <MapPin className="w-4 h-4 text-[#0F6B5C]" />
          <span className="text-gray-400">Hub:</span>
          <select
            id="header-location-select"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value as LocationId)}
            className="bg-transparent font-semibold text-gray-900 focus:outline-none cursor-pointer"
          >
            <option value="Central Hub">Central Hub - Austin</option>
            <option value="West Coast Hub">West Coast - Logistics Hub</option>
            <option value="East Coast Hub">East Coast - Fulfillment Center</option>
          </select>
        </div>

        {/* Forecast Horizon Switcher */}
        <div className="flex items-center space-x-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-700">
          <Calendar className="w-4 h-4 text-[#0F6B5C]" />
          <span className="text-gray-400">Horizon:</span>
          <select
            id="header-horizon-select"
            value={forecastDays}
            onChange={(e) => setForecastDays(Number(e.target.value))}
            className="bg-transparent font-semibold text-gray-900 focus:outline-none cursor-pointer"
          >
            <option value={7}>7 Days Ahead</option>
            <option value={14}>14 Days Ahead</option>
            <option value={30}>30 Days Ahead</option>
          </select>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-3">
        {/* Reset Data Button */}
        <button
          id="btn-reset-data"
          onClick={onResetSeed}
          disabled={isRefreshing}
          title="Reset sample order history & models"
          className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#0F6B5C]' : ''}`} />
        </button>

        {/* Simulate Surge Button */}
        <button
          id="btn-open-simulation-modal"
          onClick={onOpenSimulationModal}
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            activeSimulation
              ? 'bg-[#E8A33D] text-white border-[#E8A33D] shadow-sm hover:bg-[#d49230]'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>{activeSimulation ? 'Simulation Active' : 'Simulate Demand Surge'}</span>
        </button>

        {/* Log Order Trigger Button */}
        <button
          id="btn-open-log-order-modal"
          onClick={onOpenLogOrderModal}
          className="flex items-center space-x-2 px-4 py-1.5 bg-[#0F6B5C] text-white rounded-lg text-xs font-semibold hover:bg-[#0c574b] shadow-sm transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Log Order</span>
        </button>
      </div>
    </header>
  );
};
