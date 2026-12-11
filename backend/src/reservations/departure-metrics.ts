export interface RiderTierOption {
  key: string;
  label: string;
  bike: string;
  price: number;
  originalPrice?: number;
  note?: string;
  included?: boolean;
}

export interface DepartureMetrics {
  id: number;
  packageId: number;
  packageTitle: string;
  slug: string;
  route: string;
  duration: string;
  coverImage: string | null;
  startDate: Date;
  endDate: Date;
  startLocation: string | null;
  endLocation: string | null;
  tag: string | null;
  price: number;
  bookingAmount: number;
  depositPerSeat: number;
  depositPct: number;
  totalSeats: number;
  minGroupSize: number;
  confirmedJoined: number;
  bookedSeats: number;
  heldSeats: number;
  joinedTotal: number;
  available: number;
  fill: number;
  minGroupProgress: number;
  seatsToConfirm: number;
  isConfirmedDeparture: boolean;
  baseInterestedCount: number;
  shownInterest: number;
  userInterested: boolean;
  daysOut: number;
  batchStage: 'sold_out' | 'almost_full' | 'filling_fast' | 'guaranteed' | 'forming';
  isFillingFast: boolean;
  isAlmostFull: boolean;
  isSoldOut: boolean;
  holdMinutes: number;
  riderOptions: RiderTierOption[];
}

export const HOLD_MINUTES = 45;
export const DEFAULT_DEPOSIT_PCT = 25;

/**
 * Extracts structured rider pricing tiers from `Package.bikeOptions` when present,
 * falling back to sensible dual/solo derivations so every package exposes consistent tiers.
 */
export function resolveRiderOptions(pkg: any, basePrice: number): RiderTierOption[] {
  const raw = pkg?.bikeOptions;
  if (raw && !Array.isArray(raw) && Array.isArray(raw.riderModes)) {
    return raw.riderModes.map((m: any) => ({
      key: String(m.key || m.label || 'standard').toLowerCase(),
      label: String(m.label || m.name || 'Dual Rider'),
      bike: String(m.bike || 'RE Himalayan'),
      price: Number(m.price ?? basePrice),
      originalPrice: m.originalPrice ? Number(m.originalPrice) : undefined,
      note: m.note ? String(m.note) : undefined,
      included: Boolean(m.included),
    }));
  }

  if (Array.isArray(raw) && raw.length > 0 && raw.some((r: any) => r.key || r.riderType)) {
    return raw.map((m: any) => ({
      key: String(m.key || m.riderType || 'dual').toLowerCase(),
      label: String(m.label || m.name || 'Dual Rider'),
      bike: String(m.bike || m.name || 'RE Himalayan'),
      price: Number(m.totalPrice ?? m.price ?? basePrice),
      originalPrice: m.originalPrice ? Number(m.originalPrice) : undefined,
      note: m.note ? String(m.note) : undefined,
      included: Boolean(m.included),
    }));
  }

  return [
    {
      key: 'dual',
      label: 'Dual Rider (1 Bike · 2 Riders)',
      bike: Array.isArray(raw) && raw[0]?.name ? raw[0].name : 'RE Himalayan 450',
      price: basePrice,
      included: true,
    },
  ];
}

/**
 * Computes live occupancy, minimum-group confirmation state, and interest counts
 * without inventing synthetic randomness.
 */
export function computeDepartureMetrics(
  d: any,
  opts: {
    now?: Date;
    userInterested?: boolean;
    liveInterestsCount?: number;
  } = {},
): DepartureMetrics {
  const now = opts.now ?? new Date();
  const totalSeats = Math.max(1, Number(d.seats) || 15);
  const rawMin = Number(d.minSeats) > 0 ? Number(d.minSeats) : Math.min(15, totalSeats);
  const minGroupSize = Math.min(totalSeats, rawMin);

  const confirmedJoined = Math.max(0, Number(d.bookedSeats) || 0);
  const heldSeats = Array.isArray(d.reservations)
    ? d.reservations.reduce((sum: number, r: any) => sum + (Number(r.seats) || 0), 0)
    : Number(d.heldSeats) || 0;

  const joinedTotal = confirmedJoined + heldSeats;
  const available = Math.max(0, totalSeats - joinedTotal);
  const fill = Math.min(100, Math.round((joinedTotal / totalSeats) * 100));
  const minGroupProgress = minGroupSize
    ? Math.min(100, Math.round((joinedTotal / minGroupSize) * 100))
    : 100;
  const seatsToConfirm = Math.max(0, minGroupSize - joinedTotal);
  const isConfirmedDeparture = joinedTotal >= minGroupSize;

  const baseInterest = Math.max(0, Number(d.interestedCount) || 0);
  const trackedInterest =
    opts.liveInterestsCount ??
    (typeof d._count?.interests === 'number'
      ? d._count.interests
      : Array.isArray(d.interests)
        ? d.interests.length
        : 0);
  const shownInterest = baseInterest + trackedInterest;

  const price = Number(d.price || d.package?.discountedPrice || 0);
  const pkgDeposit = Number(d.package?.bookingAmount || 0);
  const depositPerSeat =
    pkgDeposit > 0 ? pkgDeposit : Math.round((price * DEFAULT_DEPOSIT_PCT) / 100);
  const depositPct =
    price > 0 ? Math.max(1, Math.round((depositPerSeat / price) * 100)) : DEFAULT_DEPOSIT_PCT;

  const startMs = new Date(d.startDate).getTime();
  const daysOut = Math.ceil((startMs - now.getTime()) / 86400000);

  const isSoldOut = available === 0;
  const isAlmostFull = !isSoldOut && (available <= 4 || fill >= 85);
  const isFillingFast = !isSoldOut && !isAlmostFull && fill >= 60;

  let batchStage: DepartureMetrics['batchStage'] = 'forming';
  if (isSoldOut) batchStage = 'sold_out';
  else if (isAlmostFull) batchStage = 'almost_full';
  else if (isFillingFast) batchStage = 'filling_fast';
  else if (isConfirmedDeparture) batchStage = 'guaranteed';

  return {
    id: d.id,
    packageId: d.packageId,
    packageTitle: d.package?.title || '',
    slug: d.package?.slug || '',
    route: d.package?.route || '',
    duration: d.package?.duration || '',
    coverImage: d.package?.coverImage || null,
    startDate: d.startDate,
    endDate: d.endDate,
    startLocation: d.startLocation || d.package?.startPoint || null,
    endLocation: d.endLocation || d.package?.endPoint || null,
    tag: d.tag || null,
    price,
    bookingAmount: depositPerSeat,
    depositPerSeat,
    depositPct,
    totalSeats,
    minGroupSize,
    confirmedJoined,
    bookedSeats: confirmedJoined,
    heldSeats,
    joinedTotal,
    available,
    fill,
    minGroupProgress,
    seatsToConfirm,
    isConfirmedDeparture,
    baseInterestedCount: baseInterest,
    shownInterest,
    userInterested: Boolean(opts.userInterested),
    daysOut,
    batchStage,
    isFillingFast,
    isAlmostFull,
    isSoldOut,
    holdMinutes: HOLD_MINUTES,
    riderOptions: resolveRiderOptions(d.package, price),
  };
}
