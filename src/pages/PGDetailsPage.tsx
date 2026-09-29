import React, { useState, useEffect } from 'react';
import { PGProperty, Room } from '../types';
import { dataService } from '../services/dataService';
import { pgService } from '../services/pgService';
import { roomService } from '../services/roomService';
import { StatusBadge } from '../components/ui/StatusBadge';
import { BookingModal } from '../components/modals/BookingModal';
import {
  MapPin,
  Star,
  Phone,
  Mail,
  Shield,
  Clock,
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  Users,
} from 'lucide-react';

interface PGDetailsPageProps {
  pgId: string;
  onNavigate: (path: string) => void;
}

export const PGDetailsPage: React.FC<PGDetailsPageProps> = ({ pgId, onNavigate }) => {
  const [pg, setPg] = useState<PGProperty>(() => dataService.getPGById(pgId) || dataService.getPGs()[0]);
  const [rooms, setRooms] = useState<Room[]>(() => dataService.getRooms(pgId));

  useEffect(() => {
    let isMounted = true;
    pgService.getById(pgId).then((p) => {
      if (isMounted && p) setPg(p);
    });
    roomService.getAll(pgId).then((rmList) => {
      if (isMounted && rmList && rmList.length > 0) setRooms(rmList);
    });
    return () => {
      isMounted = false;
    };
  }, [pgId]);

  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState<Room | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);

  const handleBookClick = (room: Room) => {
    setSelectedRoomForBooking(room);
    setIsBookingModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <button
        onClick={() => onNavigate('/pgs')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All PG Properties</span>
      </button>

      {/* Header Info */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {pg.name}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
              {pg.genderAllowed} PG
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 mt-1">{pg.tagline}</p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {pg.address}, {pg.area}, {pg.city} ({pg.pincode})
            </span>
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <strong>{pg.rating}</strong> ({pg.reviewCount} verified reviews)
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Monthly Rent</span>
            <span className="text-2xl font-bold text-indigo-600">
              ₹{pg.startingPrice.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/bed</span>
            </span>
          </div>
        </div>
      </div>

      {/* Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
        <div className="lg:col-span-3 rounded-2xl overflow-hidden h-80 sm:h-96 border border-slate-200 shadow-xs">
          <img
            src={pg.images[activePhoto] || pg.images[0]}
            alt={pg.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-1 gap-2.5">
          {pg.images.map((img, idx) => (
            <div
              key={idx}
              onClick={() => setActivePhoto(idx)}
              className={`rounded-xl overflow-hidden h-24 lg:h-[7.25rem] cursor-pointer border-2 transition-all ${
                activePhoto === idx ? 'border-indigo-600 ring-2 ring-indigo-600/20' : 'border-slate-200 opacity-80 hover:opacity-100'
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      {/* Overview & Host Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Description, Amenities, Rules */}
        <div className="lg:col-span-2 space-y-8">
          {/* About */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900">About this Accommodation</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{pg.description}</p>
          </div>

          {/* Amenities Grid */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">Facilities & Amenities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {pg.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-medium text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Rules */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-600" />
              <span>House Policies & Timings</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-amber-50/60 border border-amber-200/60 rounded-xl space-y-1">
                <span className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Gate Timings
                </span>
                <p className="text-amber-800">Check-in: {pg.checkInTime} • Check-out: {pg.checkOutTime}</p>
                <p className="text-amber-700 text-[11px]">Night curfew: 10:30 PM (gate locked with biometric guard)</p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1">
                <span className="font-bold text-slate-800">Premises Conduct</span>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 text-[11px]">
                  {pg.rules.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Host Card & Quick Specs */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5 sticky top-24">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80"
                alt={pg.ownerName}
                className="w-12 h-12 rounded-full object-cover border border-slate-200"
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Property Host</p>
                <h3 className="text-sm font-bold text-slate-900">{pg.ownerName}</h3>
                <p className="text-[11px] text-emerald-600 font-medium">● Verified StayNest Partner</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{pg.contactNumber}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="truncate">{pg.email}</span>
              </div>
            </div>

            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Total Rooms:</span>
                <span className="font-bold text-slate-800">{pg.totalRooms} Rooms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Currently Occupied:</span>
                <span className="font-bold text-slate-800">{pg.occupiedRooms} Beds</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Available Vacancies:</span>
                <span className="font-bold text-emerald-600">{pg.totalRooms - pg.occupiedRooms} Beds Available</span>
              </div>
            </div>

            <button
              onClick={() => {
                const el = document.getElementById('available-rooms-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
            >
              Choose Room & Apply
            </button>
          </div>
        </div>
      </div>

      {/* Available Rooms Section */}
      <div id="available-rooms-section" className="space-y-5 pt-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Available Rooms & Beds</h2>
          <p className="text-xs text-slate-500">
            Select a room to choose move-in date and complete your booking reservation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => {
            const isFull = room.occupiedCount >= room.capacity;
            const availableBeds = Math.max(0, room.capacity - room.occupiedCount);

            return (
              <div
                key={room.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={room.images[0] || pg.images[0]}
                      alt={room.roomNumber}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded text-xs font-bold text-slate-800">
                      Room {room.roomNumber}
                    </div>
                    <div className="absolute top-3 right-3">
                      <StatusBadge status={room.status} type="room" />
                    </div>
                  </div>

                  <div className="p-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="capitalize font-semibold text-slate-900 text-sm">
                        {room.type} Sharing
                      </span>
                      <span className="text-slate-500">Floor {room.floor}</span>
                    </div>

                    <p className="text-slate-600 line-clamp-2">{room.description}</p>

                    {/* Capacity Visual indicator */}
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-medium text-slate-700 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          Bed Allocation:
                        </span>
                        <span className="font-semibold text-slate-900">
                          {room.occupiedCount} of {room.capacity} occupied
                        </span>
                      </div>
                      {/* Bar */}
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden flex">
                        <div
                          className={`h-full ${isFull ? 'bg-rose-500' : 'bg-emerald-500'}`}
                          style={{ width: `${(room.occupiedCount / room.capacity) * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-500 text-right">
                        {isFull ? 'No vacancies' : `${availableBeds} bed(s) available`}
                      </p>
                    </div>

                    {/* In-room amenities */}
                    <div className="flex flex-wrap gap-1">
                      {room.amenities.map((a) => (
                        <span key={a} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Rent / Bed</span>
                    <span className="text-base font-bold text-indigo-600">
                      ₹{room.monthlyRent.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span>
                    </span>
                  </div>

                  <button
                    onClick={() => handleBookClick(room)}
                    disabled={isFull || room.status === 'maintenance'}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer ${
                      isFull || room.status === 'maintenance'
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {isFull ? 'Fully Occupied' : room.status === 'maintenance' ? 'In Maintenance' : 'Book Bed'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Booking Drawer Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        room={selectedRoomForBooking}
        pg={pg}
        onBookingSuccess={() => {
          // Re-render rooms or show notice
        }}
      />
    </div>
  );
};
