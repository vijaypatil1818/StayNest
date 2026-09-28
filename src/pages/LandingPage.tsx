import React from 'react';
import {
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Building,
  Users,
  Search,
  CheckCircle2,
  Star,
  Sparkles,
  BedDouble,
  BarChart3,
  MessageSquare,
  DoorOpen,
} from 'lucide-react';
import { INITIAL_PGS } from '../services/dataService';

interface LandingPageProps {
  onNavigate: (path: string) => void;
  onSelectPG?: (pgId: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onSelectPG }) => {
  const featuredPGs = INITIAL_PGS.slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200/70 bg-gradient-to-b from-indigo-50/30 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/70 text-indigo-700 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Gen PG Accommodation Management SaaS</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
                Find Your Perfect PG.{' '}
                <span className="text-indigo-600">Manage Your Property Smarter.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                StayNest makes PG accommodation simple for owners, tenants, security guards and administrators — from room booking and online UPI rent payments to complaints and visitor management.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  onClick={() => onNavigate('/pgs')}
                  className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>Find a PG in Pune</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>

                <button
                  onClick={() => onNavigate('/owner/dashboard')}
                  className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                >
                  <Building className="w-4 h-4 text-indigo-600" />
                  <span>Manage Your PG (Owner)</span>
                </button>
              </div>

              {/* Trust Badges */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Instant Online Booking
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Automated UPI Invoicing
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Digital Gate Security Pass
                </span>
              </div>
            </div>

            {/* Right Interactive Dashboard Mockup Preview */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-5 space-y-4">
                {/* Header widget */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                      SN
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-xs">Sunrise Residency</p>
                      <p className="text-[10px] text-slate-400">Kothrud, Pune • 94% Occupancy</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                    Verified PG
                  </span>
                </div>

                {/* Quick stats mini-row */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <p className="text-[10px] text-slate-500 font-medium">Monthly Rev</p>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">₹2.85 Lakh</p>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <p className="text-[10px] text-slate-500 font-medium">Rooms</p>
                    <p className="text-xs font-bold text-indigo-600 mt-0.5">45 Beds</p>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <p className="text-[10px] text-slate-500 font-medium">Complaints</p>
                    <p className="text-xs font-bold text-emerald-600 mt-0.5">0 Open</p>
                  </div>
                </div>

                {/* Simulated Live Tenant Card */}
                <div className="p-3 bg-indigo-50/40 border border-indigo-100 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">Current Occupant (Room A-203)</span>
                    <span className="text-[10px] text-slate-500">Double Sharing</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80"
                      alt="Rahul"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-medium text-slate-900">Rahul Patil</p>
                      <p className="text-[10px] text-slate-500">Rent ₹8,000 • Paid on 04 Mar</p>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded">
                      PAID
                    </span>
                  </div>
                </div>

                {/* Gate Pass Indicator */}
                <div className="p-2.5 border border-slate-200 rounded-xl flex items-center justify-between text-xs bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <DoorOpen className="w-4 h-4 text-indigo-600" />
                    <div>
                      <p className="font-medium text-slate-800 text-[11px]">Gate Pass: Ramesh Patil (Father)</p>
                      <p className="text-[10px] text-slate-400">Checked-In 03:30 PM • Pass #VIS-091</p>
                    </div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Numerical Statistics Strip */}
      <section className="bg-white border-b border-slate-200/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-slate-900">500+</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">Rooms Managed</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-indigo-600">1,200+</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">Happy Tenants</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-slate-900">₹2.5Cr+</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">Rent Processed</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-indigo-600">50+</p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">PG Properties</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured PGs Section */}
      <section className="py-16 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Top Rated Accommodations</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Explore Popular PGs in Pune
              </h2>
            </div>
            <button
              onClick={() => onNavigate('/pgs')}
              className="mt-4 sm:mt-0 text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 group"
            >
              <span>View All 12 Properties</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredPGs.map((pg) => (
              <div
                key={pg.id}
                onClick={() => {
                  if (onSelectPG) onSelectPG(pg.id);
                  onNavigate(`/pg/${pg.id}`);
                }}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={pg.images[0]}
                      alt={pg.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-800 capitalize">
                      {pg.genderAllowed === 'unisex' ? 'Co-Living / Unisex' : `${pg.genderAllowed} Only`}
                    </div>
                    <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-xs text-white px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span>{pg.rating}</span>
                      <span className="text-slate-400 font-normal">({pg.reviewCount})</span>
                    </div>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors text-base">
                          {pg.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">{pg.area}, {pg.city}</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">{pg.tagline}</p>

                    {/* Amenities chips */}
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

                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Starting from</span>
                    <span className="text-sm font-bold text-indigo-600">
                      ₹{pg.startingPrice.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span>
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-indigo-600 group-hover:underline">
                    View Rooms →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Features & Capabilities</span>
            <h2 className="text-3xl font-bold text-slate-900">
              Everything Needed for Modern PG Operations
            </h2>
            <p className="text-sm text-slate-500">
              Built specifically for the Indian rental market with full support for sharing models, student amenities, and gated society compliances.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-200 transition-all hover:shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <BedDouble className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Smart Room & Bed Management</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Granular bed-level occupancy tracking for Single, Double, Triple and Four-sharing rooms with automated vacancy indicators and maintenance states.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-200 transition-all hover:shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Automated Rent & UPI Payments</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Auto-generate monthly rent invoices with split electricity and maintenance charges. Support instant UPI, Cards, NetBanking, and print GST tax invoices.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-200 transition-all hover:shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Ticketing & Complaint Tracker</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tenants raise photo-backed complaints for Wi-Fi, plumbing, cleaning or AC. Track full lifecycle: Open → Assigned → In Progress → Resolved.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-200 transition-all hover:shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Digital Visitor & Gate Log</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pre-authorized digital guest passes. Security guards register walk-ins, log Aadhaar ID numbers, timestamp gate entries and exits in real-time.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-200 transition-all hover:shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Tenant KYC & Lease Records</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Safe masked Aadhaar and PAN storage, parent emergency contact details, lease agreements, and printable room allocation vouchers.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-200 transition-all hover:shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Powerful Financial Analytics</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Live revenue trends, occupancy donuts, collection rates, pending rent aging buckets, and one-click CSV export and print capabilities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Simple & Intuitive</span>
            <h2 className="text-3xl font-bold text-slate-900">How StayNest Works</h2>
            <p className="text-xs text-slate-500">Streamlined dual workflows for tenants and property owners</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* For Tenants */}
            <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                  T
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">For Tenants & Students</h3>
                  <p className="text-[11px] text-slate-400">Find, book and live with complete peace of mind</p>
                </div>
              </div>

              <div className="space-y-3.5 text-xs text-slate-600">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center shrink-0">1</div>
                  <p><strong className="text-slate-800">Search PG:</strong> Filter verified listings across Kothrud, Wakad, Baner, Hinjewadi by budget and gender.</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center shrink-0">2</div>
                  <p><strong className="text-slate-800">Select Room:</strong> Pick Single, Double or Triple sharing with visual bed availability.</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center shrink-0">3</div>
                  <p><strong className="text-slate-800">Submit Booking:</strong> Choose move-in date and upload identity verification securely.</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 font-bold flex items-center justify-center shrink-0">4</div>
                  <p><strong className="text-slate-800">Move In & Pay:</strong> Receive digital Allocation Pass, pay monthly rent via UPI and download GST receipts.</p>
                </div>
              </div>
            </div>

            {/* For Owners */}
            <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                  O
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">For PG Owners & Landlords</h3>
                  <p className="text-[11px] text-slate-400">Total operational control over multi-property portfolios</p>
                </div>
              </div>

              <div className="space-y-3.5 text-xs text-slate-600">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center shrink-0">1</div>
                  <p><strong className="text-slate-800">Add Property:</strong> Configure rules, food plans, photos, and high-speed Wi-Fi details.</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center shrink-0">2</div>
                  <p><strong className="text-slate-800">Add Rooms & Beds:</strong> Assign rent pricing, security deposit and amenities per room.</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center shrink-0">3</div>
                  <p><strong className="text-slate-800">Approve Bookings:</strong> Review tenant profiles with 1-click accept or reject options.</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center shrink-0">4</div>
                  <p><strong className="text-slate-800">Collect Rent & Track:</strong> Auto-invoicing, track overdue dues, and delegate maintenance staff.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-14 space-y-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Testimonials</span>
            <h2 className="text-3xl font-bold text-slate-900">Trusted by Owners and Tenants</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-slate-600 italic">
                "StayNest solved my rent collection headache. Tenants get UPI notifications on the 1st of every month and 95% pay before the 5th."
              </p>
              <div className="pt-2 border-t border-slate-200/60">
                <p className="font-bold text-slate-900">Rajesh Sharma</p>
                <p className="text-[11px] text-slate-500">Owner, Sunrise Residency (Kothrud)</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-slate-600 italic">
                "Found a double-sharing room in 10 minutes when shifting from Mumbai to Pune. Raising maintenance tickets for Wi-Fi takes 5 seconds."
              </p>
              <div className="pt-2 border-t border-slate-200/60">
                <p className="font-bold text-slate-900">Rahul Patil</p>
                <p className="text-[11px] text-slate-500">Tenant & MIT Student, Room A-203</p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-slate-600 italic">
                "As a security guard, registering guest passes on tablet is very fast. I can check out visitors with a single tap and tenants get alerted."
              </p>
              <div className="pt-2 border-t border-slate-200/60">
                <p className="font-bold text-slate-900">Santosh Shinde</p>
                <p className="text-[11px] text-slate-500">Head of Security, Sunrise Residency</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-indigo-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to simplify PG accommodation management?
          </h2>
          <p className="text-indigo-200 text-sm max-w-xl mx-auto">
            Experience our complete working SaaS application. Switch between Admin, Owner, Tenant and Security Guard personas with one click.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => onNavigate('/pgs')}
              className="px-6 py-3 bg-white text-indigo-900 hover:bg-indigo-50 font-bold rounded-xl text-xs shadow-md transition-colors"
            >
              Explore Available PGs
            </button>
            <button
              onClick={() => onNavigate('/owner/dashboard')}
              className="px-6 py-3 bg-indigo-700 hover:bg-indigo-600 text-white font-bold rounded-xl text-xs transition-colors"
            >
              Open Owner Dashboard
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 text-xs border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                SN
              </div>
              <span className="font-bold text-white text-base">StayNest</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Smart PG Management, Made Simple. Designed for property owners, tenants, security guards and administrators.
            </p>
            <p className="text-slate-500 text-[10px]">© 2026 StayNest Technologies Inc. All rights reserved.</p>
          </div>

          <div>
            <h4 className="font-semibold text-white uppercase text-[11px] tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onNavigate('/pgs')} className="hover:text-white">Find a PG</button></li>
              <li><button onClick={() => onNavigate('/owner/dashboard')} className="hover:text-white">Property Management</button></li>
              <li><button onClick={() => onNavigate('/tenant/rent')} className="hover:text-white">Online Rent Payments</button></li>
              <li><button onClick={() => onNavigate('/security/visitors')} className="hover:text-white">Gate Pass System</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white uppercase text-[11px] tracking-wider mb-3">System Architecture</h4>
            <ul className="space-y-2">
              <li><span className="text-slate-400">Spring Boot REST API Compatible</span></li>
              <li><span className="text-slate-400">MySQL Relational Schema</span></li>
              <li><span className="text-slate-400">UML & OCL Business Invariants</span></li>
              <li><span className="text-slate-400">Role-Based Access Control (RBAC)</span></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white uppercase text-[11px] tracking-wider mb-3">Demo Accounts</h4>
            <div className="text-[11px] space-y-1.5 text-slate-400">
              <p><strong className="text-slate-200">Admin:</strong> admin@staynest.com / Admin@123</p>
              <p><strong className="text-slate-200">Owner:</strong> owner@staynest.com / Owner@123</p>
              <p><strong className="text-slate-200">Tenant:</strong> tenant@staynest.com / Tenant@123</p>
              <p><strong className="text-slate-200">Security:</strong> security@staynest.com / Security@123</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
