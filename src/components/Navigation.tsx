import React, { useState, useEffect, useRef } from 'react'
import LanguageSwitcher from './LanguageSwitcher'
import {
  FaBars,
  FaBookOpen,
  FaChevronDown,
  FaClipboardList,
  FaFish,
  FaGlobeAsia,
  FaHome,
  FaInfoCircle,
  FaMagic,
  FaMapMarkerAlt,
  FaShip,
  FaStar,
  FaTimes,
  FaUserCircle,
  FaUsers,
} from 'react-icons/fa'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { DIVING_LOCATIONS } from '../data/diving-locations'
import { useLanguage } from '../contexts/LanguageContext'
import { useAuth } from '../contexts/AuthContext'

const Navigation: React.FC = () => {
  const { pathname } = useLocation()
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false)
  const [isMobileBranchSheetOpen, setIsMobileBranchSheetOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsMenuOpen(false)
    setIsBranchDropdownOpen(false)
    setIsMobileBranchSheetOpen(false)
  }, [pathname])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsBranchDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const currentBranch = DIVING_LOCATIONS.find((loc) => loc.path === pathname)
  const isPlatformSubpage =
    pathname.startsWith('/map') ||
    pathname.startsWith('/dex') ||
    pathname.startsWith('/logbook') ||
    pathname.startsWith('/community') ||
    pathname.startsWith('/expeditions') ||
    pathname.startsWith('/golf')
  const activeTab = searchParams.get('tab') || 'intro'
  const isHome = pathname === '/'

  const tabs = [
    { id: 'intro', label: t.nav.intro, icon: FaInfoCircle },
    { id: 'tours', label: t.nav.tours, icon: FaShip },
    { id: 'reviews', label: t.nav.reviews, icon: FaStar },
  ]

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled || currentBranch || isPlatformSubpage || isMenuOpen
            ? 'bg-ocean-dark/95 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.3)]'
            : 'bg-transparent border-b border-transparent'
        }`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Tier 1: Logo and Streamlined Platform Navigation */}
          <div className="flex items-center justify-between h-16 lg:h-20">
            <div className="flex items-center gap-3 md:gap-4 lg:gap-6 min-w-0">
              {/* Brand */}
              <Link
                to="/"
                className="group flex flex-shrink-0 items-center whitespace-nowrap transition-all duration-300 hover:opacity-90"
              >
                <div className="leading-tight">
                  <span className="block text-lg font-black text-white md:text-xl whitespace-nowrap">
                    빡스로컬다이빙
                  </span>
                  <span className="hidden text-[11px] font-bold text-parks-gold sm:block whitespace-nowrap">
                    Scuba Diving Platform
                  </span>
                </div>
              </Link>

              {/* Desktop Navigation Pill Bar */}
              <div className="hidden md:flex items-center gap-1 p-1 bg-white/5 rounded-full border border-white/10 flex-shrink-0">
                {/* 7-Branch Booking Dropdown */}
                <div className="relative flex-shrink-0" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsBranchDropdownOpen((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-black whitespace-nowrap flex-shrink-0 transition-all ${
                      currentBranch || isBranchDropdownOpen
                        ? 'bg-parks-gold text-ocean-dark shadow-md'
                        : 'text-white hover:bg-white/10'
                    }`}
                    aria-expanded={isBranchDropdownOpen}
                    aria-haspopup="menu"
                  >
                    <FaMapMarkerAlt size={12} className="flex-shrink-0" />
                    <span className="whitespace-nowrap">
                      {currentBranch
                        ? language === 'en'
                          ? currentBranch.name
                          : t.locations.locations[
                              DIVING_LOCATIONS.findIndex((l) => l.id === currentBranch.id)
                            ]?.nameKo || currentBranch.name
                        : '7개 지점 예약'}
                    </span>
                    <FaChevronDown
                      size={10}
                      className={`flex-shrink-0 transition-transform duration-200 ${isBranchDropdownOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isBranchDropdownOpen && (
                    <div
                      className="absolute left-0 mt-2.5 w-72 rounded-2xl border border-parks-gold/40 bg-[#042436] p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.85)] ring-1 ring-white/10 z-[70]"
                      role="menu"
                    >
                      <div className="px-3 py-2 text-xs font-black uppercase tracking-wider text-parks-gold border-b border-white/10 mb-1.5">
                        Parks 공식 직계약 7개 지점
                      </div>
                      <div className="grid grid-cols-1 gap-1.5">
                        {DIVING_LOCATIONS.map((loc, index) => {
                          const locT = t.locations.locations[index]
                          const displayName = language === 'en' ? loc.name : locT.nameKo
                          const isActive = pathname === loc.path
                          return (
                            <Link
                              key={loc.id}
                              to={`${loc.path}?tab=tours`}
                              role="menuitem"
                              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                                isActive
                                  ? 'bg-parks-gold text-[#053047] font-black'
                                  : 'bg-[#07344d] text-white hover:bg-[#0b4768]'
                              }`}
                            >
                              <span className="flex items-center gap-2.5">
                                <img
                                  src={`https://flagcdn.com/w40/${loc.icon}.png`}
                                  alt={`${displayName} flag`}
                                  className="h-4 w-5 rounded-sm object-cover"
                                />
                                <span>{displayName}</span>
                              </span>
                              <span
                                className={`text-[11px] ${
                                  isActive ? 'text-[#053047]/80' : 'text-cyan-300'
                                }`}
                              >
                                투어 보기 →
                              </span>
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-px h-5 bg-white/15 mx-0.5" />

                <Link
                  to="/map"
                  className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs lg:text-sm font-black whitespace-nowrap transition-all ${
                    pathname.startsWith('/map')
                      ? 'bg-cyan-400 text-ocean-dark shadow-md'
                      : 'text-cyan-200 hover:bg-cyan-400/15'
                  }`}
                >
                  <FaGlobeAsia size={13} />
                  <span>스탬프여권</span>
                </Link>

                <Link
                  to="/dex"
                  className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs lg:text-sm font-black whitespace-nowrap transition-all ${
                    pathname.startsWith('/dex')
                      ? 'bg-emerald-400 text-ocean-dark shadow-md'
                      : 'text-emerald-200 hover:bg-emerald-400/15'
                  }`}
                >
                  <FaFish size={13} />
                  <span>생물도감</span>
                </Link>

                <Link
                  to="/logbook"
                  className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs lg:text-sm font-black whitespace-nowrap transition-all ${
                    pathname.startsWith('/logbook')
                      ? 'bg-parks-gold text-ocean-dark shadow-md'
                      : 'text-parks-gold hover:bg-parks-gold/15'
                  }`}
                >
                  <FaBookOpen size={12} />
                  <span>로그북</span>
                </Link>

                <Link
                  to="/community"
                  className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs lg:text-sm font-black whitespace-nowrap transition-all ${
                    pathname.startsWith('/community')
                      ? 'bg-sky-300 text-ocean-dark shadow-md'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <FaUsers size={13} />
                  <span>커뮤니티</span>
                </Link>

                <Link
                  to="/golf"
                  className={`flex-shrink-0 hidden 2xl:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all ${
                    pathname.startsWith('/golf')
                      ? 'bg-white/20 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>골프</span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-black text-parks-gold">
                    SOON
                  </span>
                </Link>
              </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
              {!isHome && (
                <Link
                  to="/"
                  className="hidden 2xl:flex items-center gap-1.5 text-sm font-bold text-slate-300 hover:text-parks-gold transition-colors whitespace-nowrap"
                >
                  <FaHome size={16} />
                  <span>{t.nav.home}</span>
                </Link>
              )}
              {user && (
                <Link
                  to="/photo-enhance"
                  className={`hidden xl:flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition ${
                    pathname === '/photo-enhance'
                      ? 'bg-parks-gold text-ocean-dark'
                      : 'bg-white/5 text-slate-200 hover:bg-white/10 hover:text-parks-gold'
                  }`}
                >
                  <FaMagic size={13} />
                  <span>AI 사진보정</span>
                </Link>
              )}
              <Link
                to="/reservations"
                className={`hidden lg:flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition ${
                  pathname === '/reservations'
                    ? 'bg-parks-gold text-ocean-dark'
                    : 'bg-white/5 text-slate-200 hover:bg-white/10 hover:text-parks-gold'
                }`}
              >
                <FaClipboardList size={13} />
                <span>예약 내역</span>
              </Link>
              <Link
                to={user ? '/profile' : '/auth'}
                className={`hidden md:flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs lg:text-sm font-bold transition ${
                  pathname === '/profile' || pathname === '/auth'
                    ? 'bg-parks-gold text-ocean-dark'
                    : 'bg-white/10 text-white hover:bg-parks-gold hover:text-ocean-dark'
                }`}
              >
                <FaUserCircle size={15} />
                <span>{user ? '내 정보' : '로그인'}</span>
              </Link>
              <div className="scale-85 md:scale-100 origin-right flex-shrink-0">
                <LanguageSwitcher />
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 text-white bg-white/5 rounded-lg border border-white/10 flex-shrink-0"
                aria-label="Toggle menu"
              >
                {isMenuOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
              </button>
            </div>
          </div>

          {/* Tier 2: Branch Sub-Tabs */}
          {currentBranch && (
            <div className="flex items-center justify-center gap-2 pb-3 pt-1 border-t border-white/5 animate-slide-down overflow-x-auto no-scrollbar">
              {tabs.map((tab) => (
                <Link
                  key={tab.id}
                  to={`${currentBranch.path}?tab=${tab.id}`}
                  className={`flex-shrink-0 flex items-center gap-2 px-4 md:px-6 py-2 rounded-lg text-xs md:text-sm font-bold transition-all ${
                    activeTab === tab.id
                      ? 'text-parks-gold bg-white/5 border border-parks-gold/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <tab.icon
                    size={14}
                    className={activeTab === tab.id ? 'text-parks-gold' : 'text-slate-500'}
                  />
                  {tab.label}
                </Link>
              ))}
              <Link
                to={`/map?spot=${currentBranch.id}`}
                className="flex-shrink-0 flex items-center gap-2 px-4 md:px-5 py-2 rounded-lg text-xs md:text-sm font-bold text-cyan-300 hover:text-white hover:bg-white/5 transition-all"
              >
                <FaGlobeAsia size={14} />
                실시간 시야·사진
              </Link>
              <Link
                to={`/community/${currentBranch.id}`}
                className="flex-shrink-0 flex items-center gap-2 px-4 md:px-5 py-2 rounded-lg text-xs md:text-sm font-bold text-slate-200 hover:text-parks-gold hover:bg-white/5 transition-all"
              >
                <FaUsers size={14} />
                지점 커뮤니티
              </Link>
            </div>
          )}
        </div>

        {/* Bottom glow line when scrolled or has subtabs */}
        {(isScrolled || currentBranch || isMenuOpen) && (
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-parks-gold/30 to-transparent"></div>
        )}
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`
        fixed inset-0 z-40 bg-ocean-dark/95 backdrop-blur-xl transition-all duration-300 md:hidden overflow-y-auto
        ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none translate-x-full'}
      `}
      >
        <div className="flex flex-col min-h-full pt-24 px-6 pb-24">
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">
              스쿠버다이빙 놀이터
            </p>
            <Link
              to="/map"
              className="flex items-center justify-between p-4 text-[#053047] font-black bg-cyan-400 rounded-xl"
            >
              <span className="inline-flex items-center gap-2.5">
                <FaGlobeAsia />스탬프 여권 · 바다 정복 지도
              </span>
              <span className="text-xs">→</span>
            </Link>
            <Link
              to="/dex"
              className="flex items-center justify-between p-4 text-emerald-200 font-black bg-emerald-500/15 rounded-xl border border-emerald-400/35"
            >
              <span className="inline-flex items-center gap-2.5">
                <FaFish />해양생물 도감 (24종)
              </span>
              <span className="text-xs">→</span>
            </Link>
            <Link
              to="/logbook"
              className="flex items-center justify-between p-4 text-[#053047] font-black bg-parks-gold rounded-xl"
            >
              <span className="inline-flex items-center gap-2.5">
                <FaBookOpen />내 다이빙 로그북
              </span>
              <span className="text-xs">→</span>
            </Link>
            <Link
              to="/community"
              className="flex items-center justify-between p-4 text-cyan-200 font-black bg-white/5 rounded-xl border border-white/15"
            >
              <span className="inline-flex items-center gap-2.5">
                <FaUsers />7개 지점별 다이버 커뮤니티
              </span>
              <span className="text-xs">→</span>
            </Link>
          </div>

          <div className="mt-7 space-y-2.5">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">
              Parks 직계약 7개 지점 바로 예약
            </p>
            {DIVING_LOCATIONS.map((loc, index) => {
              const locT = t.locations.locations[index]
              const displayName = language === 'en' ? loc.name : locT.nameKo
              return (
                <Link
                  key={loc.id}
                  to={`${loc.path}?tab=tours`}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                    pathname === loc.path
                      ? 'bg-parks-gold/10 border-parks-gold text-parks-gold'
                      : 'bg-white/5 border-white/5 text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={`https://flagcdn.com/w80/${loc.icon}.png`}
                      alt={`${displayName} flag`}
                      className="w-7 h-7 object-cover rounded-md"
                    />
                    <span className="font-bold">{displayName}</span>
                  </div>
                  <div className="text-xs text-parks-gold font-bold">투어 예약 →</div>
                </Link>
              )
            })}
          </div>

          <div className="mt-7 pt-6 border-t border-white/10 space-y-2.5">
            <Link
              to="/golf"
              className="flex items-center justify-between p-3.5 text-slate-300 font-bold bg-white/5 rounded-xl border border-white/10"
            >
              <span>다이빙 × 골프 콤보</span>
              <span className="rounded-full bg-parks-gold/20 px-2.5 py-0.5 text-[10px] font-black text-parks-gold">
                OPEN SOON
              </span>
            </Link>
            <Link
              to="/"
              className="flex items-center gap-3 p-3.5 text-white font-bold bg-white/5 rounded-xl border border-white/5"
            >
              <FaHome className="text-parks-gold" />
              <span>{t.nav.home}</span>
            </Link>
            <Link
              to={user ? '/profile' : '/auth'}
              className="flex items-center gap-3 p-3.5 text-white font-bold bg-white/5 rounded-xl border border-white/5"
            >
              <FaUserCircle className="text-parks-gold" />
              <span>{user ? '내 다이빙 정보' : '로그인 / 회원가입'}</span>
            </Link>
            <Link
              to="/reservations"
              className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 p-3.5 font-bold text-white"
            >
              <FaClipboardList className="text-parks-gold" />
              <span>예약 내역 조회</span>
            </Link>
            {user && (
              <Link
                to="/photo-enhance"
                className="flex items-center gap-3 p-3.5 text-white font-bold bg-white/5 rounded-xl border border-white/5"
              >
                <FaMagic className="text-parks-gold" />
                <span>AI 사진보정</span>
              </Link>
            )}
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-slate-500 mb-1">{t.footer.companyName}</p>
            <p className="text-[10px] text-slate-600">{t.footer.allRightsReserved}</p>
          </div>
        </div>
      </div>

      {/* Mobile 7-Branch Quick Bottom Sheet */}
      {isMobileBranchSheetOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            onClick={() => setIsMobileBranchSheetOpen(false)}
            className="absolute inset-0 bg-black/70"
            aria-label="지점 선택 닫기"
          />
          <div className="absolute bottom-16 left-0 right-0 rounded-t-3xl border-t border-parks-gold/40 bg-[#042436] p-5 pb-6 shadow-[0_-16px_40px_rgba(0,0,0,0.75)]">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-parks-gold">
                  Parks 직계약 7개 지점
                </p>
                <p className="text-base font-black text-white">어느 바다로 떠나실까요?</p>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileBranchSheetOpen(false)}
                className="rounded-full bg-[#07344d] p-2 text-slate-200 hover:text-white"
                aria-label="닫기"
              >
                <FaTimes size={16} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DIVING_LOCATIONS.map((loc, index) => {
                const locT = t.locations.locations[index]
                const displayName = language === 'en' ? loc.name : locT.nameKo
                const isActive = pathname === loc.path
                return (
                  <Link
                    key={loc.id}
                    to={`${loc.path}?tab=tours`}
                    onClick={() => setIsMobileBranchSheetOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-3 text-sm font-black transition ${
                      isActive
                        ? 'bg-parks-gold text-[#053047]'
                        : 'bg-[#07344d] text-white hover:bg-[#0b4768]'
                    }`}
                  >
                    <img
                      src={`https://flagcdn.com/w40/${loc.icon}.png`}
                      alt={`${displayName} flag`}
                      className="h-4 w-5 rounded-sm object-cover flex-shrink-0"
                    />
                    <span className="truncate">{displayName}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed 4-Tab Bottom Bar */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/15 bg-[#042436]/95 backdrop-blur-xl shadow-[0_-8px_28px_rgba(0,0,0,0.45)] md:hidden"
        role="navigation"
        aria-label="모바일 하단 빠른 메뉴"
      >
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
          <Link
            to="/"
            onClick={() => setIsMobileBranchSheetOpen(false)}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-black transition ${
              isHome && !isMobileBranchSheetOpen ? 'text-parks-gold' : 'text-slate-300'
            }`}
          >
            <FaHome size={18} />
            <span>홈</span>
          </Link>
          <Link
            to="/map"
            onClick={() => setIsMobileBranchSheetOpen(false)}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-black transition ${
              pathname.startsWith('/map') && !isMobileBranchSheetOpen
                ? 'text-cyan-300'
                : 'text-slate-300'
            }`}
          >
            <FaGlobeAsia size={18} />
            <span>스탬프여권</span>
          </Link>
          <Link
            to="/dex"
            onClick={() => setIsMobileBranchSheetOpen(false)}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-black transition ${
              pathname.startsWith('/dex') && !isMobileBranchSheetOpen
                ? 'text-emerald-300'
                : 'text-slate-300'
            }`}
          >
            <FaFish size={18} />
            <span>생물도감</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsMobileBranchSheetOpen((prev) => !prev)}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-black transition ${
              isMobileBranchSheetOpen || currentBranch ? 'text-parks-gold' : 'text-slate-300'
            }`}
          >
            <FaMapMarkerAlt size={18} />
            <span>7개지점</span>
          </button>
        </div>
      </div>
    </>
  )
}

export default Navigation
