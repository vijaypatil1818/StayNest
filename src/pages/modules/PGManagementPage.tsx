import React, { useState, useEffect } from 'react';
import { pgService } from '../../services/pgService';
import { dataService } from '../../services/dataService';
import { PGProperty } from '../../types';
import { Plus, MapPin, Star, Trash2, ExternalLink, RefreshCw } from 'lucide-react';
import { AddPGModal } from '../../components/modals/AddPGModal';

interface PGManagementPageProps {
  onNavigate: (path: string) => void;
  onSelectPG?: (pgId: string) => void;
}

export const PGManagementPage: React.FC<PGManagementPageProps> = ({ onNavigate, onSelectPG }) => {
  const [pgs, setPgs] = useState<PGProperty[]>(() => dataService.getPGs());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isFetchingRef = React.useRef(false);

  const reloadPGs = async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setIsLoading(true);
    try {
      const list = await pgService.getAll();
      setPgs(list);
    } catch {
      setPgs(dataService.getPGs());
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  };

  useEffect(() => {
    reloadPGs();
    const handleUpdate = () => reloadPGs();
    window.addEventListener('staynest_data_updated', handleUpdate);
    return () => window.removeEventListener('staynest_data_updated', handleUpdate);
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This will delete all rooms associated with it.`)) {
      await pgService.delete(id);
      await reloadPGs();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            PG Properties Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Register and manage your buildings, address landmarks, room capacities, and house rules
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => reloadPGs()}
            disabled={isLoading}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            title="Refresh Properties"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Property</span>
          </button>
        </div>
      </div>

      {/* Property Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pgs.map((pg) => {
          const availableBeds = Math.max(0, pg.totalRooms - pg.occupiedRooms);

          return (
            <div
              key={pg.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 overflow-hidden">
                  <img src={pg.images[0]} alt={pg.name} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded text-xs font-semibold capitalize text-slate-800">
                    {pg.genderAllowed} PG
                  </div>
                  <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-xs text-white px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>{pg.rating}</span>
                  </div>
                </div>

                <div className="p-5 space-y-3 text-xs">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{pg.name}</h3>
                    <p className="text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{pg.area}, {pg.city}</span>
                    </p>
                  </div>

                  <p className="text-slate-600 line-clamp-2">{pg.tagline}</p>

                  <div className="p-3 bg-slate-50 rounded-xl space-y-2 border border-slate-100">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Rooms & Capacity:</span>
                      <span className="font-semibold text-slate-800">{pg.totalRooms} Rooms ({pg.occupiedRooms} Occupied)</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Starting Rent:</span>
                      <span className="font-bold text-indigo-600">₹{pg.startingPrice.toLocaleString('en-IN')}/mo</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">Vacancies:</span>
                      <span className="font-semibold text-emerald-600">{availableBeds} beds available</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {pg.amenities.slice(0, 4).map((a) => (
                      <span key={a} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                        {a}
                      </span>
                    ))}
                    {pg.amenities.length > 4 && (
                      <span className="text-[10px] text-slate-400 self-center">
                        +{pg.amenities.length - 4}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => handleDelete(pg.id, pg.name)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Delete PG"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (onSelectPG) onSelectPG(pg.id);
                      onNavigate(`/pg/${pg.id}`);
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs"
                  >
                    <span>View Public Page</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </button>

                  <button
                    onClick={() => onNavigate('/owner/rooms')}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                  >
                    Manage Rooms
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <AddPGModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          reloadPGs();
        }}
      />
    </div>
  );
};
