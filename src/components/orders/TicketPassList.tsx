'use client';

import { QRCodeSVG } from 'qrcode.react';
import { Printer, Ticket } from 'lucide-react';
import { formatEventDate } from '@/lib/format';
import { Button } from '@/components/ui/Button';

interface TicketPassListProps {
  eventTitle: string;
  venue: string;
  city: string;
  startsAt: string;
  ticketCodes: string[];
}

export function TicketPassList({
  eventTitle,
  venue,
  city,
  startsAt,
  ticketCodes,
}: TicketPassListProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-ink">
          Entry Passes ({ticketCodes.length})
        </h2>
        <Button
          variant="outline"
          onClick={() => window.print()}
          className="print:hidden"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Print Passes</span>
        </Button>
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ticketCodes.map((code, index) => (
          <li
            key={code}
            className="flex items-center justify-between gap-4 rounded-[4px] border border-border bg-surface-alt p-4"
          >
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-accent">
                <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Pass {String(index + 1).padStart(2, '0')} · Admit One
                </span>
              </div>
              <p className="truncate font-display text-sm font-bold text-ink">
                {eventTitle}
              </p>
              <p className="truncate text-xs text-muted">
                {venue}, {city}
              </p>
              <p className="font-mono text-[11px] text-muted">
                {formatEventDate(startsAt)}
              </p>
              <p className="pt-1 font-mono text-sm font-bold tracking-wider text-ink">
                {code}
              </p>
            </div>

            <div className="shrink-0 rounded-[4px] border border-border bg-white p-2">
              <QRCodeSVG
                value={code}
                size={88}
                fgColor="#1A1C1A"
                bgColor="#FFFFFF"
                level="M"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
