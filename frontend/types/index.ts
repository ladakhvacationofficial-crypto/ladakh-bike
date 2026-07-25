export interface Category {
  id: number;
  name: string;
  slug: string;
  image?: string;
  sortOrder: number;
  _count?: { packages: number };
}

export interface Departure {
  id: number;
  packageId: number;
  startDate: string;
  endDate: string;
  seats: number;
  bookedSeats: number;
  price?: number;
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
  isBestSeller: boolean;
  isGroupTour: boolean;
  coverImage?: string;
  images: string[];
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary?: any;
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
