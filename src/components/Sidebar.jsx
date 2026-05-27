import React from 'react';
import { Home, TrendingUp, Play, Heart, Library, Settings } from 'lucide-react';

function Sidebar({ user, activeTab, setActiveTab }) {
  return (
    <div className="w-[100px] bg-brand-orange h-full rounded-r-[40px] flex flex-col items-center py-8 z-20 relative shadow-[5px_0_20px_rgba(0,0,0,0.3)] shrink-0">
      {/* Profile Pic */}
      <div className="mb-10 w-full flex justify-center">
        <img 
          src={user?.images?.[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'} 
          alt="Profile" 
          className="w-12 h-12 rounded-full border-2 border-white/40 shadow-lg object-cover"
        />
      </div>

      {/* Nav Icons */}
      <div className="flex-1 flex flex-col items-center w-full gap-6">
        <NavItem icon={<Home size={22} />} label="Feed" active={activeTab === 'Feed'} onClick={() => setActiveTab('Feed')} />
        <NavItem icon={<TrendingUp size={22} />} label="Trending" active={activeTab === 'Trending'} onClick={() => setActiveTab('Trending')} />
        <NavItem icon={<Play size={22} fill="currentColor" className="ml-0.5" />} label="Player" active={activeTab === 'Player'} onClick={() => setActiveTab('Player')} />
        <NavItem icon={<Heart size={22} />} label="Favorites" active={activeTab === 'Favorites'} onClick={() => setActiveTab('Favorites')} />
        <NavItem icon={<Library size={22} />} label="Library" active={activeTab === 'Library'} onClick={() => setActiveTab('Library')} />
      </div>

      <div className="mt-auto w-full">
        <NavItem icon={<Settings size={22} />} label="Settings" active={activeTab === 'Settings'} onClick={() => setActiveTab('Settings')} />
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <div className="flex flex-col items-center gap-1 cursor-pointer group w-full" onClick={onClick}>
      <div className={`p-3 rounded-2xl transition-all duration-300 ${active ? 'bg-white/30 text-white shadow-inner scale-110' : 'text-white/70 group-hover:text-white group-hover:bg-white/20'}`}>
        {icon}
      </div>
      <span className={`text-[10px] font-semibold mt-1 transition-all ${active ? 'text-white' : 'text-white/70 group-hover:text-white'}`}>{label}</span>
    </div>
  );
}

export default Sidebar;
