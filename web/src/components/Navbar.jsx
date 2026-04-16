import { useState } from 'react';
import { Heart, Wallet, LogOut, Menu, X, AlertTriangle } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, address, connect, disconnect, isConnecting, networkError }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { key: 'browse', label: 'Browse Campaigns' },
    { key: 'create', label: 'Create Campaign' },
    { key: 'dashboard', label: 'Dashboard' },
  ];

  const handleNav = (key) => {
    setActiveTab(key);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Network Error Banner */}
      {networkError && (
        <div className="bg-red-900/80 border-b border-red-700 px-4 py-2.5 text-center text-sm text-red-200 flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          {networkError}
          <button onClick={connect} className="ml-3 px-3 py-1 rounded-lg bg-red-800 hover:bg-red-700 text-xs font-medium transition-colors">
            Switch Network
          </button>
        </div>
      )}

      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleNav('home')}>
            <Heart className="w-8 h-8 text-rose-500 fill-rose-500/20" />
            <span className="text-xl font-bold tracking-tight">TrustDonation</span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => handleNav(item.key)}
                className={`hover:text-rose-400 transition-colors ${activeTab === item.key ? 'text-rose-400' : ''}`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Wallet + Mobile Toggle */}
          <div className="flex items-center gap-3">
            {address ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 text-slate-300 text-sm border border-slate-700">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  {address.substring(0, 6)}...{address.substring(address.length - 4)}
                </div>
                <button title="Disconnect" onClick={disconnect} className="p-2 rounded-full bg-slate-800 hover:bg-rose-900/50 hover:text-rose-400 text-slate-400 transition-all active:scale-95">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button onClick={connect} disabled={isConnecting} className="flex items-center gap-2 px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-medium transition-all shadow-lg shadow-rose-500/20 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed">
                <Wallet className="w-4 h-4" />
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </button>
            )}

            {/* Mobile hamburger */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-800 bg-slate-900/95 backdrop-blur-lg">
            <div className="container mx-auto px-4 py-3 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => handleNav(item.key)}
                  className={`block w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    activeTab === item.key ? 'bg-rose-500/10 text-rose-400' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {address && (
                <div className="sm:hidden flex items-center gap-2 px-4 py-3 text-sm text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  {address.substring(0, 6)}...{address.substring(address.length - 4)}
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
