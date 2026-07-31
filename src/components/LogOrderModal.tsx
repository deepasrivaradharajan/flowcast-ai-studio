import React, { useState } from 'react';
import { ShoppingBag, Plus, Check } from 'lucide-react';
import { Product, LocationId } from '../types';

interface LogOrderModalProps {
  products: Product[];
  selectedLocation: LocationId;
  isOpen: boolean;
  onClose: () => void;
  onLogOrder: (payload: {
    sku: string;
    quantity: number;
    channel: 'E-Commerce' | 'B2B Wholesale' | 'In-Store Retail' | 'Express';
    location: LocationId;
  }) => Promise<void>;
}

export const LogOrderModal: React.FC<LogOrderModalProps> = ({
  products,
  selectedLocation,
  isOpen,
  onClose,
  onLogOrder,
}) => {
  const [selectedSku, setSelectedSku] = useState<string>(
    products[0] ? products[0].sku : 'SKU-ELEC-101'
  );
  const [quantity, setQuantity] = useState<number>(25);
  const [channel, setChannel] = useState<'E-Commerce' | 'B2B Wholesale' | 'In-Store Retail' | 'Express'>('E-Commerce');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMsg(null);
    try {
      await onLogOrder({
        sku: selectedSku,
        quantity: Number(quantity),
        channel,
        location: selectedLocation,
      });
      setSuccessMsg(`Order logged! ${quantity} units deducted from stock.`);
      setTimeout(() => {
        setIsSubmitting(false);
        setSuccessMsg(null);
        onClose();
      }, 1200);
    } catch (err) {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 border border-gray-200 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-[#0F6B5C]/10 text-[#0F6B5C]">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-bold text-gray-900">Log Real Order</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 font-bold text-sm"
          >
            ✕
          </button>
        </div>

        {successMsg ? (
          <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-xs font-bold flex items-center space-x-2">
            <Check className="w-4 h-4 text-green-600" />
            <span>{successMsg}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-700 font-bold mb-1">Select Product SKU</label>
              <select
                id="modal-sku-select"
                value={selectedSku}
                onChange={(e) => setSelectedSku(e.target.value)}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold text-gray-900 focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.sku}>
                    {p.name} ({p.sku}) — Current Stock: {p.current_stock}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">Order Quantity</label>
              <input
                id="modal-qty-input"
                type="number"
                min={1}
                max={500}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold text-gray-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">Sales Channel</label>
              <select
                id="modal-channel-select"
                value={channel}
                onChange={(e) =>
                  setChannel(
                    e.target.value as 'E-Commerce' | 'B2B Wholesale' | 'In-Store Retail' | 'Express'
                  )
                }
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold text-gray-900 focus:outline-none"
              >
                <option value="E-Commerce">E-Commerce Web Shop</option>
                <option value="B2B Wholesale">B2B Wholesale Partner</option>
                <option value="In-Store Retail">In-Store Retail Location</option>
                <option value="Express">Express Same-Day Order</option>
              </select>
            </div>

            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 text-[11px]">
              Logging this order records historical volume and immediately depletes the SKU stock level.
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-[#0F6B5C] text-white rounded-lg text-xs font-semibold hover:bg-[#0c574b] transition-colors"
              >
                {isSubmitting ? 'Logging...' : 'Submit Order'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
