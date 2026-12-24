'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
} from 'lucide-react';
import type { Event } from '@/types/api';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  formatEventDate,
  formatMoney,
} from '@/lib/format';
import { Button } from '@/components/ui/Button';

interface InteractiveHeroProps {
  events: Event[];
}

export function InteractiveHero({ events }: InteractiveHeroProps) {
  const spotlightEvents = events.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const safeIndex =
    spotlightEvents.length > 0 ? activeIndex % spotlightEvents.length : 0;

  useEffect(() => {
    if (spotlightEvents.length <= 1 || isPaused) {
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % spotlightEvents.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [spotlightEvents.length, isPaused]);

  function goPrev() {
    if (spotlightEvents.length <= 1) return;
    setActiveIndex((prev) =>
      prev === 0 ? spotlightEvents.length - 1 : prev - 1,
    );
  }

  function goNext() {
    if (spotlightEvents.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % spotlightEvents.length);
  }

  return (
    <section className="overflow-hidden rounded-[4px] border border-border bg-surface">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-rust">
            Featured Box Office · Bangladesh
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-[42px] sm:leading-[48px]">
            Live concerts, tech summits, and studio workshops.
          </h1>
          <p className="mt-3 max-w-xl text-base text-muted">
            Browse verified venues across Bangladesh with real-time seat
            inventory and instant digital ticket delivery.
          </p>

          <form
            action="/events"
            method="GET"
            className="mt-6 flex flex-col gap-2.5 sm:flex-row"
            role="search"
            aria-label="Search events"
          >
            <label htmlFor="home-search" className="sr-only">
              Search by title, venue, or city
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-outline"
                aria-hidden="true"
              />
              <input
                id="home-search"
                name="q"
                type="search"
                placeholder="Title, venue, or city (e.g. Dhaka)..."
                className="min-h-[42px] w-full rounded-[4px] border border-border bg-surface py-2 pr-3 pl-9 text-base text-ink placeholder:text-outline transition-colors duration-100 focus:border-outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              />
            </div>
            <Button type="submit" className="sm:px-6">
              Search Events
            </Button>
          </form>

          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            aria-label="Browse by category"
          >
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/events?category=${category}`}
                className="rounded-[2px] border border-border bg-surface-alt px-2.5 py-1 text-xs font-medium text-muted transition-all duration-150 hover:-translate-y-0.5 hover:border-outline hover:bg-surface hover:text-ink motion-reduce:transform-none"
              >
                {CATEGORY_LABELS[category]}
              </Link>
            ))}
          </div>
        </div>

        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          className="flex flex-col justify-between overflow-hidden border-t border-border bg-surface-alt p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l"
        >
          {spotlightEvents.length > 0 ? (
            <div className="flex h-full flex-col justify-between">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
                    Spotlight {String(safeIndex + 1).padStart(2, '0')} /{' '}
                    {String(spotlightEvents.length).padStart(2, '0')}
                  </span>
                  {spotlightEvents.length > 1 ? (
                    <div
                      className="flex items-center gap-1"
                      role="tablist"
                      aria-label="Spotlight slides"
                    >
                      {spotlightEvents.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === safeIndex}
                          aria-label={`Show spotlight ${idx + 1}`}
                          onClick={() => setActiveIndex(idx)}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === safeIndex
                              ? 'w-5 bg-accent'
                              : 'w-1.5 bg-border hover:bg-outline'
                          }`}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>

                {spotlightEvents.length > 1 ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous spotlight event"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-border bg-surface text-ink transition-colors duration-100 hover:border-outline hover:bg-surface-high"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next spotlight event"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-border bg-surface text-ink transition-colors duration-100 hover:border-outline hover:bg-surface-high"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="overflow-hidden">
                <div
                  className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
                  style={{ transform: `translateX(-${safeIndex * 100}%)` }}
                >
                  {spotlightEvents.map((item) => (
                    <div
                      key={item.id}
                      className="flex w-full shrink-0 flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-video overflow-hidden rounded-[4px] border border-border bg-surface">
                          {item.imageUrl ? (
                            <Link
                              href={`/events/${item.id}`}
                              className="group block h-full w-full"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none"
                              />
                            </Link>
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase text-outline">
                              {CATEGORY_LABELS[item.category]} · {item.city}
                            </div>
                          )}
                          <span className="absolute top-2.5 right-2.5 rounded-[2px] border border-border bg-surface/95 px-2 py-0.5 font-mono text-[11px] font-bold text-rust tabular-nums">
                            {item.availableSeats === 0
                              ? 'Sold out'
                              : `${item.availableSeats} seats left`}
                          </span>
                        </div>

                        <h2 className="mt-3 line-clamp-1 font-display text-xl font-bold text-ink">
                          {item.title}
                        </h2>
                        <p className="mt-1 line-clamp-2 text-sm text-muted">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-4 space-y-3 border-t border-border pt-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                          <span className="flex items-center gap-1.5 font-mono">
                            <Calendar
                              className="h-3.5 w-3.5 text-ink"
                              aria-hidden="true"
                            />
                            {formatEventDate(item.startsAt)}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin
                              className="h-3.5 w-3.5 text-ink"
                              aria-hidden="true"
                            />
                            {item.city}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-lg font-bold text-ink tabular-nums">
                            {formatMoney(item.priceMinor, item.currency)}
                          </span>

                          <Link
                            href={`/events/${item.id}`}
                            className="group inline-flex min-h-[38px] items-center gap-1.5 rounded-[4px] bg-accent px-4 text-sm font-semibold text-white transition-colors duration-100 hover:bg-accent-strong"
                          >
                            <span>Select Tickets</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col justify-between">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
                  Box Office
                </span>
                <h2 className="mt-3 font-display text-2xl font-bold text-ink">
                  Verified event listings
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Every listing is reviewed before going on sale. Seats are
                  reserved atomically during checkout.
                </p>
              </div>
              <Link
                href="/events"
                className="group mt-6 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[4px] bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
              >
                <span>Browse Catalogue</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
