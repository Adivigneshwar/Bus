import { Route, BusStatus, Alert, ScheduleStatus } from '@/types/bus';

// UUIDs for routes to match Supabase UUID type
const ROUTE_1_ID = '07d6d67a-8f6a-4b9b-8f3e-4b6c1e5a3c1f';
const ROUTE_2_ID = '123e4567-e89b-12d3-a456-426614174000';
const ROUTE_3_ID = 'a3b8d8f0-9e1b-4c2d-8e2f-5f6g7h8i9j0k'; // Note: this is a mock UUID, but should be valid format
const ROUTE_4_ID = 'b4c9e9f1-0f2c-5d3e-9f3g-6g7h8i9j0k1l';
const ROUTE_5_ID = 'c5daeaf2-1g3d-6e4f-0g4h-7h8i9j0k1l2m';

export const routes: Route[] = [
  { id: ROUTE_1_ID, name: 'Route 1 - North Campus', stops: ['Main Gate', 'Library', 'Science Block', 'North Hostel'] },
  { id: ROUTE_2_ID, name: 'Route 2 - South Campus', stops: ['Main Gate', 'Admin Block', 'Sports Complex', 'South Hostel'] },
  { id: '8f7d3a2c-5b1e-4d9f-a6c8-2e1f9b3d4a5c', name: 'Route 3 - East Side', stops: ['Main Gate', 'Engineering Block', 'Workshop', 'East Colony'] },
  { id: '9a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d', name: 'Route 4 - Medical Campus', stops: ['Main Gate', 'Hospital', 'Medical College', 'Pharmacy'] },
  { id: 'b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d6e', name: 'Route 5 - Downtown', stops: ['Main Gate', 'City Center', 'Mall Road', 'Railway Station'] },
];

export const busStatuses: Record<string, BusStatus> = {
  [ROUTE_1_ID]: { routeId: ROUTE_1_ID, busNumber: '42', currentLocation: 'Near Library', eta: '5 min', isActive: true, lastUpdated: new Date() },
  [ROUTE_2_ID]: { routeId: ROUTE_2_ID, busNumber: '17', currentLocation: 'Admin Block', eta: '8 min', isActive: true, lastUpdated: new Date() },
  '8f7d3a2c-5b1e-4d9f-a6c8-2e1f9b3d4a5c': { routeId: '8f7d3a2c-5b1e-4d9f-a6c8-2e1f9b3d4a5c', busNumber: '29', currentLocation: 'Main Gate', eta: '2 min', isActive: true, lastUpdated: new Date() },
  '9a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d': { routeId: '9a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d', busNumber: '55', currentLocation: 'Hospital', eta: '12 min', isActive: true, lastUpdated: new Date() },
  'b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d6e': { routeId: 'b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d6e', busNumber: '8', currentLocation: 'City Center', eta: '15 min', isActive: true, lastUpdated: new Date() },
};

export const alerts: Alert[] = [
  { id: '1', routeId: 'b1c2d3e4-f5a6-7b8c-9d0e-1f2a3b4c5d6e', message: 'Half-day schedule: Bus 8 is merging with Bus 17 today after 2 PM', type: 'warning', timestamp: new Date() },
];

export const scheduleStatus: ScheduleStatus = 'regular';
