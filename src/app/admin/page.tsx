"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const formatPhoneDisplay = (phoneStr: string) => {
  if (!phoneStr) return "N/A";
  const cleaned = phoneStr.replace(/\D/g, "");
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) return `(${match[1]}) ${match[2]}-${match[3]}`;
  return phoneStr;
};

async function getCityFromZip(zip: string) {
  try {
    const response = await fetch(`https://api.zippopotam.us/us/${zip}`);
    if (!response.ok) return "Unknown City";
    const data = await response.json();
    return `${data.places[0]['place name']}, ${data.places[0]['state abbreviation']}`;
  } catch (error) {
    return "Unknown City";
  }
}

export default function AdminDashboard() {
  const [authorized, setAuthorized] = useState(false);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [passInput, setPassInput] = useState("");
  
  // Track which lead ID is currently expanded
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const ADMIN_SECRET = "CA_BMW_2026"; 

  // 1. Calculate Total Offer Volume (The "Pipeline")
const totalOffers = leads.reduce((acc, lead) => acc + (Number(lead.offer_amount) || 0), 0);

// 2. Count Pending Follow-ups
const pendingLeads = leads.filter(lead => !lead.is_contacted).length;

// 3. Find your "Hottest" California City
const cityCounts: Record<string, number> = {};
leads.forEach(lead => {
  if (lead.city) {
    cityCounts[lead.city] = (cityCounts[lead.city] || 0) + 1;
  }
});
const hottestCity = Object.keys(cityCounts).reduce(
  (a, b) => cityCounts[a] > cityCounts[b] ? a : b, 
  "N/A"
);

  useEffect(() => {
    if (authorized) fetchLeads();
  }, [authorized]);

  async function fetchLeads() {
    setLoading(true);
    const { data } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setLeads(data);
    setLoading(false);
  }

  async function toggleContacted(e: React.MouseEvent, id: string, currentStatus: boolean) {
    e.stopPropagation(); // Prevents the dropdown from opening when clicking the button
    const { error } = await supabase.from('leads').update({ is_contacted: !currentStatus }).eq('id', id);
    if (!error) {
      setLeads(leads.map(l => l.id === id ? { ...l, is_contacted: !currentStatus } : l));
    }
  }

  if (!authorized) {
    return (
      <div className="h-screen bg-black flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-gray-900 p-8 border border-blue-600 rounded-xl shadow-2xl text-white">
          <h2 className="text-2xl font-black italic uppercase mb-6 tracking-tighter">Admin Access</h2>
          <input 
            type="password" 
            placeholder="ENTER PASSCODE"
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && passInput === ADMIN_SECRET && setAuthorized(true)}
            className="w-full p-4 bg-black border border-gray-800 focus:border-blue-500 outline-none rounded mb-4 font-mono"
          />
          <button onClick={() => passInput === ADMIN_SECRET && setAuthorized(true)} className="w-full bg-blue-600 py-3 font-bold uppercase italic hover:bg-blue-500 transition">Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12">
      <div className="flex justify-between items-center mb-12 border-b border-gray-800 pb-8">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter">Lead <span className="text-blue-500">Center</span></h1>
        <a href="https://vercel.com/alexisyarbs-projects/sellmybeemer/analytics?environment=all" target="_blank" className="bg-white text-black px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-gray-200 transition">Vercel Traffic ↗</a>
      </div>

      {/* STATS BAR */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            {/* Card 1: Pipeline */}
            <div className="bg-gray-900 border border-blue-900/50 p-6 rounded-xl shadow-xl">
                <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-1">Total Pipeline</p>
                <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-white italic">${(totalOffers / 1000).toFixed(1)}k</span>
                <span className="text-gray-600 text-xs font-bold">In Offers</span>
                </div>
            </div>

            {/* Card 2: Pending */}
            <div className="bg-gray-900 border border-blue-900/50 p-6 rounded-xl shadow-xl">
                <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-1">To Contact</p>
                <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-orange-500 italic">{pendingLeads}</span>
                <span className="text-gray-600 text-xs font-bold uppercase">Active Leads</span>
                </div>
            </div>

            {/* Card 3: Top Region */}
            <div className="bg-gray-900 border border-blue-900/50 p-6 rounded-xl shadow-xl">
                <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-1">Hottest CA City</p>
                <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-green-500 italic uppercase truncate">{hottestCity}</span>
                </div>
            </div>
            </div>

      <div className="grid gap-4">
        {leads.map((lead) => {
          const isExpanded = expandedId === lead.id;
          return (
            <div 
              key={lead.id} 
              onClick={() => setExpandedId(isExpanded ? null : lead.id)}
              className={`cursor-pointer transition-all duration-300 border-l-4 overflow-hidden ${
                lead.is_contacted ? 'bg-gray-950 border-green-500 opacity-80' : 'bg-gray-900 border-blue-600 hover:border-blue-400'
              }`}
            >
              {/* Header Row (Always Visible) */}
              <div className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-blue-500 text-[10px] font-bold uppercase tracking-widest">{new Date(lead.created_at).toLocaleDateString()}</span>
                    {lead.is_contacted && <span className="text-green-500 text-[9px] font-bold uppercase italic tracking-widest">✓ Contacted</span>}
                  </div>
                  <h3 className="text-2xl font-black italic uppercase tracking-tight">{lead.vehicle}</h3>
                  <p className="text-gray-400 text-sm font-bold uppercase">{lead.name}</p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Offer</p>
                    <p className="text-2xl font-black italic text-white">${lead.offer_amount?.toLocaleString()}</p>
                  </div>
                  <button 
                    onClick={(e) => toggleContacted(e, lead.id, lead.is_contacted)}
                    className={`px-4 py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-all ${
                      lead.is_contacted ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-500 hover:text-white hover:bg-blue-600'
                    }`}
                  >
                    {lead.is_contacted ? 'Done' : 'Mark Done'}
                  </button>
                  <span className={`text-blue-500 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
                </div>
              </div>

              {/* Dropdown Details (Hidden by default) */}
              <div className={`transition-all duration-500 ease-in-out ${isExpanded ? 'max-h-[500px] border-t border-gray-800' : 'max-h-0'}`}>
                <div className="p-8 bg-black grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
                  <div>
                    <p className="text-blue-500 font-bold uppercase text-[10px] mb-2 tracking-widest">Contact Info</p>
                    <p className="text-lg font-bold">{formatPhoneDisplay(lead.phone)}</p>
                    <p className="text-gray-400">{lead.email}</p>
                    <p className="text-blue-500 font-bold uppercase text-[10px] mt-2 mb-2 tracking-widest">Location Info</p>
                    <p className="text-lg font-bold text-white uppercase italic">
                        {lead.city || "Unknown City"} 
                    </p>
                    <p className="text-gray-400">Zip Code: {lead.zip_code}</p>
                  </div>
                  <div>
                    <p className="text-blue-500 font-bold uppercase text-[10px] mb-2 tracking-widest">Vehicle Details</p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Car:</span> <span className="text-white">{lead.vehicle || 'Not specified'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">VIN:</span> <span className="font-mono text-white">{lead.vin}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Mileage:</span> <span className="text-white">{lead.mileage || 'Not specified'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Ownership:</span> <span className="text-white">{lead.ownership || 'Not specified'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Title:</span> <span className="text-white">{lead.title_status || 'Not specified'}</span></p>
                    <div>
                    <p className="text-blue-500 font-bold uppercase text-[10px] mt-2 mb-2 tracking-widest">Vehicle Misc Details</p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Drive Status:</span> <span className="text-white">{lead.drive_status || 'Not specified'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Catalytic Converter:</span> <span className="text-white">{lead.catalytic_converter || 'Not specified'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Wheels & Tires:</span> <span className="text-white">{lead.tires_attached || 'Not specified'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Keys:</span> <span className="text-white">{lead.has_keys ? 'Yes' : 'No'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Battery:</span> <span className="text-white">{lead.working_battery || 'Not specified'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Notes:</span> <span className="text-white">{lead.notes || 'None'}</span></p>
                    </div>
                  </div>
                   <div>
                    
                    <p className="text-blue-500 font-bold uppercase text-[10px] mb-2 tracking-widest">Exterior/Interior Info</p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Exterior Damage:</span> <span className="text-white">{lead.exterior_damage || 'None'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Exterior Damage Details:</span> <span className="text-white">{lead.exterior_damage_details || 'None'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Interior Damage:</span> <span className="text-white">{lead.interior_damage || 'None'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Interior Damage Details:</span> <span className="text-white">{lead.interior_damage_details || 'None'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Glass Damage:</span> <span className="text-white">{lead.glass_damage ? 'Yes' : 'No'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Glass Damage Details:</span> <span className="text-white">{lead.glass_damage_details || 'None'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Panels Attached:</span> <span className="text-white">{lead.panels_attached ? 'Yes' : 'No'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Panels Attached Details:</span> <span className="text-white">{lead.panels_attached_details || 'None'}</span></p>
                    <p><span className="text-gray-500 uppercase font-bold text-[11px]">Airbags Deployed:</span> <span className="text-white">{lead.airbags_deployed ? 'Yes' : 'No'}</span></p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}