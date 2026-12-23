'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Filter, Search, X } from 'lucide-react';
import type { Event, PaginatedResponse } from '@/types/api';
import { api } from '@/lib/api';
import { CATEGORIES, CATEGORY_LABELS } from '@/lib/format';
import { queryKeys, type EventFilters } from '@/lib/query-keys';
import { EventCard } from './EventCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';

const SORT_OPTIONS = [
  { value: 'date_asc', label: 'Date: soonest first' },
  { value: 'date_desc', label: 'Date: latest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest listed' },
];

export function EventsCatalogue() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const city = searchParams.get('city') ?? '';
  const availableOnly = searchParams.get('availableOnly') === 'true';
  const sort = searchParams.get('sort') ?? 'date_asc';
  const pageParam = Number(searchParams.get('page') ?? '1');
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const [searchInput, setSearchInput] = useState(q);
  const [cityInput, setCityInput] = useState(city);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  function updateParams(updates: Record<string, string | null>, resetPage = true) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '') {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    if (resetPage) {
      next.delete('page');
    }
    const qs = next.toString();
    router.replace(qs ? `/events?${qs}` : '/events', { scroll: false });
  }

  // Debounce search query updates (400 ms) so typing does not spam the API.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === q) {
      return;
    }
    const timer = setTimeout(() => {
      updateParams({ q: trimmed || null });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    const trimmed = cityInput.trim();
    if (trimmed === city) {
      return;
    }
    const timer = setTimeout(() => {
      updateParams({ city: trimmed || null });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityInput]);

  const filters: EventFilters = {
    q: q || undefined,
    category: category || undefined,
    city: city || undefined,
    availableOnly: availableOnly || undefined,
    sort,
    page,
    limit: 9,
  };

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: queryKeys.events(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.q) params.set('q', filters.q);
      if (filters.category) params.set('category', filters.category);
      if (filters.city) params.set('city', filters.city);
      if (filters.availableOnly) params.set('availableOnly', 'true');
      if (filters.sort) params.set('sort', filters.sort);
      params.set('page', String(page));
      params.set('limit', '9');

      const res = await api.get<PaginatedResponse<Event>>(
        `/events?${params.toString()}`,
      );
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  function clearAllFilters() {
    setSearchInput('');
    setCityInput('');
    router.replace('/events', { scroll: false });
  }

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (q) {
    activeChips.push({
      label: `Search: ${q}`,
      onRemove: () => {
        setSearchInput('');
        updateParams({ q: null });
      },
    });
  }
  if (category) {
    const label =
      CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] ?? category;
    activeChips.push({
      label: `Category: ${label}`,
      onRemove: () => updateParams({ category: null }),
    });
  }
  if (city) {
    activeChips.push({
      label: `City: ${city}`,
      onRemove: () => {
        setCityInput('');
        updateParams({ city: null });
      },
    });
  }
  if (availableOnly) {
    activeChips.push({
      label: 'Available seats only',
      onRemove: () => updateParams({ availableOnly: null }),
    });
  }

  const filterPanel = (
    <div className="space-y-5 rounded-[8px] border border-border bg-surface p-4">
      <Select
        label="Category"
        value={category}
        onChange={(e) => updateParams({ category: e.target.value || null })}
      >
        <option value="">All categories</option>
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {CATEGORY_LABELS[cat]}
          </option>
        ))}
      </Select>

      <div className="space-y-1.5">
        <label htmlFor="filter-city" className="block text-sm font-medium text-ink">
          City
        </label>
        <input
          id="filter-city"
          type="text"
          value={cityInput}
          onChange={(e) => setCityInput(e.target.value)}
          placeholder="e.g. Dhaka"
          className="min-h-[44px] w-full rounded-[8px] border border-border bg-surface px-3 py-2 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-ink">
        <input
          type="checkbox"
          checked={availableOnly}
          onChange={(e) =>
            updateParams({ availableOnly: e.target.checked ? 'true' : null })
          }
          className="h-4 w-4 rounded border-border accent-accent"
        />
        <span>Only events with seats left</span>
      </label>

      {activeChips.length > 0 ? (
        <Button
          variant="secondary"
          onClick={clearAllFilters}
          className="w-full"
        >
          Clear all filters
        </Button>
      ) : null}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="mb-6 flex flex-col gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Browse events
          </h1>
          <p className="mt-1 text-sm text-muted">
            Search approved upcoming events across Bangladesh.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="relative flex-1">
            <label htmlFor="catalogue-search" className="sr-only">
              Search events
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="catalogue-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, venue, or city"
              className="min-h-[44px] w-full rounded-[8px] border border-border bg-surface py-2 pr-3 pl-10 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="w-full sm:w-52">
              <label htmlFor="catalogue-sort" className="sr-only">
                Sort events
              </label>
              <select
                id="catalogue-sort"
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="min-h-[44px] w-full rounded-[8px] border border-border bg-surface px-3 py-2 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-border bg-surface px-3.5 text-sm font-medium text-ink hover:bg-surface-alt lg:hidden"
            >
              <Filter className="h-4 w-4" aria-hidden="true" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {mobileFiltersOpen ? (
          <div className="lg:hidden">{filterPanel}</div>
        ) : null}

        {activeChips.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[6px] border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:bg-surface-alt"
              >
                <span>{chip.label}</span>
                <X className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-2 text-xs font-medium text-accent hover:text-accent-strong"
            >
              Clear all
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="hidden w-64 shrink-0 lg:block" aria-label="Event filters">
          {filterPanel}
        </aside>

        <div className="min-w-0 flex-1 space-y-6">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-[8px] border border-border bg-surface"
                >
                  <Skeleton className="aspect-video w-full rounded-none" />
                  <div className="space-y-3 p-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <ErrorState
              message={
                error instanceof Error
                  ? error.message
                  : 'Could not load events.'
              }
              onRetry={() => refetch()}
            />
          ) : data && data.data.length > 0 ? (
            <>
              <div className="flex items-center justify-between text-sm text-muted">
                <span className="tabular-nums">
                  {data.meta.total} {data.meta.total === 1 ? 'event' : 'events'} found
                </span>
                {isFetching ? <span>Updating...</span> : null}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.data.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>

              <Pagination
                page={data.meta.page}
                limit={data.meta.limit}
                total={data.meta.total}
                totalPages={data.meta.totalPages}
                onPageChange={(nextPage) =>
                  updateParams({ page: String(nextPage) }, false)
                }
              />
            </>
          ) : (
            <EmptyState
              message="No events match these filters."
              action={
                <Button variant="secondary" onClick={clearAllFilters}>
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
