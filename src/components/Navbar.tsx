import React, { useState } from 'react';
import {
  Globe,
  Sliders,
  Bell,
  LogOut,
  Sparkles,
  ShieldAlert,
  Mic,
  FileText,
  Check,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';

export const Navbar: React.FC = () => {
  const {
    user,
    isDemoMode,
    toggleDemoMode,
    language,
    setLanguage,
    t,
    accessibility,
    setIsAccessibilityOpen,
    setIsEditProfileOpen,
    unreadNotificationCount,
    notifications,
    markNotificationsAsRead,
    clearNotifications,
    logout,
    activeTab,
    setActiveTab,
  } = useApp();

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isNotifsOpen, setIsNotifsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const navLinks = [
    { id: 'dashboard', label: t.dashboard },
    { id: 'records', label: t.records },
    { id: 'medications', label: t.medications },
    { id: 'appointments', label: t.appointments },
  ];

  const userInitials = user?.profile?.fullName
    ? user.profile.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'SJ';

  return (
    <header className="h-16 bg-[#0F172A] text-white flex items-center justify-between px-4 sm:px-8 shrink-0 z-40 border-b border-slate-800/80 shadow-sm">
      {/* Brand Logo & Top Nav Links */}
      <div className="flex items-center gap-6 md:gap-8">
        <div
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <span className="text-teal-400 font-bold text-2xl tracking-tight transition group-hover:text-teal-300">
            AVENZA
          </span>
        </div>

        {/* Header Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-slate-300 text-sm font-medium">
          {navLinks.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                className={`transition-colors py-1 cursor-pointer ${
                  isActive
                    ? 'text-white border-b-2 border-teal-400 font-semibold'
                    : 'hover:text-white text-slate-300'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Demo Mode Badge */}
        {isDemoMode ? (
          <button
            onClick={() => toggleDemoMode(false)}
            className="bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-lg border border-orange-500/20 transition flex items-center gap-1.5 cursor-pointer"
            title="Click to switch to real user profile"
          >
            <span>{t.demoBadge}</span>
            <span className="hidden sm:inline">— Synthetic data</span>
          </button>
        ) : (
          <button
            onClick={() => toggleDemoMode(true)}
            className="hidden sm:flex items-center gap-1.5 text-[11px] bg-slate-800 hover:bg-slate-700 text-amber-300 px-2.5 py-1 rounded-lg border border-slate-700 transition"
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Try Demo</span>
          </button>
        )}

        {/* Always-Available Critical Actions */}
        {/* Emergency Health Card Quick Access */}
        <button
          onClick={() => setActiveTab('emergencyCard')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 transition text-xs font-semibold focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:outline-none cursor-pointer"
          title={t.emergencyCard}
          aria-label="Emergency Health Card"
        >
          <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          <span className="hidden lg:inline">{t.emergencyCard}</span>
        </button>

        {/* Talk to Avenza Quick Mic */}
        <button
          onClick={() => setActiveTab('talkToAvenza')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/30 transition text-xs font-semibold focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:outline-none cursor-pointer"
          title={t.talkToAvenza}
          aria-label="Talk to Avenza"
        >
          <Mic className="w-3.5 h-3.5 text-teal-400" />
          <span className="hidden md:inline">{t.talkToAvenza}</span>
        </button>

        {/* Language Selector Pill */}
        <div className="relative">
          <button
            onClick={() => setIsLangOpen(!isLangOpen)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700/90 px-3 py-1.5 rounded-full border border-slate-700/80 transition cursor-pointer"
            title="Change Language"
            aria-label="Language selector"
          >
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-xs text-slate-300 font-medium">
              {SUPPORTED_LANGUAGES.find((l) => l.code === language)?.nativeName || 'English'}
            </span>
          </button>

          {isLangOpen && (
            <div
              className="absolute right-0 mt-2 w-56 bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 py-2 z-50 animate-in fade-in zoom-in-95 duration-100"
              onMouseLeave={() => setIsLangOpen(false)}
            >
              <div className="px-3.5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800">
                Language Selection (8)
              </div>
              <div className="max-h-64 overflow-y-auto">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setIsLangOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between hover:bg-slate-800 transition ${
                      language === lang.code ? 'text-teal-400 bg-teal-950/40 font-bold' : 'text-slate-200'
                    }`}
                  >
                    <div>
                      <span className="font-medium">{lang.nativeName}</span>
                      <span className="text-[10px] text-slate-400 block">{lang.englishName}</span>
                    </div>
                    {language === lang.code && <Check className="w-3.5 h-3.5 text-teal-400" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Accessibility Quick Toggle */}
        <button
          onClick={() => setIsAccessibilityOpen(true)}
          className={`p-2 rounded-xl transition ${
            accessibility.elderFriendlyMode || accessibility.largeText || accessibility.highContrast
              ? 'bg-teal-500 text-slate-950 font-bold'
              : 'hover:bg-slate-800 text-slate-300 hover:text-white'
          }`}
          title={t.accessibility}
          aria-label={t.accessibility}
        >
          <Sliders className="w-4 h-4" />
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsNotifsOpen(!isNotifsOpen)}
            className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition relative"
            title={t.notifications}
            aria-label={t.notifications}
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-teal-400 rounded-full ring-2 ring-[#0F172A]" />
            )}
          </button>

          {isNotifsOpen && (
            <div
              className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 py-2 z-50"
              onMouseLeave={() => setIsNotifsOpen(false)}
            >
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs uppercase tracking-wider text-white">
                    {t.notifications}
                  </span>
                  {unreadNotificationCount > 0 && (
                    <span className="text-[10px] bg-teal-900 text-teal-300 px-1.5 py-0.5 rounded-full font-bold">
                      {unreadNotificationCount}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => markNotificationsAsRead()}
                    className="text-teal-400 hover:text-teal-300 text-[11px]"
                  >
                    {t.markAllAsRead}
                  </button>
                  <button
                    onClick={() => clearNotifications()}
                    className="text-slate-400 hover:text-rose-400 p-1"
                    title={t.clearAll}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs">
                    {t.noNotifications}
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3.5 text-xs transition hover:bg-slate-800/80 cursor-pointer ${
                        !notif.isRead ? 'bg-teal-950/20 border-l-2 border-teal-400' : ''
                      }`}
                      onClick={() => {
                        markNotificationsAsRead(notif.id);
                        if (notif.actionTab) setActiveTab(notif.actionTab);
                        setIsNotifsOpen(false);
                      }}
                    >
                      <div className="flex items-center justify-between text-slate-300 font-bold mb-1">
                        <span>{notif.title}</span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(notif.date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] leading-relaxed">{notif.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Menu */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="w-8 h-8 rounded-full bg-teal-600 hover:bg-teal-500 flex items-center justify-center text-white font-bold text-xs transition cursor-pointer shadow-sm"
            title="User Profile"
          >
            {userInitials}
          </button>

          {isUserMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-60 bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 py-2 z-50"
              onMouseLeave={() => setIsUserMenuOpen(false)}
            >
              <div className="px-4 py-2.5 border-b border-slate-800">
                <p className="text-xs font-bold text-white truncate">
                  {user?.profile?.fullName || (isDemoMode ? 'Sarah Jenkins (Demo)' : 'Patient')}
                </p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email || 'patient@avenza.health'}</p>
                {user?.profile?.age !== undefined && (
                  <p className="text-[11px] text-teal-400 mt-1 font-mono font-medium">
                    Age: {user.profile.age} yrs • Blood: {user.profile.bloodGroup || 'O+'}
                  </p>
                )}
              </div>

              {!isDemoMode ? (
                <button
                  onClick={() => {
                    toggleDemoMode(true);
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-amber-300 hover:bg-slate-800 flex items-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.switchToDemo}</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    toggleDemoMode(false);
                    setIsUserMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-teal-300 hover:bg-slate-800 flex items-center gap-2"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{t.switchToReal}</span>
                </button>
              )}

              <button
                id="navbar-edit-profile-btn"
                onClick={() => {
                  setIsEditProfileOpen(true);
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-xs text-teal-300 hover:bg-slate-800 flex items-center gap-2 font-medium"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('emergencyCard');
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{t.emergencyCard}</span>
              </button>

              <div className="border-t border-slate-800 my-1" />

              <button
                onClick={() => {
                  logout();
                  setIsUserMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-slate-800 flex items-center gap-2 font-medium"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.logout}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
