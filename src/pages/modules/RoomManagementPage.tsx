import React, { useState, useEffect } from 'react';
import { roomService } from '../../services/roomService';
import { pgService } from '../../services/pgService';
import { dataService } from '../../services/dataService';
import { Room, RoomStatus, PGProperty } from '../../types';
import { BedDouble, Plus, Users, Trash2, Filter, RefreshCw } from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { AddRoomModal } from '../../components/modals/AddRoomModal';

interface RoomManagementPageProps {
  onNavigate?: (path: string) => void;
}

export const RoomManagementPage: React.FC<RoomManagementPageProps> = () => {
  const [rooms, setRooms] = useState<Room[]>(() => dataService.getRooms());
  const [pgs, setPgs] = useState<PGProperty[]>(() => dataService.getPGs());
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPgId, setSelectedPgId] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isFetchingRef = React.useRef(false);

  const reloadData = async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setIsLoading(true);
    try {
      const [pgList, roomList] = await Promise.all([
        pgService.getAll(),
        roomService.getAll(selectedPgId !== 'all' ? selectedPgId : undefined),
      ]);
      setPgs(pgList);
      setRooms(roomList);
    } catch {
      setPgs(dataService.getPGs());
      setRooms(dataService.getRooms(selectedPgId !== 'all' ? selectedPgId : undefined));
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  };

  useEffect(() => {
    reloadData();
    const handleUpdate = () => {
      reloadData();
    };
    window.addEventListener('staynest_data_updated', handleUpdate);
    return () => window.removeEventListener('staynest_data_updated', handleUpdate);
  }, [selectedPgId]);

  const handleStatusChange = async (roomId: string, newStatus: RoomStatus) => {
    await roomService.update(roomId, { status: newStatus });
    await reloadData();
  };

  const handleDelete = async (id: string, num: string) => {
    if (window.confirm(`Delete room ${num}?`)) {
      await roomService.delete(id);
      await reloadData();
    }
  };

  const filteredRooms = rooms.filter((r) => {
    if (selectedPgId !== 'all' && r.pgId !== selectedPgId) return false;
    if (selectedType !== 'all' && r.type !== selectedType) return false;
    if (selectedStatus !== 'all' && r.status !== selectedStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Room & Bed Allocation Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure sharing formats, bed capacities, pricing rules, and maintenance schedules
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => reloadData()}
            disabled={isLoading}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            title="Refresh Rooms"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Room</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* PG Property Filter */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">PG Property:</span>
            <select
              value={selectedPgId}
              onChange={(e) => setSelectedPgId(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg bg-white text-xs font-medium text-slate-700"
            >
              <option value="all">All Properties</option>
              {pgs.map((pg) => (
                <option key={pg.id} value={pg.id}>
                  {pg.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-700">Sharing:</span>
            {['all', 'single', 'double', 'triple', 'four'].map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1 rounded-lg capitalize transition-colors font-medium ${
                  selectedType === type
                    ? 'bg-indigo-600 text-white font-semibold shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type === 'all' ? 'All' : type}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700">Status:</span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-lg bg-white text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="partially_occupied">Partially Occupied</option>
            <option value="occupied">Fully Occupied</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Room Table / Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredRooms.map((room) => {
          const availableBeds = Math.max(0, room.capacity - room.occupiedCount);

          return (
            <div
              key={room.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 text-lg">
                        Room {room.roomNumber}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        Floor {room.floor}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-indigo-600 mt-0.5">{room.pgName}</p>
                  </div>
                  <StatusBadge status={room.status} />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-500 text-[11px] block">Sharing Type</span>
                    <span className="font-bold text-slate-800 capitalize">{room.type} Bed</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-500 text-[11px] block">Monthly Rent</span>
                    <span className="font-bold text-indigo-600">₹{room.monthlyRent.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-500 text-[11px] block">Deposit</span>
                    <span className="font-semibold text-slate-700">₹{room.securityDeposit.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-slate-500 text-[11px] block">Beds Available</span>
                    <span className="font-bold text-emerald-600">{availableBeds} of {room.capacity}</span>
                  </div>
                </div>

                {/* Capacity Visual Progress */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Bed Occupancy</span>
                    <span>{room.occupiedCount} / {room.capacity} Assigned</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className={`h-full ${
                        room.occupiedCount === room.capacity
                          ? 'bg-rose-500'
                          : room.occupiedCount > 0
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${(room.occupiedCount / room.capacity) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Amenities pills */}
                <div className="flex flex-wrap gap-1">
                  {room.amenities.map((am) => (
                    <span key={am} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      {am}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  onClick={() => handleDelete(room.id, room.roomNumber)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Delete Room"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1.5">
                  <select
                    value={room.status}
                    onChange={(e) => handleStatusChange(room.id, e.target.value as RoomStatus)}
                    className="px-2 py-1 border border-slate-200 rounded-lg bg-white text-[11px] font-medium"
                  >
                    <option value="available">Available</option>
                    <option value="partially_occupied">Partial</option>
                    <option value="occupied">Occupied</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <AddRoomModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        pgs={pgs}
        onSuccess={() => reloadData()}
      />
    </div>
  );
};
