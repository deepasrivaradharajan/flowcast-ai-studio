import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { Header } from './components/Header';
import { UnifiedDashboard } from './components/UnifiedDashboard';
import { DemandForecastModule } from './components/DemandForecastModule';
import { StockPanelModule } from './components/StockPanelModule';
import { WorkforcePredictorModule } from './components/WorkforcePredictorModule';
import { FleetFlowModule } from './components/FleetFlowModule';
import { SettingsModule } from './components/SettingsModule';
import { LogOrderModal } from './components/LogOrderModal';
import { DemandSimulationModal } from './components/DemandSimulationModal';

import {
  LocationId,
  ForecastingModel,
  UnifiedSummary,
  DemandForecastDay,
  Product,
  StaffScheduleDay,
  RouteItem,
  SimulationConfig,
} from './types';

import {
  fetchSummary,
  fetchForecast,
  fetchStock,
  fetchWorkforce,
  fetchFleet,
  logNewOrder,
  simulateDemand,
  triggerReorder,
  adjustWorkforce,
  rerouteFleet,
  resetDatabaseSeed,
} from './api';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedLocation, setSelectedLocation] = useState<LocationId>('Central Hub');
  const [forecastDays, setForecastDays] = useState<number>(14);
  const [currentModel, setCurrentModel] = useState<ForecastingModel>('linear_regression');

  // Core Data States
  const [summary, setSummary] = useState<UnifiedSummary | null>(null);
  const [forecast, setForecast] = useState<DemandForecastDay[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [workforce, setWorkforce] = useState<StaffScheduleDay[]>([]);
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [activeSimulation, setActiveSimulation] = useState<SimulationConfig | null>(null);

  // Loading & Modal States
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLogOrderModalOpen, setIsLogOrderModalOpen] = useState<boolean>(false);
  const [isSimulationModalOpen, setIsSimulationModalOpen] = useState<boolean>(false);

  // Fetch all operational data off the shared engine
  const loadAllData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [sumRes, fcRes, stRes, wfRes, flRes] = await Promise.all([
        fetchSummary(selectedLocation),
        fetchForecast(selectedLocation, forecastDays, currentModel),
        fetchStock(selectedLocation),
        fetchWorkforce(selectedLocation),
        fetchFleet(selectedLocation),
      ]);

      setSummary(sumRes);
      setForecast(fcRes.forecast);
      setActiveSimulation(fcRes.simulation);
      setProducts(stRes.products);
      setWorkforce(wfRes.workforce);
      setRoutes(flRes.routes);
    } catch (err) {
      console.error('Error fetching FlowCast operational data:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedLocation, forecastDays, currentModel]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Handlers
  const handleLogOrder = async (payload: {
    sku: string;
    quantity: number;
    channel: 'E-Commerce' | 'B2B Wholesale' | 'In-Store Retail' | 'Express';
    location: LocationId;
  }) => {
    await logNewOrder(payload);
    await loadAllData();
  };

  const handleSimulateDemand = async (payload: {
    multiplier: number;
    eventName: string;
    durationDays: number;
    active: boolean;
  }) => {
    await simulateDemand(payload);
    await loadAllData();
  };

  const handleTriggerReorder = async (sku: string, addQty?: number) => {
    await triggerReorder(sku, addQty);
    await loadAllData();
  };

  const handleAdjustWorkforce = async (
    date: string,
    role: 'warehouse' | 'pickers' | 'drivers',
    delta: number
  ) => {
    await adjustWorkforce(date, selectedLocation, role, delta);
    await loadAllData();
  };

  const handleRerouteFleet = async (routeId: string, targetCap?: number, newVehicle?: string) => {
    await rerouteFleet(routeId, targetCap, newVehicle);
    await loadAllData();
  };

  const handleResetSeedData = async () => {
    setIsRefreshing(true);
    await resetDatabaseSeed();
    await loadAllData();
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1F2937] flex font-sans antialiased selection:bg-[#0F6B5C] selection:text-white">
      {/* Left Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedLocation={selectedLocation}
        systemStatus={summary ? summary.system_status : 'Optimal'}
        activeSimulation={Boolean(activeSimulation?.active)}
        onOpenSimulationModal={() => setIsSimulationModalOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Header Bar */}
        <Header
          selectedLocation={selectedLocation}
          setSelectedLocation={setSelectedLocation}
          forecastDays={forecastDays}
          setForecastDays={setForecastDays}
          onOpenLogOrderModal={() => setIsLogOrderModalOpen(true)}
          onOpenSimulationModal={() => setIsSimulationModalOpen(true)}
          onResetSeed={handleResetSeedData}
          isRefreshing={isRefreshing}
          activeSimulation={Boolean(activeSimulation?.active)}
        />

        {/* View Routing */}
        <main className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="p-12 text-center text-gray-500 font-medium">
              Booting FlowCast Predictive Engine...
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <UnifiedDashboard
                  summary={summary}
                  forecast={forecast}
                  products={products}
                  workforce={workforce}
                  routes={routes}
                  setActiveTab={setActiveTab}
                  onOpenSimulationModal={() => setIsSimulationModalOpen(true)}
                  onOpenLogOrderModal={() => setIsLogOrderModalOpen(true)}
                />
              )}

              {activeTab === 'forecast' && (
                <DemandForecastModule
                  forecast={forecast}
                  currentModel={currentModel}
                  setCurrentModel={setCurrentModel}
                  selectedLocation={selectedLocation}
                  forecastDays={forecastDays}
                  setForecastDays={setForecastDays}
                  activeSimulation={activeSimulation}
                  onOpenSimulationModal={() => setIsSimulationModalOpen(true)}
                />
              )}

              {activeTab === 'stock' && (
                <StockPanelModule
                  products={products}
                  onTriggerReorder={handleTriggerReorder}
                />
              )}

              {activeTab === 'workforce' && (
                <WorkforcePredictorModule
                  workforce={workforce}
                  selectedLocation={selectedLocation}
                  onAdjustWorkforce={handleAdjustWorkforce}
                />
              )}

              {activeTab === 'fleet' && (
                <FleetFlowModule
                  routes={routes}
                  selectedLocation={selectedLocation}
                  onRerouteFleet={handleRerouteFleet}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsModule
                  onResetSeed={handleResetSeedData}
                  isRefreshing={isRefreshing}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      <LogOrderModal
        products={products}
        selectedLocation={selectedLocation}
        isOpen={isLogOrderModalOpen}
        onClose={() => setIsLogOrderModalOpen(false)}
        onLogOrder={handleLogOrder}
      />

      <DemandSimulationModal
        isOpen={isSimulationModalOpen}
        activeSimulation={activeSimulation}
        onClose={() => setIsSimulationModalOpen(false)}
        onSimulate={handleSimulateDemand}
      />
    </div>
  );
}
