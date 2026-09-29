import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Room, RoomType, PGProperty } from '../../types';
import { roomService } from '../../services/roomService';
import { dataService } from '../../services/dataService';
import { BedDouble } from 'lucide-react';

interface AddRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  pgs: PGProperty[];
  selectedPgId?: string;
  onSuccess?: (room: Room) => void;
}

export const AddRoomModal: React.FC<AddRoomModalProps> = ({
  isOpen,
  onClose,
  pgs,
  selectedPgId,
  onSuccess,
}) => {
  const [pgId, setPgId] = useState(selectedPgId || pgs[0]?.id || 'pg-1');

  React.useEffect(() => {
    if (isOpen) {
      if (selectedPgId && pgs.some((p) => p.id === selectedPgId)) {
        setPgId(selectedPgId);
      } else if (pgs.length > 0 && !pgs.some((p) => p.id === pgId)) {
        setPgId(pgs[0].id);
      }
    }
  }, [isOpen, selectedPgId, pgs]);
  const [roomNumber, setRoomNumber] = useState('');
  const [floor, setFloor] = useState(1);
  const [type, setType] = useState<RoomType>('double');
  const [monthlyRent, setMonthlyRent] = useState(8500);
  const [securityDeposit, setSecurityDeposit] = useState(15000);
  const [description, setDescription] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    'Attached Washroom', 'High-Speed Wi-Fi', 'Geyser', 'Study Desk'
  ]);

  const capacityMap: Record<RoomType, number> = {
    single: 1,
    double: 2,
    triple: 3,
    four: 4,
  };

  const handleTypeChange = (newType: RoomType) => {
    setType(newType);
    if (newType === 'single') {
      setMonthlyRent(12000);
      setSecurityDeposit(20000);
    } else if (newType === 'double') {
      setMonthlyRent(8500);
      setSecurityDeposit(15000);
    } else if (newType === 'triple') {
      setMonthlyRent(7000);
      setSecurityDeposit(12000);
    } else {
      setMonthlyRent(6000);
      setSecurityDeposit(10000);
    }
  };

  const toggleAmenity = (item: string) => {
    if (selectedAmenities.includes(item)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== item));
    } else {
      setSelectedAmenities([...selectedAmenities, item]);
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber.trim() || isSubmitting) return;

    const chosenPg = pgs.find((p) => p.id === pgId) || pgs[0];
    const capacity = capacityMap[type];

    setIsSubmitting(true);
    try {
      const roomData: Partial<Room> = {
        pgId: chosenPg.id,
        pgName: chosenPg.name,
        roomNumber: roomNumber.trim(),
        floor,
        type,
        capacity,
        occupiedCount: 0,
        monthlyRent,
        securityDeposit,
        amenities: selectedAmenities,
        status: 'available',
        images: [
          'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80',
        ],
        description: description.trim() || `Well-ventilated ${type} sharing room with premium bedding.`,
        occupants: [],
      };

      const createdRoom = await roomService.create(chosenPg.id, roomData);
      if (onSuccess) onSuccess(createdRoom);
      onClose();
    } catch {
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Room"
      subtitle="Configure room allocation, pricing, and sharing capacity"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* PG & Room Number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Select PG Property</label>
            <select
              value={pgId}
              onChange={(e) => setPgId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            >
              {pgs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.area}, {p.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Room Number / Identifier</label>
            <input
              type="text"
              required
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="e.g. A-301, B-104"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>
        </div>

        {/* Type & Floor */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Room Sharing Type</label>
            <select
              value={type}
              onChange={(e) => handleTypeChange(e.target.value as RoomType)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            >
              <option value="single">Single Occupancy (1 Bed)</option>
              <option value="double">Double Sharing (2 Beds)</option>
              <option value="triple">Triple Sharing (3 Beds)</option>
              <option value="four">Four Sharing (4 Beds)</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Floor Level</label>
            <input
              type="number"
              min={0}
              max={15}
              value={floor}
              onChange={(e) => setFloor(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Bed Capacity</label>
            <input
              type="number"
              disabled
              value={capacityMap[type]}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-500 font-semibold"
            />
          </div>
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Monthly Rent per Bed (₹)</label>
            <input
              type="number"
              min={1000}
              step={500}
              required
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Security Deposit (₹)</label>
            <input
              type="number"
              min={0}
              step={500}
              required
              value={securityDeposit}
              onChange={(e) => setSecurityDeposit(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>
        </div>

        {/* Amenities */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1.5">In-Room Amenities</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              'Attached Washroom',
              'AC',
              'Balcony',
              'High-Speed Wi-Fi',
              'Geyser',
              'Study Desk',
              'Individual Cupboard',
              'Smart TV',
              'Mini Fridge',
            ].map((amenity) => (
              <label
                key={amenity}
                className={`flex items-center gap-1.5 p-2 rounded-lg border cursor-pointer ${
                  selectedAmenities.includes(amenity)
                    ? 'border-indigo-600 bg-indigo-50/40 text-indigo-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedAmenities.includes(amenity)}
                  onChange={() => toggleAmenity(amenity)}
                  className="rounded text-indigo-600 w-3.5 h-3.5"
                />
                <span className="font-medium text-[11px]">{amenity}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">Description / Notes</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Garden facing balcony, new mattress, freshly painted..."
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs transition-colors"
          >
            <BedDouble className="w-4 h-4" />
            <span>Create Room</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
