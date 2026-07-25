import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
});

export const fetchPackages = (params?: Record<string, any>) =>
  api.get('/packages', { params }).then((r) => r.data);

export const fetchPackage = (slug: string) =>
  api.get(`/packages/${slug}`).then((r) => r.data);

export const fetchBestSellers = () =>
  api.get('/packages/best-sellers').then((r) => r.data);

export const fetchUpcomingDepartures = () =>
  api.get('/packages/upcoming-departures').then((r) => r.data);

export const fetchCategories = () =>
  api.get('/categories').then((r) => r.data);

export const fetchTestimonials = () =>
  api.get('/testimonials').then((r) => r.data);

export const submitBooking = (data: any) =>
  api.post('/bookings', data).then((r) => r.data);

export const fetchBlogs = () =>
  api.get('/blogs').then((r) => r.data);

export const fetchGallery = () =>
  api.get('/gallery').then((r) => r.data);

export default api;
