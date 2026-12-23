export interface EventFilters {
  q?: string;
  category?: string;
  city?: string;
  minPrice?: string;
  maxPrice?: string;
  from?: string;
  to?: string;
  availableOnly?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export const queryKeys = {
  events: (filters: EventFilters) => ['events', filters] as const,
  event: (id: string) => ['event', id] as const,
  orders: (filters?: Record<string, unknown>) => ['orders', filters ?? {}] as const,
  order: (id: string) => ['order', id] as const,
  stats: () => ['stats'] as const,
};
