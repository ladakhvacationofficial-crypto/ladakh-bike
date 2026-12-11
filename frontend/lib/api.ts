import axios from 'axios';
import type { DepartureMetrics, DeparturesSummary } from '@/types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
});

export const fetchPackages = (params?: Record<string, string | number | boolean | undefined>) =>
  api.get('/packages', { params }).then((r) => r.data);

export const fetchPackage = (slug: string) =>
  api.get(`/packages/${slug}`).then((r) => r.data);

export const fetchBestSellers = () =>
  api.get('/packages/best-sellers').then((r) => r.data);

export const fetchUpcomingDepartures = () =>
  api.get('/packages/upcoming-departures').then((r) => r.data);

export const fetchDepartures = (params?: {
  slug?: string;
  route?: string;
  month?: string;
  tag?: string;
  visitorKey?: string;
}) => api.get<DepartureMetrics[]>('/departures', { params }).then((r) => r.data);

export const fetchDeparturesSummary = (slug?: string) =>
  api
    .get<DeparturesSummary>('/departures/summary', {
      params: slug ? { slug } : undefined,
    })
    .then((r) => r.data);

export const toggleDepartureInterest = (
  departureId: number,
  payload: {
    visitorKey?: string;
    action?: 'toggle' | 'add' | 'remove';
    name?: string;
    phone?: string;
    email?: string;
    riderMode?: string;
    source?: 'meter' | 'waitlist' | 'enquiry';
  },
) =>
  api
    .post<{ departureId: number; shownInterest: number; userInterested: boolean }>(
      `/departures/${departureId}/interest`,
      payload,
    )
    .then((r) => r.data);

export const createReservation = (payload: {
  departureId: number;
  seats: number;
  name: string;
  phone: string;
  email?: string;
  riderMode?: string;
  notes?: string;
}) => api.post('/reservations', payload).then((r) => r.data);

export const fetchCategories = () =>
  api.get('/categories').then((r) => r.data);

export const fetchTestimonials = () =>
  api.get('/testimonials').then((r) => r.data);

export const submitBooking = (data: Record<string, unknown>) =>
  api.post('/bookings', data).then((r) => r.data);

export const fetchBlogs = () =>
  api.get('/blogs').then((r) => r.data);

export const fetchGallery = () =>
  api.get('/gallery').then((r) => r.data);

export default api;
