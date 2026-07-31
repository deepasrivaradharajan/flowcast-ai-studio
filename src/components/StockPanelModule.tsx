import React, { useState } from 'react';
import {
  Package,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle,
  ArrowUpRight,
  RefreshCw,
  Info,
  DollarSign,
  Calendar,
  Layers,
  ShoppingBag,
} from 'lucide-react';
import { Product } from '../types';

interface StockPanelModuleProps {
  products: Product[];
  onTriggerReorder: (sku: string, qty?: number) => void;
}

export const StockPanelModule: React.FC<StockPanelModuleProps> = ({
  products,
  onTriggerReorder,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedProductDetail, setSelectedProductDetail] = useState<Product | null>(null);
  const [reorderingSku, setReorderingSku] = useState<string | null>(null);

  // Categories list
  const categories = ['All', 'Electronics', 'Apparel', 'Home Goods', 'Perishables', 'Industrial'];
  const statuses = ['All', 'Critical Stockout', 'Reorder Soon', 'Healthy', 'Overstocked'];

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || p.reorder_status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleReorderClick = async (p: Product) => {
    setReorderingSku(p.sku);
    await onTriggerReorder(p.sku, p.suggested_reorder_qty);
    setReorderingSku(null);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Module Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 rounded-lg bg-[#0F6B5C]/10 text-[#0F6B5C]">
              <Package className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Smart Stock Panel</h2>
              <p className="text-xs text-gray-500">
                Inventory depletion dates and automated reorder alerts computed directly from demand forecasts.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats Pills */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="bg-red-50 border border-red-200 text-[#C0392B] px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5">
            <AlertTriangle className="w-4 h-4" />
            <span>
              {products.filter((p) => p.reorder_status === 'Critical Stockout' || p.reorder_status === 'Reorder Soon').length} Critical SKUs
            </span>
          </div>
          <div className="bg-green-50 border border-green-200 text-green-800 px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5">
            <CheckCircle className="w-4 h-4" />
            <span>{products.filter((p) => p.reorder_status === 'Healthy').length} Healthy SKUs</span>
          </div>
        </div>
      </div>

      {/* Filters & Search Controls */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-xs">
        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            id="stock-search-input"
            type="text"
            placeholder="Search SKU or product name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#0F6B5C]"
          />
        </div>

        {/* Category & Status Filter Dropdowns */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="flex items-center space-x-1.5 text-xs text-gray-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Category:</span>
            <select
              id="stock-category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-gray-800 focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-gray-500">
            <span>Status:</span>
            <select
              id="stock-status-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-gray-800 focus:outline-none"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 font-semibold uppercase tracking-wider">
                <th className="p-3.5 pl-5">SKU & Product Name</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5 text-right">Current Stock</th>
                <th className="p-3.5 text-right">Daily Drain Rate</th>
                <th className="p-3.5 text-center">Predicted Depletion</th>
                <th className="p-3.5 text-center">Reorder Status Badge</th>
                <th className="p-3.5 text-center pr-5">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p) => {
                  const isReordering = reorderingSku === p.sku;
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                      {/* SKU & Name */}
                      <td className="p-3.5 pl-5">
                        <button
                          onClick={() => setSelectedProductDetail(p)}
                          className="text-left group cursor-pointer"
                        >
                          <div className="font-bold text-gray-900 group-hover:text-[#0F6B5C] transition-colors">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-gray-400 font-mono">{p.sku}</div>
                        </button>
                      </td>

                      {/* Category */}
                      <td className="p-3.5">
                        <span className="inline-block px-2 py-0.5 rounded bg-gray-100 text-gray-600 font-medium text-[11px]">
                          {p.category}
                        </span>
                      </td>

                      {/* Current Stock */}
                      <td className="p-3.5 text-right font-bold text-gray-900">
                        {p.current_stock.toLocaleString()}
                        <span className="block text-[10px] text-gray-400 font-normal">
                          Threshold: {p.reorder_threshold}
                        </span>
                      </td>

                      {/* Daily Drain Rate */}
                      <td className="p-3.5 text-right font-semibold text-gray-700">
                        ~{p.daily_avg_demand} <span className="text-[10px] text-gray-400 font-normal">/day</span>
                      </td>

                      {/* Predicted Depletion */}
                      <td className="p-3.5 text-center">
                        <div className="font-semibold text-gray-900">{p.predicted_depletion_date}</div>
                        <div className="text-[10px] text-[#0F6B5C] font-bold">
                          {p.days_until_depletion} days of supply left
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="p-3.5 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            p.reorder_status === 'Critical Stockout'
                              ? 'bg-red-100 text-[#C0392B]'
                              : p.reorder_status === 'Reorder Soon'
                              ? 'bg-[#E8A33D]/20 text-[#9e620d]'
                              : p.reorder_status === 'Overstocked'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {p.reorder_status === 'Reorder Soon' ? `Reorder in ${p.days_until_depletion} days` : p.reorder_status}
                        </span>
                      </td>

                      {/* Quick Action */}
                      <td className="p-3.5 text-center pr-5">
                        <button
                          id={`btn-reorder-${p.sku}`}
                          onClick={() => handleReorderClick(p)}
                          disabled={isReordering}
                          className="inline-flex items-center space-x-1 px-3 py-1 bg-[#0F6B5C] hover:bg-[#0c574b] text-white text-[11px] font-bold rounded-lg shadow-xs transition-colors disabled:opacity-50"
                        >
                          {isReordering ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <ShoppingBag className="w-3 h-3" />
                          )}
                          <span>+{p.suggested_reorder_qty} Restock</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500 text-xs">
                    No products matched your search or filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SKU Detail Drawer / Modal */}
      {selectedProductDetail && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 border border-gray-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-[#0F6B5C] uppercase tracking-wider">SKU Insights Drawer</span>
                <h3 className="text-lg font-bold text-gray-900">{selectedProductDetail.name}</h3>
                <p className="text-xs text-gray-400 font-mono">{selectedProductDetail.sku}</p>
              </div>
              <button
                onClick={() => setSelectedProductDetail(null)}
                className="text-gray-400 hover:text-gray-700 font-bold text-sm px-2 py-1 rounded"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 font-medium block">Current Stock</span>
                <span className="text-lg font-bold text-gray-900">{selectedProductDetail.current_stock} units</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 font-medium block">Supplier Lead Time</span>
                <span className="text-lg font-bold text-gray-900">{selectedProductDetail.supplier_lead_time_days} days</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 font-medium block">Unit Cost</span>
                <span className="text-lg font-bold text-gray-900">${selectedProductDetail.unit_cost.toFixed(2)}</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                <span className="text-gray-500 font-medium block">Suggested Reorder</span>
                <span className="text-lg font-bold text-[#0F6B5C]">+{selectedProductDetail.suggested_reorder_qty} units</span>
              </div>
            </div>

            <div className="p-3 bg-[#0F6B5C]/10 border border-[#0F6B5C]/20 rounded-lg text-xs text-[#0F6B5C]">
              <p className="font-bold mb-0.5">Depletion Prediction Note:</p>
              <p className="text-[11px]">
                At a forecasted drain of ~{selectedProductDetail.daily_avg_demand} units/day, stock will deplete on{' '}
                <strong>{selectedProductDetail.predicted_depletion_date}</strong>. Order now to arrive before lead time expires.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setSelectedProductDetail(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleReorderClick(selectedProductDetail);
                  setSelectedProductDetail(null);
                }}
                className="px-4 py-2 bg-[#0F6B5C] text-white rounded-lg text-xs font-semibold hover:bg-[#0c574b]"
              >
                Initiate Reorder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
