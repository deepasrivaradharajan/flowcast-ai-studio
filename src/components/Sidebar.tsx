import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Package,
  Users,
  Truck,
  Settings,
  Activity,
  Zap,
} from 'lucide-react';
import { LocationId } from '../types';

export type ActiveTab = 'dashboard' | 'forecast' | 'stock' | 'workforce' | 'fleet' | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedLocation: LocationId;
  systemStatus: 'Optimal' | 'Attention Needed' | 'Critical Alerts';
  activeSimulation: boolean;
  onOpenSimulationModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  selectedLocation,
  systemStatus,
  activeSimulation,
  onOpenSimulationModal,
}) => {
  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Unified Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'forecast', label: 'Demand Forecast', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'stock', label: 'Smart Stock Panel', icon: <Package className="w-5 h-5" /> },
    { id: 'workforce', label: 'Workforce Predictor', icon: <Users className="w-5 h-5" /> },
    { id: 'fleet', label: 'Fleet Flow View', icon: <Truck className="w-5 h-5" /> },
    { id: 'settings', label: 'Engine & Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const getStatusColor = () => {
    if (systemStatus === 'Critical Alerts') return 'bg-red-500 text-white';
    if (systemStatus === 'Attention Needed') return 'bg-[#E8A33D] text-white';
    return 'bg-[#0F6B5C] text-white';
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0 z-20 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-[#0F6B5C] flex items-center justify-center text-white shadow-sm font-bold text-lg">
            FC
          </div>
          <div>
            <h1 className="font-bold text-gray-900 tracking-tight text-lg leading-none">FlowCast</h1>
            <p className="text-xs text-gray-500 mt-1">Unified Ops Intelligence</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 pt-2 pb-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
          Core Operations
        </div>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#0F6B5C]/10 text-[#0F6B5C] font-semibold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className={isActive ? 'text-[#0F6B5C]' : 'text-gray-400'}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E8A33D]/20 text-[#E8A33D]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Demand Simulation Callout Card */}
      <div className="p-3 border-t border-gray-100">
        <div
          onClick={onOpenSimulationModal}
          className={`p-3 rounded-lg border cursor-pointer transition-all ${
            activeSimulation
              ? 'bg-[#E8A33D]/10 border-[#E8A33D] hover:bg-[#E8A33D]/20'
              : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold mb-1">
            <span className="flex items-center text-gray-800">
              <Zap className={`w-3.5 h-3.5 mr-1 ${activeSimulation ? 'text-[#E8A33D]' : 'text-gray-400'}`} />
              Demand Simulation
            </span>
            <span
              className={`px-1.5 py-0.5 text-[10px] rounded font-bold uppercase ${
                activeSimulation ? 'bg-[#E8A33D] text-white' : 'bg-gray-200 text-gray-600'
              }`}
            >
              {activeSimulation ? 'ACTIVE SURGE' : 'NORMAL'}
            </span>
          </div>
          <p className="text-[11px] text-gray-500 leading-tight">
            {activeSimulation ? 'Simulated demand surge is altering inventory & staff predictions.' : 'Test promo or weather shocks to see ripple effects.'}
          </p>
        </div>
      </div>

      {/* Footer System Status */}
      <div className="p-3 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs font-semibold text-gray-800">{selectedLocation}</p>
              <p className="text-[11px] text-gray-500">Shared Forecast Engine</p>
            </div>
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusColor()}`}>
            {systemStatus}
          </span>
        </div>
      </div>
    </aside>
  );
};
