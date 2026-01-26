import { QueryClient } from '@tanstack/react-query';

// Cache duration constants
const FIVE_MINUTES = 1000 * 60 * 5;
const TEN_MINUTES = 1000 * 60 * 10;
const THIRTY_MINUTES = 1000 * 60 * 30;

// Create optimized QueryClient with smart caching defaults
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data stays fresh for 5 minutes - no refetch during this time
      staleTime: FIVE_MINUTES,
      // Keep unused data in cache for 30 minutes
      gcTime: THIRTY_MINUTES,
      // Don't refetch on window focus by default (reduces unnecessary requests)
      refetchOnWindowFocus: false,
      // Don't refetch on reconnect by default
      refetchOnReconnect: false,
      // Retry failed requests once
      retry: 1,
      // Don't retry on 4xx errors
      retryOnMount: false,
    },
  },
});

// Query key factory for consistent keys
export const queryKeys = {
  // Patients
  patients: {
    all: ['patients'] as const,
    doctorPatients: (doctorId: string) => ['doctor-patients', doctorId] as const,
  },
  // Medicines
  medicines: {
    all: ['medicines'] as const,
    lowStock: ['low-stock-medicines'] as const,
    categories: ['medicine-categories'] as const,
  },
  // Earnings
  earnings: {
    all: ['earnings'] as const,
    withDateRange: (start?: string, end?: string) => ['earnings', start, end] as const,
    stats: ['earnings-stats'] as const,
  },
  // Dashboard
  dashboard: {
    stats: ['dashboard-stats'] as const,
  },
  // Doctors
  doctors: {
    all: ['doctors'] as const,
    activeCount: ['active-doctors-count'] as const,
  },
  // Prescriptions
  prescriptions: {
    all: ['prescriptions'] as const,
  },
  // Bills
  bills: {
    all: ['bills'] as const,
    items: (billId: string) => ['bill-items', billId] as const,
  },
} as const;

// Specific stale times for different data types
export const staleTimeConfig = {
  // Frequently changing data - shorter cache
  patients: FIVE_MINUTES,
  dashboardStats: FIVE_MINUTES,
  earnings: FIVE_MINUTES,
  // Less frequently changing data - longer cache
  medicines: TEN_MINUTES,
  doctors: THIRTY_MINUTES,
  categories: THIRTY_MINUTES,
} as const;
