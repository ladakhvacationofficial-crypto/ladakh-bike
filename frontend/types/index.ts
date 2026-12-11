export interface Category {
  id: number;
  name: string;
  slug: string;
  image?: string;
  sortOrder: number;
  _count?: { packages: number };
}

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
  startDate: string;
  endDate: string;
  startLocation?: string | null;
  endLocation?: string | null;
  tag?: string | null;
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
  baseInterestedCount?: number;
  shownInterest: number;
  userInterested: boolean;
  daysOut: number;
  batchStage: 'sold_out' | 'almost_full' | 'filling_fast' | 'guaranteed' | 'forming';
  isFillingFast: boolean;
  isAlmostFull: boolean;
  isSoldOut: boolean;
  holdMinutes: number;
  riderOptions?: RiderTierOption[];
}

export interface DeparturesSummary {
  totalBatches: number;
  guaranteedBatches: number;
  fillingFastBatches: number;
  totalConfirmed: number;
  totalHeld: number;
  totalJoined: number;
  totalSeatsCapacity: number;
  totalSeatsAvailable: number;
  totalShownInterest: number;
  routes: string[];
  months: string[];
}

export interface Departure {
  id: number;
  packageId: number;
  startDate: string;
  endDate: string;
  seats: number;
  minSeats?: number;
  bookedSeats: number;
  interestedCount?: number;
  price?: number;
  status?: string;
  startLocation?: string;
  endLocation?: string;
  tag?: string | null;
  metrics?: DepartureMetrics;
}

export interface ItineraryDay {
  day: number;
  title: string;
  altitude?: string;
  distance?: string;
  meals?: string;
  accommodation?: string;
  activities?: string[];
}

export interface CancellationRow {
  days: string;
  charge: string;
  refund: string;
}

export interface Package {
  id: number;
  title: string;
  slug: string;
  category: Category;
  route: string;
  duration: string;
  originalPrice: number;
  discountedPrice: number;
  bookingAmount?: number;
  isBestSeller: boolean;
  isGroupTour: boolean;
  coverImage?: string;
  images: string[];
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary?: ItineraryDay[] | { days: ItineraryDay[] };
  bikeOptions?: RiderTierOption[];
  cancellationPolicy?: CancellationRow[];
  difficulty?: string;
  maxGroupSize?: number;
  departures: Departure[];
}

export interface Testimonial {
  id: number;
  name: string;
  location?: string;
  avatar?: string;
  rating: number;
  comment: string;
  tripName?: string;
}

export interface BookingForm {
  firstName: string;
  lastName?: string;
  email: string;
  phone: string;
  tripType?: string;
  destination?: string;
  message?: string;
  packageId?: number;
}
