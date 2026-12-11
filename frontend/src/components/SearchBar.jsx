import { useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';

export default function SearchBar({ onSearch, onReset }) {
  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const activeParams = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '')
    );
    onSearch(activeParams);
  };

  const handleClear = () => {
    const empty = {
      name: '',
      venue: '',
      category: '',
      startDate: '',
      endDate: '',
      minPrice: '',
      maxPrice: ''
    };
    setFilters(empty);
    onReset();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          type="text"
          placeholder="Search event name..."
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />

        <input
          type="text"
          placeholder="Venue..."
          value={filters.venue}
          onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />

        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="theatre">Theatre</option>
          <option value="sports">Sports</option>
          <option value="workshop">Workshop</option>
        </select>

        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min ₹"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            className="w-1/2 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <input
            type="number"
            min="0"
            placeholder="Max ₹"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            className="w-1/2 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 sm:col-span-2">
          <span className="text-xs text-slate-500 whitespace-nowrap">From:</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">To:</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex gap-2 sm:col-span-2 justify-end">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition"
          >
            <Search className="w-4 h-4" /> Filter Events
          </button>
        </div>
      </div>
    </form>
  );
}

