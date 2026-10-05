import { apiClient, isServerRejection } from './apiClient';
import { Room, RoomStatus, RoomType } from '../types';
import { parsePgNumericId } from './pgService';
import { dataService } from './dataService';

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
    try {
      const query = new URLSearchParams();
      if (pgId) query.append('pgId', parsePgNumericId(pgId).toString());
      if (status && status !== 'all') query.append('status', status.toUpperCase());

      const qs = query.toString() ? `?${query.toString()}` : '';
      const res = await apiClient.get<BackendRoomResponse[]>(`/api/v1/rooms${qs}`);
      if (Array.isArray(res)) {
        const mapped = res.map(mapBackendRoomToRoom);
        if (!pgId && (!status || status === 'all')) {
          dataService.setRooms(mapped, false);
        }
        return mapped;
      }
    } catch {
      // Fallback to local dataService
    }
    return dataService.getRooms(pgId ? pgId.toString() : undefined);
  }

  public async getByPgId(pgId: string | number): Promise<Room[]> {
    try {
      const numId = parsePgNumericId(pgId);
      const res = await apiClient.get<BackendRoomResponse[]>(`/api/v1/pgs/${numId}/rooms`);
      if (Array.isArray(res) && res.length > 0) {
        return res.map(mapBackendRoomToRoom);
      }
    } catch {
      // Fallback
    }
    return dataService.getRooms(pgId.toString());
  }

  public async getById(id: string | number): Promise<Room> {
    try {
      const numId = parseRoomNumericId(id);
      const res = await apiClient.get<BackendRoomResponse>(`/api/v1/rooms/${numId}`);
      if (res && res.id) {
        return mapBackendRoomToRoom(res);
      }
    } catch {
      // Fallback
    }
    const local = dataService.getRoomById(id.toString());
    if (local) return local;
    return dataService.getRooms()[0];
  }

  public async create(pgId: string | number, data: Partial<Room>): Promise<Room> {
    let createdRoom: Room | null = null;
    try {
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
      if (res && res.id) {
        createdRoom = mapBackendRoomToRoom(res);
      }
    } catch (err) {
      // The server replied and rejected this write - surface it instead of
      // pretending it succeeded in the local store.
      if (isServerRejection(err)) throw err;
      // Backend failed or offline; create locally
    }

    if (!createdRoom) {
      createdRoom = {
        id: data.id || `rm-${Date.now()}`,
        pgId: pgId.toString(),
        pgName: data.pgName || 'PG Property',
        roomNumber: data.roomNumber || '101',
        floor: data.floor || 1,
        type: data.type || 'double',
        capacity: data.capacity || 2,
        occupiedCount: 0,
        monthlyRent: data.monthlyRent || 8000,
        securityDeposit: data.securityDeposit || 15000,
        amenities: data.amenities || ['Attached Washroom', 'High-Speed Wi-Fi'],
        status: data.status || 'available',
        images: data.images && data.images.length > 0 ? data.images : [
          'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80',
        ],
        description: data.description || 'Comfortable room with ventilation.',
        occupants: [],
      };
    }

    dataService.addRoom(createdRoom);
    return createdRoom;
  }

  public async update(id: string | number, data: Partial<Room>): Promise<Room> {
    try {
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
      if (res && res.id) {
        const mapped = mapBackendRoomToRoom(res);
        dataService.updateRoom(mapped.id, mapped);
        return mapped;
      }
    } catch (err) {
      // The server replied and rejected this write - surface it instead of
      // pretending it succeeded in the local store.
      if (isServerRejection(err)) throw err;
      // Fallback
    }

    dataService.updateRoom(id.toString(), data);
    return dataService.getRoomById(id.toString()) || (data as Room);
  }

  public async delete(id: string | number): Promise<void> {
    try {
      const numId = parseRoomNumericId(id);
      await apiClient.request<void>(`/api/v1/rooms/${numId}`, {
        method: 'DELETE',
      });
    } catch (err) {
      // The server replied and rejected this write - surface it instead of
      // pretending it succeeded in the local store.
      if (isServerRejection(err)) throw err;
      // Ignore network errors
    }
    dataService.deleteRoom(id.toString());
  }
}

export const roomService = new RoomService();
