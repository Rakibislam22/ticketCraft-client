interface SeatMeterProps {
  availableSeats: number;
  totalSeats: number;
}

export function SeatMeter({ availableSeats, totalSeats }: SeatMeterProps) {
  const safeTotal = totalSeats > 0 ? totalSeats : 1;
  const clampedAvailable = Math.max(0, Math.min(availableSeats, safeTotal));
  const soldRatio = ((safeTotal - clampedAvailable) / safeTotal) * 100;
  const isSoldOut = clampedAvailable === 0;
  const isLow = !isSoldOut && clampedAvailable <= Math.max(5, Math.ceil(safeTotal * 0.15));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span
          className={`font-medium tabular-nums ${
            isSoldOut
              ? 'text-danger'
              : isLow
                ? 'text-warning'
                : 'text-muted'
          }`}
        >
          {isSoldOut ? 'Sold out' : `${clampedAvailable} seats left`}
        </span>
        <span className="text-muted tabular-nums">
          {safeTotal} total
        </span>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-alt"
        role="progressbar"
        aria-valuenow={clampedAvailable}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-label={isSoldOut ? 'Sold out' : `${clampedAvailable} of ${safeTotal} seats left`}
      >
        <div
          className={`h-full rounded-full transition-all ${
            isSoldOut
              ? 'bg-danger'
              : isLow
                ? 'bg-warning'
                : 'bg-success'
          }`}
          style={{ width: `${isSoldOut ? 100 : Math.max(4, 100 - soldRatio)}%` }}
        />
      </div>
    </div>
  );
}
