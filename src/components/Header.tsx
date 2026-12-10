import React, { useState, useEffect } from 'react';
import { NavTab } from '../types';
import { SargeLogo } from './Logos';
import { Menu, X, ChevronRight } from 'lucide-react';

interface HeaderProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  onOpenJoinModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems: { id: NavTab; label: string; badge?: string }[] = [
    { id: 'home', label: 'Anasayfa' },
    { id: 'projects', label: 'Projelerimiz' },
    { id: 'expo', label: 'SARGE EXPO', badge: '2027' },
    { id: 'announcements', label: 'Basında Biz' },
    { id: 'gallery', label: 'Galeri' },
    { id: 'sponsors', label: 'Sponsorlar' },
    { id: 'contact', label: 'İletişim' },
  ];

  const TAB_HREFS: Record<NavTab, string> = {
    home: '/',
    teams: '/teams',
    projects: '/projects',
    expo: '/expo',
    announcements: '/basinda-biz',
    gallery: '/gallery',
    sponsors: '/sponsors',
    contact: '/contact',
    admin: '/admin'
  };

  const handleTabClick = (tab: NavTab, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isHomeTop = activeTab === 'home' && !scrolled && !mobileMenuOpen;

  return (
    <header
      className={`${
        activeTab === 'home' ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
      } z-50 w-full transition-all duration-300`}
    >
      <nav
        className={`w-full transition-all duration-300 ${
          isHomeTop
            ? 'bg-gradient-to-b from-black/70 via-black/30 to-transparent border-b border-transparent py-4'
            : 'bg-[#09090b]/90 backdrop-blur-md border-b border-white/[0.06] py-3'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <a
            href="/"
            onClick={(e) => handleTabClick('home', e)}
            className="flex items-center gap-3 text-left group focus:outline-none shrink-0"
          >
            <SargeLogo size={36} showText={true} />
          </a>

          {/* Desktop Navigation - Minimal, borderless links */}
          <div className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const href = TAB_HREFS[item.id] || '/';
              return (
                <a
                  key={item.id}
                  href={href}
                  onClick={(e) => handleTabClick(item.id, e)}
                  className={`relative py-1 text-[11px] font-medium tracking-[0.08em] uppercase transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] text-blue-400/90 font-semibold tracking-normal">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute -bottom-0.5 left-0 right-0 h-[1.5px] bg-blue-500 rounded-full" />
                  )}
                </a>
              );
            })}

            <a
              href="/teams"
              onClick={(e) => handleTabClick('teams', e)}
              className={`ml-2 px-4 py-1.5 rounded text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                activeTab === 'teams'
                  ? 'bg-[#154eb8] text-white'
                  : 'bg-[#0d3b8c] hover:bg-[#154eb8] text-white'
              }`}
            >
              Bize Katılın
            </a>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded text-white/80 hover:text-white hover:bg-white/[0.06] focus:outline-none transition-colors"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Sheet */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/[0.06] bg-[#09090b]/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-1 mt-3">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const href = TAB_HREFS[item.id] || '/';
              return (
                <a
                  key={item.id}
                  href={href}
                  onClick={(e) => handleTabClick(item.id, e)}
                  className={`w-full text-left px-3 py-2.5 rounded text-xs font-medium uppercase tracking-wider flex items-center justify-between transition-colors ${
                    isActive
                      ? 'text-white bg-white/[0.06]'
                      : 'text-white/65 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] text-blue-400 font-semibold">
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}

            <div className="pt-3 border-t border-white/[0.06]">
              <a
                href="/teams"
                onClick={(e) => handleTabClick('teams', e)}
                className="w-full text-center py-2.5 rounded bg-[#0d3b8c] hover:bg-[#154eb8] text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                <span>Bize Katılın</span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
