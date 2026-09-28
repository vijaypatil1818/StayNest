import { apiClient } from './apiClient';
import { Room, RoomStatus, RoomType } from '../types';
import { parsePgNumericId } from './pgService';

export interface BackendRoomResponse {
  id: number;
  pgId: number;
  pgName: string;
  roomNumber: string;
  floor: number;
  capacity: number;
  occupiedBeds: number;
  rent: number;
  status: 'AVAILABLE' | 'PARTIALLY_OCCUPIED' | 'OCCUPIED' | 'MAINTENANCE';
  type?: string;
  securityDeposit?: number;
  amenities?: string[];
  images?: string[];
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BackendRoomRequest {
  roomNumber: string;
  floor: number;
  capacity: number;
  occupiedBeds?: number;
  rent: number;
  status?: string;
  type?: string;
  securityDeposit?: number;
  amenities?: string[];
  images?: string[];
  description?: string;
}

export function parseRoomNumericId(id: string | number): number {
  if (typeof id === 'number') return id;
  const cleaned = id.replace(/^rm-/, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 1 : parsed;
}

export function mapBackendRoomToRoom(dto: BackendRoomResponse): Room {
  const statusLower = (dto.status || 'AVAILABLE').toLowerCase();
  const status: RoomStatus =
    statusLower === 'available' ||
    statusLower === 'partially_occupied' ||
    statusLower === 'occupied' ||
    statusLower === 'maintenance'
      ? statusLower
      : 'available';

  const typeLower = (dto.type || 'single').toLowerCase();
  const type: RoomType =
    typeLower === 'single' || typeLower === 'double' || typeLower === 'triple' || typeLower === 'four'
      ? typeLower
      : 'double';

  const defaultRoomImages = [
    'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop&q=80',
  ];

  return {
    id: `rm-${dto.id}`,
    pgId: `pg-${dto.pgId}`,
    pgName: dto.pgName || 'Sunrise Residency',
    roomNumber: dto.roomNumber,
    floor: dto.floor || 1,
    type,
    capacity: dto.capacity || 2,
    occupiedCount: dto.occupiedBeds || 0,
    monthlyRent: dto.rent || 8000,
    securityDeposit: dto.securityDeposit || 15000,
    amenities: dto.amenities && dto.amenities.length > 0
      ? dto.amenities
      : ['Attached Washroom', 'High-Speed Wi-Fi', 'Study Desk', 'Individual Cupboard'],
    status,
    images: dto.images && dto.images.length > 0 ? dto.images : defaultRoomImages,
    description: dto.description || 'Spacious, well-ventilated room with ample natural light.',
    occupants: [],
  };
}

class RoomService {
  public async getAll(pgId?: string | number, status?: string): Promise<Room[]> {
    const query = new URLSearchParams();
    if (pgId) query.append('pgId', parsePgNumericId(pgId).toString());
    if (status && status !== 'all') query.append('status', status.toUpperCase());

    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await apiClient.get<BackendRoomResponse[]>(`/api/v1/rooms${qs}`);
    return res.map(mapBackendRoomToRoom);
  }

  public async getByPgId(pgId: string | number): Promise<Room[]> {
    const numId = parsePgNumericId(pgId);
    const res = await apiClient.get<BackendRoomResponse[]>(`/api/v1/pgs/${numId}/rooms`);
    return res.map(mapBackendRoomToRoom);
  }

  public async getById(id: string | number): Promise<Room> {
    const numId = parseRoomNumericId(id);
    const res = await apiClient.get<BackendRoomResponse>(`/api/v1/rooms/${numId}`);
    return mapBackendRoomToRoom(res);
  }

  public async create(pgId: string | number, data: Partial<Room>): Promise<Room> {
    const numPgId = parsePgNumericId(pgId);
    const payload: BackendRoomRequest = {
      roomNumber: data.roomNumber || '',
      floor: data.floor || 1,
      capacity: data.capacity || 2,
      occupiedBeds: data.occupiedCount || 0,
      rent: data.monthlyRent || 8000,
      status: (data.status || 'AVAILABLE').toUpperCase(),
      type: (data.type || 'double').toUpperCase(),
      securityDeposit: data.securityDeposit || 15000,
      amenities: data.amenities || [],
      images: data.images || [],
      description: data.description || '',
    };

    const res = await apiClient.post<BackendRoomResponse>(`/api/v1/pgs/${numPgId}/rooms`, payload);
    return mapBackendRoomToRoom(res);
  }

  public async update(id: string | number, data: Partial<Room>): Promise<Room> {
    const numId = parseRoomNumericId(id);
    const payload: BackendRoomRequest = {
      roomNumber: data.roomNumber || '',
      floor: data.floor || 1,
      capacity: data.capacity || 2,
      occupiedBeds: data.occupiedCount !== undefined ? data.occupiedCount : 0,
      rent: data.monthlyRent || 8000,
      status: (data.status || 'AVAILABLE').toUpperCase(),
      type: (data.type || 'double').toUpperCase(),
      securityDeposit: data.securityDeposit || 15000,
      amenities: data.amenities || [],
      images: data.images || [],
      description: data.description || '',
    };

    const res = await apiClient.request<BackendRoomResponse>(`/api/v1/rooms/${numId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return mapBackendRoomToRoom(res);
  }

  public async delete(id: string | number): Promise<void> {
    const numId = parseRoomNumericId(id);
    await apiClient.request<void>(`/api/v1/rooms/${numId}`, {
      method: 'DELETE',
    });
  }
}

export const roomService = new RoomService();
