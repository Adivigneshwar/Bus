export interface Route {
  id: string;
  name: string;
  stops: string[];
}

export interface BusStatus {
  routeId: string;
  busNumber: string;
  currentLocation: string;
  eta: string;
  isActive: boolean;
  lastUpdated: Date;
}

export interface Alert {
  id: string;
  routeId: string;
  message: string;
  type: 'info' | 'warning' | 'urgent';
  timestamp: Date;
}

export type ScheduleStatus = 'regular' | 'half-day' | 'holiday';
