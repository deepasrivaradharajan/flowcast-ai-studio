import React, { useState } from 'react';
import { Zap, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';
import { SimulationConfig } from '../types';

interface DemandSimulationModalProps {
  isOpen: boolean;
  activeSimulation: SimulationConfig | null;
  onClose: () => void;
  onSimulate: (payload: {
    multiplier: number;
    eventName: string;
    durationDays: number;
    active: boolean;
  }) => Promise<void>;
}

export const DemandSimulationModal: React.FC<DemandSimulationModalProps> = ({
  isOpen,
  activeSimulation,
  onClose,
  onSimulate,
}) => {
  const [multiplier, setMultiplier] = useState<number>(
    activeSimulation?.multiplier || 1.3
  );
  const [eventName, setEventName] = useState<string>(
    activeSimulation?.eventName || 'Flash Sale Promotion'
  );
  const [durationDays, setDurationDays] = useState<number>(
    activeSimulation?.durationDays || 7
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleApplyPreset = (name: string, mult: number) => {
    setEventName(name);
    setMultiplier(mult);
  };

  const handleToggle = async (activeState: boolean) => {
    setIsSubmitting(true);
    await onSimulate({
      multiplier: Number(multiplier),
      eventName,
      durationDays: Number(durationDays),
      active: activeState,
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 border border-gray-200 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-[#E8A33D]/20 text-[#E8A33D]">
              <Zap className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-bold text-gray-900">Demand Surge Simulator</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 font-bold text-sm">
            ✕
          </button>
        </div>

        <p className="text-xs text-gray-600">
          Simulate a demand surge or marketing promotion event to observe the instant ripple effects across stock reorders, staffing gaps, and fleet overloads.
        </p>

        {/* Surge Presets */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold text-gray-500 uppercase">Quick Surge Presets</label>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleApplyPreset('Flash Sale Promo', 1.25)}
              className="p-2 border rounded-lg bg-gray-50 hover:bg-gray-100 font-semibold text-gray-800 text-center"
            >
              +25% Flash Sale
            </button>
            <button
              type="button"
              onClick={() => handleApplyPreset('Black Friday Surge', 1.5)}
              className="p-2 border rounded-lg bg-gray-50 hover:bg-gray-100 font-semibold text-gray-800 text-center"
            >
              +50% Black Friday
            </button>
            <button
              type="button"
              onClick={() => handleApplyPreset('Supply Shock / Weather', 1.35)}
              className="p-2 border rounded-lg bg-gray-50 hover:bg-gray-100 font-semibold text-gray-800 text-center"
            >
              +35% Weather Peak
            </button>
          </div>
        </div>

        {/* Custom Form Controls */}
        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-gray-700 font-bold mb-1">Event Name / Label</label>
            <input
              type="text"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold text-gray-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-bold mb-1">
              Demand Multiplier: <span className="text-[#E8A33D]">{multiplier}x (+{Math.round((multiplier - 1) * 100)}%)</span>
            </label>
            <input
              type="range"
              min={1.0}
              max={2.0}
              step={0.05}
              value={multiplier}
              onChange={(e) => setMultiplier(Number(e.target.value))}
              className="w-full accent-[#E8A33D]"
            />
          </div>
        </div>

        <div className="p-3 bg-[#E8A33D]/10 border border-[#E8A33D]/30 rounded-lg text-xs text-[#825411]">
          <p className="font-bold">Unified Connection Notice:</p>
          <p className="text-[11px] mt-0.5">
            When activated, the shared demand forecast curve will scale up, which in turn accelerates stock depletion, increases recommended staff, and expands route delivery load.
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={() => handleToggle(false)}
            disabled={isSubmitting}
            className="px-3.5 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            Reset to Baseline (1.0x)
          </button>
          <button
            type="button"
            onClick={() => handleToggle(true)}
            disabled={isSubmitting}
            className="px-4 py-2 bg-[#E8A33D] text-white rounded-lg text-xs font-semibold hover:bg-[#d49230] transition-colors"
          >
            {isSubmitting ? 'Applying Surge...' : 'Activate Simulation'}
          </button>
        </div>
      </div>
    </div>
  );
};
