import { Search, X } from 'lucide-react';
import { useJobs } from '../../contexts/JobsContext';

export function SearchBar() {
  const { filters, setFilters } = useJobs();

  return (
    <div className="relative">
      <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        type="text"
        placeholder="Search jobs, companies, skills..."
        value={filters.query}
        onChange={e => setFilters({ query: e.target.value })}
        className="w-full pl-11 pr-10 py-3 bg-white border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-150 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 shadow-sm"
      />
      {filters.query && (
        <button
          onClick={() => setFilters({ query: '' })}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
