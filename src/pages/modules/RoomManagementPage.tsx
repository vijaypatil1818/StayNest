import React, { useState } from 'react';
import { dataService } from '../../services/dataService';
import { Room, RoomStatus } from '../../types';
import { BedDouble, Plus, Users, Trash2, Filter } from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { AddRoomModal } from '../../components/modals/AddRoomModal';

interface RoomManagementPageProps {
  onNavigate?: (path: string) => void;
}

export const RoomManagementPage: React.FC<RoomManagementPageProps> = () => {
  const [rooms, setRooms] = useState<Room[]>(() => dataService.getRooms());
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const pgs = dataService.getPGs();

  const reloadRooms = () => {
    setRooms(dataService.getRooms());
  };

  const handleStatusChange = (roomId: string, newStatus: RoomStatus) => {
    dataService.updateRoom(roomId, { status: newStatus });
    reloadRooms();
  };

  const handleDelete = (id: string, num: string) => {
    if (window.confirm(`Delete room ${num}?`)) {
      dataService.deleteRoom(id);
      reloadRooms();
    }
  };

  const filteredRooms = rooms.filter((r) => {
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

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Room</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-700">Filter Sharing:</span>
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
              {type === 'all' ? 'All Formats' : type}
            </button>
          ))}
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
            <option value="occupied">Occupied</option>
            <option value="maintenance">Under Maintenance</option>
          </select>
        </div>
      </div>

      {/* Rooms Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
              <tr>
                <th className="p-3.5">Room & PG</th>
                <th className="p-3.5">Floor & Type</th>
                <th className="p-3.5">Bed Capacity & Occupancy</th>
                <th className="p-3.5">Monthly Rent</th>
                <th className="p-3.5">Security Deposit</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRooms.map((room) => {
                const isFull = room.occupiedCount >= room.capacity;
                const pct = (room.occupiedCount / room.capacity) * 100;

                return (
                  <tr key={room.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3.5">
                      <span className="font-bold text-slate-900 text-sm block">Room {room.roomNumber}</span>
                      <span className="text-[11px] text-slate-500">{room.pgName}</span>
                    </td>

                    <td className="p-3.5">
                      <span className="capitalize font-semibold text-slate-800 block">{room.type} Sharing</span>
                      <span className="text-[11px] text-slate-400">Floor {room.floor}</span>
                    </td>

                    <td className="p-3.5 w-60">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-500">{room.occupiedCount} of {room.capacity} Beds Booked</span>
                          <span className="font-bold text-slate-700">{Math.round(pct)}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isFull ? 'bg-indigo-600' : 'bg-emerald-500'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {room.occupants.length > 0 && (
                          <div className="text-[10px] text-slate-400 truncate">
                            Occupants: {room.occupants.map((o) => o.name).join(', ')}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="p-3.5 font-bold text-slate-900">
                      ₹{room.monthlyRent.toLocaleString('en-IN')}<span className="text-slate-400 font-normal">/mo</span>
                    </td>

                    <td className="p-3.5 font-medium text-slate-700">
                      ₹{room.securityDeposit.toLocaleString('en-IN')}
                    </td>

                    <td className="p-3.5">
                      <select
                        value={room.status}
                        onChange={(e) => handleStatusChange(room.id, e.target.value as RoomStatus)}
                        className="px-2 py-1 border border-slate-200 rounded-md text-[11px] bg-white font-medium"
                      >
                        <option value="available">Available</option>
                        <option value="partially_occupied">Partially Occupied</option>
                        <option value="occupied">Occupied</option>
                        <option value="maintenance">Maintenance</option>
                      </select>
                    </td>

                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleDelete(room.id, room.roomNumber)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Room"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AddRoomModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        pgs={pgs}
        onSuccess={() => {
          reloadRooms();
        }}
      />
    </div>
  );
};
