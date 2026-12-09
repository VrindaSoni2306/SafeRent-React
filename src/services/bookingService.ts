import axios from 'axios';
import api from './api';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export interface Booking {
  id: number;
  propertyId: number;
  propertyTitle: string;
  location: string;
  rent: number;
  bookingDate: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  userName: string;
  userEmail: string;
}

export function getRequestErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === 'string' && data) return data;

    if (isRecord(data)) {
      for (const key of ['message', 'detail', 'title', 'error'] as const) {
        const message = data[key];
        if (typeof message === 'string' && message) {
          return message;
        }
      }
    }

    if (!error.response) return 'Unable to connect to the server.';
    if (error.response.status === 401) return 'Please log in to continue.';
    if (error.response.status === 403) return 'You do not have permission to do this.';
    return `Request failed (${error.response.status}). Please try again.`;
  }

  return error instanceof Error ? error.message : 'Something went wrong.';
}

export async function createBooking(propertyId: number): Promise<Booking> {
  const response = await api.post<Booking>('/bookings', { propertyId });
  return response.data;
}

export async function getMyBookings(): Promise<Booking[]> {
  const response = await api.get<Booking[]>('/bookings/my-bookings');
  return response.data;
}

export async function cancelBooking(bookingId: number): Promise<Booking> {
  const response = await api.put<Booking>(`/bookings/${bookingId}/cancel`);
  return response.data;
}