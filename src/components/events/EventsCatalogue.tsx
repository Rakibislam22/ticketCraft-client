'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Search, X } from 'lucide-react';
import type { Event, PaginatedResponse } from '@/types/api';
import { api } from '@/lib/api';
import { CATEGORIES, CATEGORY_LABELS } from '@/lib/format';
import { queryKeys, type EventFilters } from '@/lib/query-keys';
import { EventCard } from './EventCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';

const SORT_OPTIONS = [
  { value: 'date_asc', label: 'Soonest date' },
  { value: 'date_desc', label: 'Latest date' },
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

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === q) return;
    const timer = setTimeout(() => {
      updateParams({ q: trimmed || null });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    const trimmed = cityInput.trim();
    if (trimmed === city) return;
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
      label: 'Seats available',
      onRemove: () => updateParams({ availableOnly: null }),
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-rust">
          Event Catalogue
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
          Browse upcoming events
        </h1>
      </div>

      <div className="mb-6 rounded-[4px] border border-border bg-surface p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="catalogue-search"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Search events
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-outline"
                aria-hidden="true"
              />
              <input
                id="catalogue-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Title, venue, or city..."
                className="min-h-[42px] w-full rounded-[4px] border border-border bg-surface py-2 pr-3 pl-9 text-base text-ink placeholder:text-outline focus:border-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="catalogue-category"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Category
            </label>
            <select
              id="catalogue-category"
              value={category}
              onChange={(e) => updateParams({ category: e.target.value || null })}
              className="min-h-[42px] w-full rounded-[4px] border border-border bg-surface px-3 py-2 text-base text-ink focus:border-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="catalogue-city"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              City
            </label>
            <input
              id="catalogue-city"
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Any city"
              className="min-h-[42px] w-full rounded-[4px] border border-border bg-surface px-3 py-2 text-base text-ink placeholder:text-outline focus:border-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="catalogue-sort"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Sort by
            </label>
            <select
              id="catalogue-sort"
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="min-h-[42px] w-full rounded-[4px] border border-border bg-surface px-3 py-2 text-base text-ink focus:border-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) =>
                  updateParams({
                    availableOnly: e.target.checked ? 'true' : null,
                  })
                }
                className="h-4 w-4 rounded-[2px] border-border accent-accent"
              />
              <span>Seats available only</span>
            </label>

            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex items-center gap-1 rounded-[2px] border border-border bg-surface-alt px-2 py-1 text-xs font-medium text-ink hover:border-outline"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 text-muted" aria-hidden="true" />
              </button>
            ))}

            {activeChips.length > 0 ? (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-accent hover:text-accent-strong"
              >
                Clear all
              </button>
            ) : null}
          </div>

          <span className="font-mono text-xs text-muted tabular-nums">
            {data ? `${data.meta.total} events` : ''}
            {isFetching ? ' · Updating...' : ''}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-[4px] border border-border bg-surface"
            >
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Could not load events.'
          }
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <div className="space-y-8">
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
        </div>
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
  );
}
