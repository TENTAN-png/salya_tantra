import { Filter, Search, X } from 'lucide-react';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterGroup {
  key: string;
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
}

export interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  categories?: FilterOption[];
  selectedCategory?: string;
  onCategoryChange?: (value: string) => void;
  selectFilters?: FilterGroup[];
  sortOptions?: FilterOption[];
  selectedSort?: string;
  onSortChange?: (value: string) => void;
  totalCount?: number;
  onClearAll?: () => void;
  className?: string;
}

export function FilterBar({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Filter by name, Sanskrit term, or reference...',
  categories,
  selectedCategory = '',
  onCategoryChange,
  selectFilters,
  sortOptions,
  selectedSort = '',
  onSortChange,
  totalCount,
  onClearAll,
  className = '',
}: FilterBarProps) {
  const hasActiveFilters =
    Boolean(searchValue.trim()) ||
    Boolean(selectedCategory) ||
    Boolean(selectFilters?.some((f) => Boolean(f.value)));

  return (
    <div
      className={`rounded-2xl border border-gold/40 bg-cream-light/90 p-4 shadow-xs space-y-3 ${className}`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search input */}
        {onSearchChange && (
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-brown-light"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full rounded-xl border border-gold/45 bg-cream py-2 pl-9 pr-9 text-sm text-warm-brown-dark placeholder:text-warm-brown-light/80 focus:border-dark-teal focus:outline-none"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-warm-brown-light hover:bg-cream-dark hover:text-warm-brown-dark"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Dropdown filter groups */}
        {selectFilters && selectFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {selectFilters.map((group) => (
              <label key={group.key} className="inline-flex items-center gap-1.5 text-xs">
                <span className="font-medium text-warm-brown sr-only sm:not-sr-only">
                  {group.label}:
                </span>
                <select
                  value={group.value}
                  onChange={(e) => group.onChange(e.target.value)}
                  aria-label={group.label}
                  className="rounded-xl border border-gold/45 bg-cream px-3 py-2 text-sm text-warm-brown-dark focus:border-dark-teal focus:outline-none"
                >
                  <option value="">All {group.label}</option>
                  {group.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        )}

        {/* Sort selector */}
        {sortOptions && sortOptions.length > 0 && onSortChange && (
          <div className="flex items-center gap-2">
            <select
              value={selectedSort}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort results"
              className="rounded-xl border border-gold/45 bg-cream px-3 py-2 text-sm text-warm-brown-dark focus:border-dark-teal focus:outline-none"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Category pills + count / reset row */}
      {(categories?.length || totalCount !== undefined || hasActiveFilters) && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {categories && categories.length > 0 && onCategoryChange ? (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Category filter"
            >
              <span className="inline-flex items-center gap-1 text-xs font-medium text-warm-brown mr-1">
                <Filter className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              </span>
              <button
                type="button"
                onClick={() => onCategoryChange('')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors border ${
                  selectedCategory === ''
                    ? 'bg-dark-teal text-cream border-dark-teal'
                    : 'bg-cream text-warm-brown border-gold/40 hover:border-saffron/60 hover:text-dark-teal'
                }`}
              >
                All
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => onCategoryChange(active ? '' : cat.value)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors border ${
                      active
                        ? 'bg-dark-teal text-cream border-dark-teal'
                        : 'bg-cream text-warm-brown border-gold/40 hover:border-saffron/60 hover:text-dark-teal'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3 text-xs text-warm-brown">
            {totalCount !== undefined && (
              <span className="font-medium">
                {totalCount} {totalCount === 1 ? 'record' : 'records'}
              </span>
            )}
            {hasActiveFilters && onClearAll && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1 font-medium text-saffron-700 hover:text-saffron-600 underline underline-offset-2"
              >
                <X className="h-3 w-3" />
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
