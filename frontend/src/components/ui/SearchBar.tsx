import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Loader2, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGlobalSearch } from '../../api/hooks';
import type { GlobalSearchResult } from '../../types';
import { Badge } from './Badge';

export interface SearchBarProps {
  placeholder?: string;
  className?: string;
  onNavigate?: () => void;
}

const ENTITY_LABEL_MAP: Record<string, string> = {
  shloka: 'Shloka',
  instrument: 'Instrument',
  procedure: 'Procedure',
  disease: 'Disease',
  research: 'Research',
  plant: 'Dravya',
  glossary: 'Glossary',
  knowledge: 'Knowledge',
};

export function SearchBar({
  placeholder = 'Search shlokas, Yantras, Shastras, procedures, diseases...',
  className = '',
  onNavigate,
}: SearchBarProps) {
  const [inputValue, setInputValue] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // 300ms debounce
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(inputValue.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [inputValue]);

  const { data, isFetching, isError } = useGlobalSearch(debouncedQuery);
  const results = data?.results ?? [];

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery]);

  function selectResult(item: GlobalSearchResult) {
    setIsOpen(false);
    setInputValue('');
    setDebouncedQuery('');
    navigate(item.url);
    onNavigate?.();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && event.key !== 'Escape') {
      setIsOpen(true);
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
      }
    } else if (event.key === 'Enter') {
      if (activeIndex >= 0 && results[activeIndex]) {
        event.preventDefault();
        selectResult(results[activeIndex]);
      } else if (inputValue.trim().length >= 2) {
        event.preventDefault();
        setIsOpen(false);
        navigate(`/knowledge?q=${encodeURIComponent(inputValue.trim())}`);
        onNavigate?.();
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  }

  const showDropdown = isOpen && debouncedQuery.length >= 2;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-warm-brown-light"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          aria-controls="sushruta-search-results"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (inputValue.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full rounded-xl border border-gold/50 bg-cream-light py-2 pl-10 pr-9 text-sm text-warm-brown-dark placeholder:text-warm-brown-light/85 shadow-2xs transition-colors focus:border-saffron focus:bg-white focus:outline-none"
        />
        {isFetching ? (
          <Loader2
            className="absolute right-3 h-4 w-4 animate-spin text-saffron-700"
            aria-label="Searching"
          />
        ) : (
          inputValue && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                setDebouncedQuery('');
                setIsOpen(false);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-2.5 rounded-full p-0.5 text-warm-brown-light hover:bg-cream-dark hover:text-warm-brown-dark"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )
        )}
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            id="sushruta-search-results"
            role="listbox"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 z-50 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-gold/50 bg-cream-light shadow-xl"
          >
            {isFetching && results.length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-warm-brown">
                Searching Sushruta Samhita & repositories...
              </div>
            )}

            {isError && (
              <div className="px-4 py-5 text-center text-xs text-warm-brown">
                Live search service is currently unavailable. Try browsing a module from the sidebar or pressing Enter to filter topics.
              </div>
            )}

            {!isFetching && !isError && results.length === 0 && (
              <div className="px-4 py-6 text-center">
                <p className="text-sm font-medium text-dark-teal">
                  No matching entries for &ldquo;{debouncedQuery}&rdquo;
                </p>
                <p className="mt-1 text-xs text-warm-brown-light">
                  Try searching Sanskrit terms (e.g., Yantra, Chedana, Nasa Sandhana) or English names.
                </p>
              </div>
            )}

            {results.length > 0 && (
              <ul className="divide-y divide-gold/20 py-1">
                {results.slice(0, 8).map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const typeLabel =
                    ENTITY_LABEL_MAP[item.entity_type] ?? item.entity_type;

                  return (
                    <li
                      key={`${item.entity_type}-${item.id}`}
                      role="option"
                      aria-selected={isActive}
                    >
                      <button
                        type="button"
                        onClick={() => selectResult(item)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors ${
                          isActive ? 'bg-saffron-50/90' : 'hover:bg-cream'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="teal" size="sm">
                              {typeLabel}
                            </Badge>
                            <span className="font-semibold text-sm text-dark-teal truncate">
                              {item.title}
                            </span>
                            {item.sanskrit_title && (
                              <span className="sanskrit text-xs text-saffron-700 truncate">
                                {item.sanskrit_title}
                              </span>
                            )}
                          </div>
                          {(item.snippet || item.subtitle) && (
                            <p className="mt-1 text-xs text-warm-brown line-clamp-1">
                              {item.snippet ?? item.subtitle}
                            </p>
                          )}
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-gold-dark mt-1"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
