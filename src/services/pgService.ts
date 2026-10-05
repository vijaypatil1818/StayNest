import { apiClient, isServerRejection } from './apiClient';
import { PGProperty } from '../types';
import { dataService } from './dataService';

export interface BackendPgResponse {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  genderType: string;
  amenities: string[];
  tagline: string;
  contactNumber: string;
  rules: string[];
  images: string[];
  checkInTime: string;
  checkOutTime: string;
  status: string;
  owner?: {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
  };
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  startingPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface BackendPgRequest {
  name: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  genderType: string;
  amenities?: string[];
  tagline?: string;
  contactNumber?: string;
  rules?: string[];
  images?: string[];
  checkInTime?: string;
  checkOutTime?: string;
  status?: string;
  ownerId?: number;
}

export function parsePgNumericId(id: string | number): number {
  if (typeof id === 'number') return id;
  const cleaned = id.replace(/^pg-/, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 1 : parsed;
}

export function mapBackendPgToProperty(dto: BackendPgResponse): PGProperty {
  const genderLower = (dto.genderType || 'unisex').toLowerCase();
  const genderAllowed: 'male' | 'female' | 'unisex' =
    genderLower === 'male' || genderLower === 'female' ? genderLower : 'unisex';

  const defaultImages = [
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&auto=format&fit=crop&q=80',
  ];

  return {
    id: `pg-${dto.id}`,
    name: dto.name,
    tagline: dto.tagline || 'Modern Comfortable Living',
    description: dto.description || 'Premium PG accommodation with modern facilities and 24x7 security.',
    address: dto.address,
    area: dto.address.includes(',') ? dto.address.split(',')[1]?.trim() || dto.city : dto.city,
    city: dto.city,
    state: dto.state,
    pincode: dto.pincode,
    landmark: dto.address.includes('Near')
      ? dto.address.substring(dto.address.indexOf('Near'))
      : 'Near MIT Campus',
    contactNumber: dto.contactNumber || dto.owner?.phone || '+91 98221 44556',
    email: dto.owner?.email || 'info@staynest.com',
    ownerId: dto.owner ? `usr-${dto.owner.id}` : 'usr-owner-1',
    ownerName: dto.owner?.name || 'Property Owner',
    genderAllowed,
    amenities: dto.amenities && dto.amenities.length > 0
      ? dto.amenities
      : ['WiFi', 'AC', 'TV', 'Washing Machine', 'Parking', 'Power Backup', 'CCTV', 'Security', 'Housekeeping'],
    rules: dto.rules && dto.rules.length > 0
      ? dto.rules
      : [
          'Gate closes at 10:30 PM (prior permission needed for late entry)',
          'Visitors allowed in lounge between 9:00 AM - 7:30 PM',
          'No smoking or alcohol consumption on premises',
          'Quiet hours observed after 11:00 PM',
        ],
    checkInTime: dto.checkInTime || '10:00 AM',
    checkOutTime: dto.checkOutTime || '11:00 AM',
    images: dto.images && dto.images.length > 0 ? dto.images : defaultImages,
    startingPrice: typeof dto.startingPrice === 'number' ? dto.startingPrice : 7500,
    totalRooms: dto.totalRooms || 0,
    occupiedRooms: dto.occupiedRooms || 0,
    rating: 4.8,
    reviewCount: 94,
    status: dto.status?.toLowerCase() === 'inactive' ? 'inactive' : 'active',
    createdAt: dto.createdAt || new Date().toISOString(),
  };
}

class PgService {
  public async getAll(params?: { city?: string; genderType?: string; search?: string; ownerId?: number }): Promise<PGProperty[]> {
    try {
      const query = new URLSearchParams();
      if (params?.city) query.append('city', params.city);
      if (params?.genderType) query.append('genderType', params.genderType);
      if (params?.search) query.append('search', params.search);
      if (params?.ownerId) query.append('ownerId', params.ownerId.toString());

      const qs = query.toString() ? `?${query.toString()}` : '';
      const res = await apiClient.get<BackendPgResponse[]>(`/api/v1/pgs${qs}`);
      if (Array.isArray(res) && res.length > 0) {
        // Authoritative backend response
        const mapped = res.map(mapBackendPgToProperty);
        // Silently update local store cache with the authoritative list without dispatching staynest_data_updated
        if (!params || Object.keys(params).length === 0) {
          dataService.setPGs(mapped, false);
        }
        return mapped;
      }
    } catch {
      // Backend not reached or offline; fall back cleanly to local dataService
    }
    return dataService.getPGs();
  }

  public async getById(id: string | number): Promise<PGProperty> {
    try {
      const numId = parsePgNumericId(id);
      const res = await apiClient.get<BackendPgResponse>(`/api/v1/pgs/${numId}`);
      if (res && res.id) {
        return mapBackendPgToProperty(res);
      }
    } catch {
      // Fallback
    }
    const local = dataService.getPGById(id.toString());
    if (local) return local;
    return dataService.getPGs()[0];
  }

  public async create(data: Partial<PGProperty>): Promise<PGProperty> {
    let createdPg: PGProperty | null = null;
    try {
      const payload: BackendPgRequest = {
        name: data.name || '',
        description: data.description || '',
        address: data.address || '',
        city: data.city || 'Pune',
        state: data.state || 'Maharashtra',
        pincode: data.pincode || '411038',
        genderType: (data.genderAllowed || 'unisex').toUpperCase(),
        amenities: data.amenities || [],
        tagline: data.tagline || '',
        contactNumber: data.contactNumber || '',
        rules: data.rules || [],
        images: data.images || [],
        checkInTime: data.checkInTime || '10:00 AM',
        checkOutTime: data.checkOutTime || '11:00 AM',
        status: (data.status || 'active').toUpperCase(),
      };

      const res = await apiClient.post<BackendPgResponse>('/api/v1/pgs', payload);
      if (res && res.id) {
        createdPg = mapBackendPgToProperty(res);
      }
    } catch (err) {
      // The server replied and rejected this write - surface it instead of
      // pretending it succeeded in the local store.
      if (isServerRejection(err)) throw err;
      // Backend failed or offline; create locally
    }

    if (!createdPg) {
      createdPg = {
        id: data.id || `pg-${Date.now()}`,
        name: data.name || 'New PG Property',
        tagline: data.tagline || 'Modern Comfortable Living',
        description: data.description || 'Premium PG accommodation with modern facilities.',
        address: data.address || '',
        area: data.area || 'Kothrud',
        city: data.city || 'Pune',
        state: data.state || 'Maharashtra',
        pincode: data.pincode || '411038',
        landmark: data.landmark || 'Near Tech Park',
        contactNumber: data.contactNumber || '+91 98221 44556',
        email: data.email || 'info@staynest.com',
        ownerId: data.ownerId || 'usr-owner-1',
        ownerName: data.ownerName || 'Rajesh Sharma',
        genderAllowed: data.genderAllowed || 'unisex',
        amenities: data.amenities || ['WiFi', 'AC', 'Power Backup', 'CCTV'],
        rules: data.rules || ['Gate closes at 10:30 PM'],
        checkInTime: data.checkInTime || '10:00 AM',
        checkOutTime: data.checkOutTime || '11:00 AM',
        images: data.images && data.images.length > 0 ? data.images : [
          'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop&q=80',
        ],
        startingPrice: data.startingPrice || 8000,
        totalRooms: data.totalRooms || 10,
        occupiedRooms: 0,
        rating: 4.8,
        reviewCount: 1,
        status: 'active',
        createdAt: new Date().toISOString(),
      };
    }

    dataService.addPG(createdPg);
    return createdPg;
  }

  public async update(id: string | number, data: Partial<PGProperty>): Promise<PGProperty> {
    try {
      const numId = parsePgNumericId(id);
      const payload: BackendPgRequest = {
        name: data.name || '',
        description: data.description || '',
        address: data.address || '',
        city: data.city || 'Pune',
        state: data.state || 'Maharashtra',
        pincode: data.pincode || '411038',
        genderType: (data.genderAllowed || 'unisex').toUpperCase(),
        amenities: data.amenities || [],
        tagline: data.tagline || '',
        contactNumber: data.contactNumber || '',
        rules: data.rules || [],
        images: data.images || [],
        checkInTime: data.checkInTime || '10:00 AM',
        checkOutTime: data.checkOutTime || '11:00 AM',
        status: (data.status || 'active').toUpperCase(),
      };

      const res = await apiClient.request<BackendPgResponse>(`/api/v1/pgs/${numId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      if (res && res.id) {
        const mapped = mapBackendPgToProperty(res);
        dataService.updatePG(mapped.id, mapped);
        return mapped;
      }
    } catch (err) {
      // The server replied and rejected this write - surface it instead of
      // pretending it succeeded in the local store.
      if (isServerRejection(err)) throw err;
      // Fallback
    }

    dataService.updatePG(id.toString(), data);
    return dataService.getPGById(id.toString()) || (data as PGProperty);
  }

  public async delete(id: string | number): Promise<void> {
    try {
      const numId = parsePgNumericId(id);
      await apiClient.request<void>(`/api/v1/pgs/${numId}`, {
        method: 'DELETE',
      });
    } catch (err) {
      // The server replied and rejected this write - surface it instead of
      // pretending it succeeded in the local store.
      if (isServerRejection(err)) throw err;
      // Ignore network errors and continue to local sync
    }
    dataService.deletePG(id.toString());
  }
}

export const pgService = new PgService();
