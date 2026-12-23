'use client';

import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApiError } from '@/lib/api';
import { CATEGORIES, CATEGORY_LABELS, toMinor } from '@/lib/format';
import { eventFormSchema, type EventFormValues } from '@/lib/schemas';
import type { Event } from '@/types/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';

interface EventFormProps {
  initialEvent?: Event;
  submitLabel: string;
  onSubmitPayload: (payload: {
    title: string;
    description: string;
    category: Event['category'];
    venue: string;
    city: string;
    startsAt: string;
    imageUrl: string | null;
    priceMinor: number;
    totalSeats: number;
    maxPerOrder: number;
  }) => Promise<void>;
}

function isoToDhakaInput(iso: string): string {
  const date = new Date(iso);
  // Asia/Dhaka is UTC+06:00 with no daylight saving.
  const dhakaMs = date.getTime() + 6 * 60 * 60 * 1000;
  return new Date(dhakaMs).toISOString().slice(0, 16);
}

export function EventForm({
  initialEvent,
  submitLabel,
  onSubmitPayload,
}: EventFormProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const soldSeats = initialEvent
    ? initialEvent.totalSeats - initialEvent.availableSeats
    : 0;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema) as Resolver<EventFormValues>,
    mode: 'onBlur',
    defaultValues: initialEvent
      ? {
          title: initialEvent.title,
          description: initialEvent.description,
          category: initialEvent.category,
          venue: initialEvent.venue,
          city: initialEvent.city,
          startsAtLocal: isoToDhakaInput(initialEvent.startsAt),
          imageUrl: initialEvent.imageUrl ?? '',
          priceDecimal: (initialEvent.priceMinor / 100).toFixed(
            initialEvent.priceMinor % 100 === 0 ? 0 : 2,
          ),
          totalSeats: initialEvent.totalSeats,
          maxPerOrder: initialEvent.maxPerOrder,
        }
      : {
          category: 'tech',
          imageUrl: '',
          priceDecimal: '0',
          totalSeats: 100,
          maxPerOrder: 6,
        },
  });

  async function onSubmit(values: EventFormValues) {
    setFormError(null);

    const startsAtDate = new Date(`${values.startsAtLocal}:00+06:00`);
    if (Number.isNaN(startsAtDate.getTime())) {
      setError('startsAtLocal', { message: 'Enter a valid date and time.' });
      return;
    }

    try {
      await onSubmitPayload({
        title: values.title,
        description: values.description,
        category: values.category,
        venue: values.venue,
        city: values.city,
        startsAt: startsAtDate.toISOString(),
        imageUrl: values.imageUrl.trim() ? values.imageUrl.trim() : null,
        priceMinor: toMinor(values.priceDecimal),
        totalSeats: values.totalSeats,
        maxPerOrder: values.maxPerOrder,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          const map: Record<string, keyof EventFormValues> = {
            title: 'title',
            description: 'description',
            category: 'category',
            venue: 'venue',
            city: 'city',
            startsAt: 'startsAtLocal',
            imageUrl: 'imageUrl',
            priceMinor: 'priceDecimal',
            totalSeats: 'totalSeats',
            maxPerOrder: 'maxPerOrder',
          };
          for (const [key, msg] of Object.entries(err.fields)) {
            const target = map[key];
            if (target) {
              setError(target, { message: msg });
            }
          }
        }
        setFormError(err.message);
        return;
      }
      setFormError('Could not save event. Try again.');
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-2xl space-y-5 rounded-[8px] border border-border bg-surface p-6"
      noValidate
    >
      {formError ? (
        <div
          role="alert"
          className="rounded-[8px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-danger"
        >
          {formError}
        </div>
      ) : null}

      <Input
        label="Event title"
        placeholder="e.g. Dhaka TypeScript Meetup"
        error={errors.title?.message}
        {...register('title')}
      />

      <Textarea
        label="Description"
        placeholder="Describe what attendees should expect."
        error={errors.description?.message}
        {...register('description')}
      />

      <Select
        label="Category"
        error={errors.category?.message}
        {...register('category')}
      >
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {CATEGORY_LABELS[cat]}
          </option>
        ))}
      </Select>

      <Input
        label="Venue"
        placeholder="e.g. EMK Center, Dhanmondi"
        error={errors.venue?.message}
        {...register('venue')}
      />

      <Input
        label="City"
        placeholder="e.g. Dhaka"
        error={errors.city?.message}
        {...register('city')}
      />

      <Input
        label="Start date & time (Dhaka time)"
        type="datetime-local"
        hint="Entered in Asia/Dhaka (UTC+06:00)."
        error={errors.startsAtLocal?.message}
        {...register('startsAtLocal')}
      />

      <Input
        label="Image URL (optional)"
        type="url"
        placeholder="https://example.com/banner.jpg"
        error={errors.imageUrl?.message}
        {...register('imageUrl')}
      />

      <Input
        label="Ticket price (USD)"
        type="number"
        step="0.01"
        min="0"
        hint="Enter 0 for a free event."
        error={errors.priceDecimal?.message}
        {...register('priceDecimal')}
      />

      <Input
        label="Total seats"
        type="number"
        min={Math.max(1, soldSeats)}
        max={100000}
        hint={
          initialEvent
            ? `${soldSeats} seats already reserved or sold (minimum ${Math.max(1, soldSeats)}).`
            : 'Between 1 and 100,000 seats.'
        }
        error={errors.totalSeats?.message}
        {...register('totalSeats')}
      />

      <Input
        label="Max tickets per order"
        type="number"
        min={1}
        max={20}
        hint="Between 1 and 20 tickets."
        error={errors.maxPerOrder?.message}
        {...register('maxPerOrder')}
      />

      <Button type="submit" loading={isSubmitting}>
        {submitLabel}
      </Button>
    </form>
  );
}
