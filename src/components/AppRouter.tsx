import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import HomePage from '../pages/HomePage'
import BranchPage from '../pages/BranchPage'
import AuthPage from '../pages/AuthPage'
import ProfilePage from '../pages/ProfilePage'
import ReservationsPage from '../pages/ReservationsPage'
import VerifyEmailPage from '../pages/VerifyEmailPage'
import PhotoEnhancePage from '../pages/PhotoEnhancePage'
import PhotoCouponPage from '../pages/PhotoCouponPage'
import TermsPage from '../pages/TermsPage'
import ExpeditionsPage from '../pages/ExpeditionsPage'
import GolfPage from '../pages/GolfPage'
import LogbookPage from '../pages/LogbookPage'
import CommunityPage from '../pages/CommunityPage'
import WorldDiveMapPage from '../pages/WorldDiveMapPage'
import MarineDexPage from '../pages/MarineDexPage'

const AppRouter: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/reservations" element={<ReservationsPage />} />
      <Route path="/photo-enhance" element={<PhotoEnhancePage />} />
      <Route path="/photo-coupon" element={<PhotoCouponPage />} />
      <Route path="/terms" element={<TermsPage />} />

      {/* Scuba Diving Platform Core: World Dive Map, Marine Dex, Member Logbook & Regional Community */}
      <Route path="/map" element={<WorldDiveMapPage />} />
      <Route path="/dex" element={<MarineDexPage />} />
      <Route path="/logbook" element={<LogbookPage />} />
      <Route path="/community" element={<CommunityPage />} />
      <Route path="/community/:branchId" element={<CommunityPage />} />

      {/* Golf & Combo (OPEN SOON) */}
      <Route path="/expeditions" element={<ExpeditionsPage />} />
      <Route path="/expeditions/:slug" element={<ExpeditionsPage />} />
      <Route path="/golf" element={<GolfPage />} />
      <Route path="/golf/:country/:city" element={<GolfPage />} />

      {/* Philippines */}
      <Route path="/philippines/cebu" element={<BranchPage />} />
      <Route path="/philippines/bohol" element={<BranchPage />} />

      {/* Malaysia */}
      <Route path="/malaysia/kota-kinabalu" element={<BranchPage />} />

      {/* Indonesia */}
      <Route path="/indonesia/bali" element={<BranchPage />} />

      {/* Vietnam */}
      <Route path="/vietnam/nha-trang" element={<BranchPage />} />
      <Route path="/vietnam/phu-quoc" element={<BranchPage />} />

      {/* Thailand */}
      <Route path="/thailand/phuket" element={<BranchPage />} />

      {/* Legacy/Fallback redirects */}
      <Route path="/cebu" element={<Navigate to="/philippines/cebu" replace />} />
      <Route path="/bohol" element={<Navigate to="/philippines/bohol" replace />} />
      <Route path="/kota-kinabalu" element={<Navigate to="/malaysia/kota-kinabalu" replace />} />
      <Route path="/bali" element={<Navigate to="/indonesia/bali" replace />} />
      <Route path="/nha-trang" element={<Navigate to="/vietnam/nha-trang" replace />} />
      <Route path="/phu-quoc" element={<Navigate to="/vietnam/phu-quoc" replace />} />
      <Route path="/phuket" element={<Navigate to="/thailand/phuket" replace />} />

      {/* Catch-all redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRouter
