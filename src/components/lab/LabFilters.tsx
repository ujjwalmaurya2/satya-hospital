import React, { useRef } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../lib/cn';

export const LabSearch: React.FC<{ id: string; query: string; onChange: (query: string) => void; className?: string }> = ({ id, query, onChange, className }) => {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">Search tests</label>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-leaf-800" aria-hidden="true" />
      <input
        ref={input}
        id={id}
        type="search"
        value={query}
        onChange={event => onChange(event.target.value)}
        placeholder="Search tests (e.g. CBC, thyroid)"
        className="field-control pl-11 pr-11 max-md:min-h-12 max-md:rounded-2xl max-md:bg-white max-md:text-[15px] placeholder:text-ink-600 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {query && (
        <button type="button" onClick={() => { onChange(''); input.current?.focus(); }} aria-label="Clear search" className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-700 cursor-pointer">
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export const LabCategorySelect: React.FC<{ categories: string[]; value: string; onChange: (value: string) => void }> = ({ categories, value, onChange }) => (
  <label className="flex min-h-11 min-w-0 items-center gap-3 rounded-2xl bg-(--mobile-sage) px-3.5 text-sm font-semibold text-leaf-900 md:hidden">
    <span className="shrink-0">Category</span>
    <select
      value={value}
      onChange={event => onChange(event.target.value)}
      className="min-w-0 flex-1 appearance-none bg-transparent py-2.5 text-sm font-semibold text-leaf-900 outline-none"
      style={{ WebkitAppearance: 'menulist', appearance: 'auto' }}
    >
      {categories.map(category => <option key={category} value={category}>{category === 'All' ? 'All categories' : category}</option>)}
    </select>
  </label>
);
