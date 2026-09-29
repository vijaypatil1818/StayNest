import React, { useState, useMemo, useEffect } from 'react';
import { dataService } from '../services/dataService';
import { pgService } from '../services/pgService';
import { PGProperty } from '../types';
import { Search, MapPin, Star, Filter, ArrowRight, BedDouble } from 'lucide-react';

interface PGDiscoveryPageProps {
  onNavigate: (path: string) => void;
  onSelectPG: (pgId: string) => void;
}

export const PGDiscoveryPage: React.FC<PGDiscoveryPageProps> = ({ onNavigate, onSelectPG }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Pune');
  const [maxBudget, setMaxBudget] = useState(15000);
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [selectedAmenity, setSelectedAmenity] = useState<string>('all');

  const [pgs, setPgs] = useState<PGProperty[]>(() => dataService.getPGs());

  useEffect(() => {
    pgService.getAll().then((list) => {
      if (list && list.length > 0) setPgs(list);
    });
  }, []);

  const filteredPGs = useMemo(() => {
    return pgs.filter((pg) => {
      // City
      if (selectedCity !== 'all' && pg.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }
      // Budget
      if (pg.startingPrice > maxBudget) {
        return false;
      }
      // Gender
      if (selectedGender !== 'all' && pg.genderAllowed !== selectedGender) {
        return false;
      }
      // Amenity
      if (selectedAmenity !== 'all' && !pg.amenities.includes(selectedAmenity)) {
        return false;
      }
      // Keyword
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = pg.name.toLowerCase().includes(q);
        const matchesArea = pg.area.toLowerCase().includes(q);
        const matchesLandmark = pg.landmark.toLowerCase().includes(q);
        if (!matchesName && !matchesArea && !matchesLandmark) return false;
      }
      return true;
    });
  }, [pgs, selectedCity, maxBudget, selectedGender, selectedAmenity, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & Tagline */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Find Verified PG Accommodation
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Showing {filteredPGs.length} verified properties with instant online booking & zero brokerage
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by PG name, area (Kothrud, Wakad, Baner)..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
            />
          </div>

          {/* City */}
          <div>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Cities</option>
              <option value="Pune">Pune, Maharashtra</option>
              <option value="Bengaluru">Bengaluru, Karnataka</option>
              <option value="Mumbai">Mumbai, Maharashtra</option>
            </select>
          </div>

          {/* Gender */}
          <div>
            <select
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Gender Rules</option>
              <option value="male">Boys / Male Only</option>
              <option value="female">Girls / Female Only</option>
              <option value="unisex">Unisex / Coliving</option>
            </select>
          </div>
        </div>

        {/* Second Row: Budget slider & Amenity filter */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1">
            <span className="text-slate-600 font-semibold whitespace-nowrap">
              Max Rent Budget: <span className="text-indigo-600 font-bold">₹{maxBudget.toLocaleString('en-IN')}/mo</span>
            </span>
            <input
              type="range"
              min={6000}
              max={20000}
              step={500}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-48 sm:w-64 accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* Amenities filter pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {['all', 'WiFi', 'AC', 'Food', 'Power Backup', 'Security'].map((amenity) => (
              <button
                key={amenity}
                onClick={() => setSelectedAmenity(amenity)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedAmenity === amenity
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {amenity === 'all' ? 'All Amenities' : amenity}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PG Cards List */}
      {filteredPGs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No PGs match your filters</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your budget limit, city or amenities selection to view more available properties.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCity('all');
              setMaxBudget(20000);
              setSelectedGender('all');
              setSelectedAmenity('all');
            }}
            className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-semibold"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPGs.map((pg) => {
            const availableCount = Math.max(0, pg.totalRooms - pg.occupiedRooms);

            return (
              <div
                key={pg.id}
                onClick={() => {
                  onSelectPG(pg.id);
                  onNavigate(`/pg/${pg.id}`);
                }}
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  {/* Photo with badges */}
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={pg.images[0]}
                      alt={pg.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-800 capitalize shadow-2xs">
                      {pg.genderAllowed === 'unisex' ? 'Co-Living / Unisex' : `${pg.genderAllowed} PG`}
                    </div>
                    <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-xs text-white px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1 shadow-xs">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span>{pg.rating}</span>
                      <span className="text-slate-400 font-normal">({pg.reviewCount})</span>
                    </div>
                    <div className="absolute bottom-3 left-3 bg-emerald-600/90 backdrop-blur-xs text-white px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1">
                      <BedDouble className="w-3 h-3" />
                      <span>{availableCount} beds left</span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors text-base">
                        {pg.name}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{pg.area}, {pg.city} • Near {pg.landmark}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {pg.tagline}
                    </p>

                    {/* Amenities */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {pg.amenities.slice(0, 4).map((amenity) => (
                        <span
                          key={amenity}
                          className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded"
                        >
                          {amenity}
                        </span>
                      ))}
                      {pg.amenities.length > 4 && (
                        <span className="text-[10px] text-slate-400 self-center">
                          +{pg.amenities.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer price & CTA */}
                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Starts From</span>
                    <span className="text-sm font-bold text-indigo-600">
                      ₹{pg.startingPrice.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span>
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    <span>View Rooms</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
