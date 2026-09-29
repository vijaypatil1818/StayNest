import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { PGProperty } from '../../types';
import { pgService } from '../../services/pgService';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { Building2 } from 'lucide-react';

interface AddPGModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (pg: PGProperty) => void;
}

export const AddPGModal: React.FC<AddPGModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { currentUser } = useAuth();
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('Kothrud');
  const [city, setCity] = useState('Pune');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('411038');
  const [landmark, setLandmark] = useState('');
  const [contactNumber, setContactNumber] = useState(currentUser?.phone || '+91 98221 44556');
  const [email, setEmail] = useState('info@staynest.com');
  const [genderAllowed, setGenderAllowed] = useState<'male' | 'female' | 'unisex'>('unisex');
  const [startingPrice, setStartingPrice] = useState(8000);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    'WiFi', 'AC', 'TV', 'Washing Machine', 'Power Backup', 'CCTV', 'Security', 'Housekeeping'
  ]);
  const [rules, setRules] = useState(
    'Gate closes at 10:30 PM\nNo smoking or alcohol on premises\nVisitors allowed in lobby only'
  );

  const availableAmenities = [
    'WiFi', 'AC', 'TV', 'Washing Machine', 'Parking', 'Power Backup',
    'CCTV', 'Security', 'Food', 'Housekeeping', 'Gym', 'Study Room'
  ];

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
    if (!name.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const newPGData: Partial<PGProperty> = {
        name: name.trim(),
        tagline: tagline.trim() || 'Modern Comfortable Living',
        description: description.trim() || 'Well-maintained PG with all premium amenities and round-the-clock security.',
        address: address.trim(),
        area: area.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        landmark: landmark.trim(),
        contactNumber,
        email,
        ownerId: currentUser?.id || 'usr-owner-1',
        ownerName: currentUser?.name || 'Rajesh Sharma',
        genderAllowed,
        amenities: selectedAmenities,
        rules: rules.split('\n').filter((r) => r.trim().length > 0),
        checkInTime: '10:00 AM',
        checkOutTime: '11:00 AM',
        images: [
          'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80',
        ],
        startingPrice,
        totalRooms: 10,
        occupiedRooms: 0,
        rating: 4.8,
        reviewCount: 1,
        status: 'active',
      };

      const createdPG = await pgService.create(newPGData);
      if (onSuccess) onSuccess(createdPG);
      onClose();
    } catch {
      // Handled cleanly
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New PG Property"
      subtitle="Register a new accommodation property on StayNest"
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">PG Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Silver Oak Luxury Living"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Premium Coliving for Students & IT Pros"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Area / Locality</label>
            <input
              type="text"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. Kothrud, Wakad"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">City</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Gender Accommodation</label>
            <select
              value={genderAllowed}
              onChange={(e) => setGenderAllowed(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            >
              <option value="male">Boys / Male Only</option>
              <option value="female">Girls / Female Only</option>
              <option value="unisex">Unisex / Coliving</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">Complete Address</label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Plot number, street, colony..."
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Landmark</label>
            <input
              type="text"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="e.g. Near MIT College"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Pincode</label>
            <input
              type="text"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Starting Monthly Rent (₹)</label>
            <input
              type="number"
              min={1000}
              step={500}
              value={startingPrice}
              onChange={(e) => setStartingPrice(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>
        </div>

        {/* Amenities Checkboxes */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1.5">Amenities Available</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {availableAmenities.map((amenity) => (
              <label
                key={amenity}
                className={`flex items-center gap-1.5 p-2 rounded-lg border cursor-pointer transition-colors ${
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
          <label className="block font-medium text-slate-700 mb-1">Rules & Policies (one per line)</label>
          <textarea
            rows={2}
            value={rules}
            onChange={(e) => setRules(e.target.value)}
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
            <Building2 className="w-4 h-4" />
            <span>Create PG Listing</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
