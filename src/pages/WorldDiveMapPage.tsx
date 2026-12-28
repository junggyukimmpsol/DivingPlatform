import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  FaCamera,
  FaCommentDots,
  FaFish,
  FaGlobeAsia,
  FaHeart,
  FaRegHeart,
  FaShieldAlt,
  FaThermometerHalf,
  FaTimes,
  FaTrash,
  FaWater,
} from 'react-icons/fa'
import { useAuth } from '../contexts/AuthContext'
import { WORLD_DIVE_SPOTS, WorldDiveSpot } from '../data/worldDiveSpots'
import { MARINE_DEX_SPECIES } from '../data/marineDex'

interface SpotSummary {
  photoCount: number
  conditionCount: number
  avgVisibilityM: number | null
  avgWaterTempC: number | null
  latestReportDate: string | null
}

interface DiveMapPhoto {
  id: string
  spotId: string
  authorName: string
  authorCert: string
  diveDate: string
  caption: string
  visibilityM: number | null
  waterTempC: number | null
  marineLife: string
  imageUrl: string
  likeCount: number
  commentCount: number
  likedByMe: boolean
  isMine: boolean
  createdAt: string
}

interface DiveMapComment {
  id: string
  authorName: string
  authorCert: string
  content: string
  createdAt: string
}

interface ConditionReport {
  id: string
  spotId: string
  authorName: string
  authorCert: string
  reportDate: string
  visibilityM: number
  waterTempC: number
  currentLevel: 'calm' | 'moderate' | 'strong'
  note: string
  createdAt: string
}

const CURRENT_LABEL: Record<string, { text: string; badge: string }> = {
  calm: { text: '조류 약함', badge: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35' },
  moderate: { text: '조류 보통', badge: 'bg-amber-500/20 text-amber-200 border border-amber-400/35' },
  strong: { text: '조류 강함', badge: 'bg-rose-500/20 text-rose-200 border border-rose-400/35' },
}

const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const FlyToSpot: React.FC<{ spot: WorldDiveSpot }> = ({ spot }) => {
  const map = useMap()
  useEffect(() => {
    map.flyTo([spot.lat, spot.lng], 5, { duration: 0.65 })
  }, [map, spot.lat, spot.lng])
  return null
}

const createSpotPinIcon = (
  spot: WorldDiveSpot,
  isSelected: boolean,
  summary?: SpotSummary,
) => {
  const shortName = spot.nameKo.split(' ')[0]
  const totalPosts = (summary?.photoCount || 0) + (summary?.conditionCount || 0)
  const visBadge =
    summary?.avgVisibilityM != null
      ? `<span style="margin-left:4px;padding:1px 5px;border-radius:9999px;background:rgba(34,211,238,0.2);color:#67e8f9;font-size:10px;font-weight:800;">${summary.avgVisibilityM}m</span>`
      : totalPosts > 0
        ? `<span style="margin-left:4px;padding:1px 5px;border-radius:9999px;background:rgba(255,255,255,0.16);color:#e2e8f0;font-size:10px;font-weight:800;">${totalPosts}</span>`
        : ''

  const bg = isSelected
    ? '#fbbf24'
    : spot.isParksBranch
      ? '#053047'
      : '#0f172a'
  const textColor = isSelected ? '#053047' : '#ffffff'
  const border = isSelected
    ? '2px solid #ffffff'
    : spot.isParksBranch
      ? '2px solid #fbbf24'
      : '1.5px solid rgba(56,189,248,0.75)'
  const shadow = isSelected
    ? '0 0 0 5px rgba(251,191,36,0.35), 0 8px 20px rgba(0,0,0,0.45)'
    : '0 4px 12px rgba(0,0,0,0.4)'
  const scale = isSelected ? 'scale(1.08)' : 'scale(1)'

  return L.divIcon({
    className: 'parks-spot-pin-wrapper',
    html: `
      <div style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:9999px;background:${bg};color:${textColor};border:${border};box-shadow:${shadow};transform:${scale};white-space:nowrap;font-size:11px;font-weight:900;line-height:1.2;cursor:pointer;transition:transform 0.15s ease;">
        <img src="https://flagcdn.com/w40/${spot.flag}.png" alt="" style="width:14px;height:14px;border-radius:9999px;object-fit:cover;flex-shrink:0;" />
        <span>${shortName}</span>
        ${visBadge}
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [38, 14],
  })
}

const WorldDiveMapPage: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialSpotId = searchParams.get('spot') || 'cebu'
  const selectedSpot = useMemo(
    () => WORLD_DIVE_SPOTS.find((s) => s.id === initialSpotId) || WORLD_DIVE_SPOTS[0],
    [initialSpotId],
  )

  const [activeTab, setActiveTab] = useState<'photos' | 'conditions'>('photos')
  const [mapStyle, setMapStyle] = useState<'clean' | 'satellite'>('clean')
  const [summaries, setSummaries] = useState<Record<string, SpotSummary>>({})
  const [photos, setPhotos] = useState<DiveMapPhoto[]>([])
  const [conditions, setConditions] = useState<ConditionReport[]>([])
  const [loadingSpot, setLoadingSpot] = useState(false)

  // Photo upload modal
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoDate, setPhotoDate] = useState(todayStr())
  const [photoCaption, setPhotoCaption] = useState('')
  const [photoVisibility, setPhotoVisibility] = useState('20')
  const [photoTemp, setPhotoTemp] = useState('28')
  const [photoSpecies, setPhotoSpecies] = useState<string[]>([])
  const [photoSubmitting, setPhotoSubmitting] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)

  // Condition modal
  const [isCondModalOpen, setIsCondModalOpen] = useState(false)
  const [condDate, setCondDate] = useState(todayStr())
  const [condVisibility, setCondVisibility] = useState('20')
  const [condTemp, setCondTemp] = useState('28')
  const [condCurrent, setCondCurrent] = useState<'calm' | 'moderate' | 'strong'>('calm')
  const [condNote, setCondNote] = useState('')
  const [condSubmitting, setCondSubmitting] = useState(false)
  const [condError, setCondError] = useState<string | null>(null)

  // Comments
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null)
  const [commentsMap, setCommentsMap] = useState<Record<string, DiveMapComment[]>>({})
  const [commentText, setCommentText] = useState('')
  const [commentBusy, setCommentBusy] = useState(false)

  const selectSpot = (spotId: string) => {
    setSearchParams({ spot: spotId })
  }

  const fetchSummary = async () => {
    try {
      const res = await fetch('/api/dive-map/summary')
      const data = (await res.json().catch(() => ({}))) as { summaries?: Record<string, SpotSummary> }
      if (res.ok && data.summaries) setSummaries(data.summaries)
    } catch {
      // ignore
    }
  }

  const fetchSpotDetails = async (spotId: string) => {
    setLoadingSpot(true)
    try {
      const [photosRes, condRes] = await Promise.all([
        fetch(`/api/dive-map/photos?spot=${encodeURIComponent(spotId)}`, { credentials: 'include' }),
        fetch(`/api/dive-map/conditions?spot=${encodeURIComponent(spotId)}`),
      ])
      const photosJson = (await photosRes.json().catch(() => ({}))) as { photos?: DiveMapPhoto[] }
      const condJson = (await condRes.json().catch(() => ({}))) as { reports?: ConditionReport[] }
      if (photosRes.ok) setPhotos(photosJson.photos || [])
      if (condRes.ok) setConditions(condJson.reports || [])
    } finally {
      setLoadingSpot(false)
    }
  }

  useEffect(() => {
    fetchSummary()
  }, [])

  useEffect(() => {
    fetchSpotDetails(selectedSpot.id)
    setOpenCommentsId(null)
  }, [selectedSpot.id])

  const openPhotoUpload = () => {
    if (!user) {
      navigate('/auth')
      return
    }
    setPhotoFile(null)
    setPhotoDate(todayStr())
    setPhotoCaption('')
    setPhotoVisibility('20')
    setPhotoTemp('28')
    setPhotoSpecies([])
    setPhotoError(null)
    setIsPhotoModalOpen(true)
  }

  const openConditionCheckIn = () => {
    if (!user) {
      navigate('/auth')
      return
    }
    setCondDate(todayStr())
    setCondVisibility('20')
    setCondTemp('28')
    setCondCurrent('calm')
    setCondNote('')
    setCondError(null)
    setIsCondModalOpen(true)
  }

  const toggleSpeciesTag = (nameKo: string) => {
    setPhotoSpecies((prev) =>
      prev.includes(nameKo) ? prev.filter((s) => s !== nameKo) : [...prev, nameKo].slice(0, 5),
    )
  }

  const handlePhotoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!photoFile) {
      setPhotoError('업로드할 수중 사진을 선택해 주세요.')
      return
    }
    if (!photoCaption.trim()) {
      setPhotoError('짧은 사진 설명이나 포인트 후기를 입력해 주세요.')
      return
    }
    setPhotoSubmitting(true)
    setPhotoError(null)
    try {
      const form = new FormData()
      form.append('spotId', selectedSpot.id)
      form.append('diveDate', photoDate)
      form.append('caption', photoCaption.trim())
      if (photoVisibility) form.append('visibilityM', photoVisibility)
      if (photoTemp) form.append('waterTempC', photoTemp)
      if (photoSpecies.length > 0) form.append('marineLife', photoSpecies.join(', '))
      form.append('photo', photoFile)

      const res = await fetch('/api/dive-map/photos', {
        method: 'POST',
        credentials: 'include',
        body: form,
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setPhotoError(data.error || '사진 업로드에 실패했습니다.')
      } else {
        setIsPhotoModalOpen(false)
        setActiveTab('photos')
        await Promise.all([fetchSpotDetails(selectedSpot.id), fetchSummary()])
      }
    } catch {
      setPhotoError('네트워크 오류가 발생했습니다.')
    } finally {
      setPhotoSubmitting(false)
    }
  }

  const handleCondSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCondSubmitting(true)
    setCondError(null)
    try {
      const res = await fetch('/api/dive-map/conditions', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          spotId: selectedSpot.id,
          reportDate: condDate,
          visibilityM: Number(condVisibility),
          waterTempC: Number(condTemp),
          currentLevel: condCurrent,
          note: condNote.trim(),
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setCondError(data.error || '시야 리포트 등록에 실패했습니다.')
      } else {
        setIsCondModalOpen(false)
        setActiveTab('conditions')
        await Promise.all([fetchSpotDetails(selectedSpot.id), fetchSummary()])
      }
    } catch {
      setCondError('네트워크 오류가 발생했습니다.')
    } finally {
      setCondSubmitting(false)
    }
  }

  const handleLikePhoto = async (photoId: string) => {
    if (!user) {
      navigate('/auth')
      return
    }
    const res = await fetch(`/api/dive-map/photos/${photoId}/like`, {
      method: 'POST',
      credentials: 'include',
    })
    const data = (await res.json().catch(() => ({}))) as { liked?: boolean; likeCount?: number }
    if (res.ok) {
      setPhotos((prev) =>
        prev.map((p) =>
          p.id === photoId
            ? {
                ...p,
                likedByMe: Boolean(data.liked),
                likeCount: typeof data.likeCount === 'number' ? data.likeCount : p.likeCount,
              }
            : p,
        ),
      )
    }
  }

  const handleDeletePhoto = async (photoId: string) => {
    if (!window.confirm('이 수중 사진을 삭제하시겠습니까?')) return
    const res = await fetch(`/api/dive-map/photos/${photoId}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== photoId))
      fetchSummary()
    }
  }

  const toggleComments = async (photoId: string) => {
    if (openCommentsId === photoId) {
      setOpenCommentsId(null)
      return
    }
    setOpenCommentsId(photoId)
    setCommentText('')
    const res = await fetch(`/api/dive-map/photos/${photoId}/comments`)
    const data = (await res.json().catch(() => ({}))) as { comments?: DiveMapComment[] }
    if (res.ok) {
      setCommentsMap((prev) => ({ ...prev, [photoId]: data.comments || [] }))
    }
  }

  const handlePostComment = async (e: React.FormEvent, photoId: string) => {
    e.preventDefault()
    if (!user) {
      navigate('/auth')
      return
    }
    if (!commentText.trim()) return
    setCommentBusy(true)
    try {
      const res = await fetch(`/api/dive-map/photos/${photoId}/comments`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ content: commentText.trim() }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        comment?: DiveMapComment
        commentCount?: number
      }
      if (res.ok && data.comment) {
        setCommentsMap((prev) => ({
          ...prev,
          [photoId]: [...(prev[photoId] || []), data.comment!],
        }))
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === photoId
              ? {
                  ...p,
                  commentCount:
                    typeof data.commentCount === 'number' ? data.commentCount : p.commentCount + 1,
                }
              : p,
          ),
        )
        setCommentText('')
      }
    } finally {
      setCommentBusy(false)
    }
  }

  const activeSummary = summaries[selectedSpot.id]

  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-20">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-parks-gold/20 px-3.5 py-1 text-xs font-black text-parks-gold">
              <FaGlobeAsia />
              INTERACTIVE WORLD DIVE MAP
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black text-white">
              월드 다이빙 맵 · 실시간 시야 &amp; 수중 사진 핀
            </h1>
            <p className="mt-2 text-sm text-cyan-100/80">
              지도에서 나라·바다를 클릭해 다이버들이 올린 수중 사진에 댓글을 달고, 날짜별 시야와 수온 컨디션을 확인하세요.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/dex"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/20 hover:border-parks-gold text-xs sm:text-sm font-bold text-cyan-100 hover:text-parks-gold transition"
            >
              <FaFish />해양생물 도감
            </Link>
            <button
              type="button"
              onClick={openConditionCheckIn}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-cyan-400 hover:bg-white text-[#053047] font-black text-xs sm:text-sm transition"
            >
              <FaThermometerHalf />오늘 시야·수온 기록
            </button>
            <button
              type="button"
              onClick={openPhotoUpload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-xs sm:text-sm shadow-lg transition"
            >
              <FaCamera />수중 사진 핀 꽂기
            </button>
          </div>
        </div>

        {/* Spot Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {WORLD_DIVE_SPOTS.map((spot) => {
            const sum = summaries[spot.id]
            const isSelected = spot.id === selectedSpot.id
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => selectSpot(spot.id)}
                className={`flex-shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition border ${
                  isSelected
                    ? 'bg-parks-gold text-[#053047] border-parks-gold font-black'
                    : spot.isParksBranch
                      ? 'bg-[#053047] text-white border-parks-gold/35 hover:border-parks-gold'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
              >
                <img
                  src={`https://flagcdn.com/w40/${spot.flag}.png`}
                  alt={spot.countryKo}
                  className="h-3.5 w-3.5 rounded-full object-cover"
                />
                <span>{spot.nameKo.split(' ')[0]}</span>
                {spot.isParksBranch && !isSelected && (
                  <span className="rounded bg-parks-gold/20 px-1.5 py-0.5 text-[9px] font-black text-parks-gold">
                    직계약
                  </span>
                )}
                {sum && (sum.photoCount > 0 || sum.conditionCount > 0) && (
                  <span className="opacity-75">
                    ({sum.photoCount + sum.conditionCount})
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Main Split: Interactive Map + Spot Feed Panel */}
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
          {/* Interactive Map */}
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#042436] shadow-2xl">
              <div className="h-[420px] sm:h-[520px] w-full relative z-10">
                {/* Map Layer Switcher */}
                <div className="absolute top-3 right-3 z-[1000] flex items-center gap-1 rounded-full bg-[#042436]/90 p-1 border border-white/20 shadow-lg backdrop-blur-md">
                  {([
                    { id: 'clean', label: '깔끔한 지도' },
                    { id: 'satellite', label: '위성 뷰' },
                  ] as const).map((layer) => (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setMapStyle(layer.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition whitespace-nowrap ${
                        mapStyle === layer.id
                          ? 'bg-parks-gold text-[#053047] font-black'
                          : 'text-slate-200 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {layer.label}
                    </button>
                  ))}
                </div>
                <MapContainer
                  center={[selectedSpot.lat, selectedSpot.lng]}
                  zoom={4}
                  minZoom={2}
                  maxZoom={11}
                  maxBounds={[[-65, -180], [75, 180]]}
                  maxBoundsViscosity={1.0}
                  scrollWheelZoom={true}
                  className="h-full w-full bg-[#0a2538]"
                >
                  {mapStyle === 'clean' && (
                    <TileLayer
                      key="osm-clean"
                      attribution="&copy; OpenStreetMap contributors"
                      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                      maxZoom={11}
                      className="parks-clean-map-tiles"
                    />
                  )}
                  {mapStyle === 'satellite' && (
                    <>
                      <TileLayer
                        key="esri-satellite"
                        attribution="Tiles &copy; Esri"
                        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                        maxZoom={11}
                      />
                      <TileLayer
                        key="esri-boundaries"
                        attribution=""
                        url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                        maxZoom={11}
                      />
                    </>
                  )}
                  <FlyToSpot spot={selectedSpot} />
                  {WORLD_DIVE_SPOTS.map((spot) => {
                    const isSelected = spot.id === selectedSpot.id
                    const sum = summaries[spot.id]
                    const pinIcon = createSpotPinIcon(spot, isSelected, sum)
                    return (
                      <Marker
                        key={spot.id}
                        position={[spot.lat, spot.lng]}
                        icon={pinIcon}
                        zIndexOffset={isSelected ? 1000 : spot.isParksBranch ? 500 : 100}
                        eventHandlers={{
                          click: () => selectSpot(spot.id),
                        }}
                      >
                        <Tooltip direction="top" offset={[0, -14]} opacity={0.96}>
                          <div className="text-xs font-bold text-slate-900">
                            <div>
                              {spot.nameKo} {spot.isParksBranch ? '★ Parks 직계약' : ''}
                            </div>
                            <div className="text-[11px] text-slate-600 mt-0.5">
                              사진 {sum?.photoCount || 0}장 · 시야 리포트 {sum?.conditionCount || 0}건
                            </div>
                            {sum && sum.avgVisibilityM != null && (
                              <div className="text-[11px] text-cyan-700 font-bold">
                                평균 시야 {sum.avgVisibilityM}m · 수온 {sum.avgWaterTempC}°C
                              </div>
                            )}
                          </div>
                        </Tooltip>
                      </Marker>
                    )
                  })}
                </MapContainer>
                <style>{`
                  .parks-clean-map-tiles {
                    filter: saturate(0.75) brightness(0.95) contrast(1.02);
                  }
                  .parks-spot-pin-wrapper {
                    background: transparent !important;
                    border: none !important;
                  }
                `}</style>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#053047] px-4 py-3 text-xs border-t border-white/10">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 font-bold text-parks-gold">
                    <span className="h-3 w-3 rounded-full bg-amber-400 inline-block" />
                    Parks 직계약 7개 지점 (바로 예약)
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-cyan-300">
                    <span className="h-3 w-3 rounded-full bg-sky-400 inline-block" />
                    글로벌 인기 스팟 (사진·시야 공유)
                  </span>
                </div>
                <span className="text-slate-400">핀을 클릭해 피드를 확인하세요</span>
              </div>
            </div>

            {/* Selected Spot Quick Info + Direct Booking Trust Card */}
            <div className="rounded-2xl border border-white/15 bg-[#053047] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <img
                      src={`https://flagcdn.com/w40/${selectedSpot.flag}.png`}
                      alt={selectedSpot.countryKo}
                      className="h-5 w-5 rounded-full object-cover"
                    />
                    <span className="text-xs font-bold text-cyan-200">{selectedSpot.countryKo}</span>
                    {selectedSpot.isParksBranch && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-parks-gold px-2.5 py-0.5 text-[11px] font-black text-[#053047]">
                        <FaShieldAlt size={10} />Parks 공식 직계약 지점
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-2xl font-black text-white">{selectedSpot.nameKo}</h2>
                  <p className="mt-1.5 text-sm text-cyan-50/80 leading-6">{selectedSpot.summary}</p>
                </div>
                {selectedSpot.isParksBranch && selectedSpot.bookingPath && (
                  <Link
                    to={selectedSpot.bookingPath}
                    className="px-5 py-3 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm shadow-lg transition flex-shrink-0"
                  >
                    이 지점 바로 예약 →
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#042436] p-3">
                  <p className="text-[11px] text-cyan-200/75">평균 시야</p>
                  <p className="mt-1 text-lg font-black text-white">
                    {activeSummary?.avgVisibilityM != null ? `${activeSummary.avgVisibilityM}m` : '기록 대기'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#042436] p-3">
                  <p className="text-[11px] text-cyan-200/75">평균 수온</p>
                  <p className="mt-1 text-lg font-black text-parks-gold">
                    {activeSummary?.avgWaterTempC != null ? `${activeSummary.avgWaterTempC}°C` : '기록 대기'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#042436] p-3">
                  <p className="text-[11px] text-cyan-200/75">베스트 시즌</p>
                  <p className="mt-1 text-xs font-bold text-emerald-300 leading-5">
                    {selectedSpot.bestSeason}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="font-bold text-slate-400">대표 포인트:</span>
                {selectedSpot.signaturePoints.map((pt) => (
                  <span key={pt} className="rounded-lg bg-white/5 px-2.5 py-1 text-cyan-100">
                    {pt}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Photo Pins & Daily Condition Feed */}
          <div className="rounded-2xl border border-white/15 bg-[#053047] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('photos')}
                  className={`px-4 py-2 rounded-full text-xs font-black transition ${
                    activeTab === 'photos'
                      ? 'bg-parks-gold text-[#053047]'
                      : 'bg-white/5 text-slate-300 hover:text-white'
                  }`}
                >
                  수중 사진 ({photos.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('conditions')}
                  className={`px-4 py-2 rounded-full text-xs font-black transition ${
                    activeTab === 'conditions'
                      ? 'bg-cyan-400 text-[#053047]'
                      : 'bg-white/5 text-slate-300 hover:text-white'
                  }`}
                >
                  날짜별 시야·수온 ({conditions.length})
                </button>
              </div>
              {selectedSpot.communityPath && (
                <Link
                  to={selectedSpot.communityPath}
                  className="text-xs font-bold text-cyan-300 hover:text-parks-gold"
                >
                  동행 게시판 →
                </Link>
              )}
            </div>

            {loadingSpot ? (
              <div className="py-12 text-center text-sm text-cyan-100/70">
                현지 기록을 불러오는 중...
              </div>
            ) : activeTab === 'photos' ? (
              photos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/20 bg-[#042436]/60 p-8 text-center">
                  <FaCamera className="mx-auto text-3xl text-parks-gold/80" />
                  <h3 className="mt-3 text-lg font-black text-white">
                    {selectedSpot.nameKo}의 첫 수중 사진 핀을 꽂아보세요
                  </h3>
                  <p className="mt-2 text-xs text-cyan-100/75 leading-5">
                    찍어둔 수중 사진과 만난 해양생물 태그를 올리면 도감도 자동으로 채워지고 다른 다이버들과 댓글로 소통할 수 있습니다.
                  </p>
                  <button
                    type="button"
                    onClick={openPhotoUpload}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-xs transition"
                  >
                    <FaCamera />첫 사진 업로드하기
                  </button>
                </div>
              ) : (
                <div className="space-y-4 max-h-[680px] overflow-y-auto pr-1">
                  {photos.map((photo) => {
                    const isOpen = openCommentsId === photo.id
                    const comments = commentsMap[photo.id] || []
                    return (
                      <article
                        key={photo.id}
                        className="overflow-hidden rounded-2xl border border-white/10 bg-[#042436]"
                      >
                        <img
                          src={photo.imageUrl}
                          alt={photo.caption}
                          className="w-full max-h-72 object-cover bg-slate-900"
                          loading="lazy"
                        />
                        <div className="p-4 space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-black text-white">{photo.authorName}</span>
                              {photo.authorCert && (
                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-parks-gold">
                                  {photo.authorCert}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-slate-400">
                              <span>{photo.diveDate}</span>
                              {photo.isMine && (
                                <button
                                  type="button"
                                  onClick={() => handleDeletePhoto(photo.id)}
                                  className="hover:text-rose-300"
                                  aria-label="사진 삭제"
                                >
                                  <FaTrash size={11} />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-sm text-cyan-50/90 leading-6">{photo.caption}</p>

                          <div className="flex flex-wrap gap-1.5 text-[11px]">
                            {photo.visibilityM != null && (
                              <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-cyan-200 font-bold">
                                시야 {photo.visibilityM}m
                              </span>
                            )}
                            {photo.waterTempC != null && (
                              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-amber-200 font-bold">
                                수온 {photo.waterTempC}°C
                              </span>
                            )}
                            {photo.marineLife &&
                              photo.marineLife.split(',').map((sp) => (
                                <span
                                  key={sp.trim()}
                                  className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-emerald-200 font-bold"
                                >
                                  #{sp.trim()}
                                </span>
                              ))}
                          </div>

                          <div className="pt-2 border-t border-white/10 flex items-center gap-4 text-xs">
                            <button
                              type="button"
                              onClick={() => handleLikePhoto(photo.id)}
                              className={`inline-flex items-center gap-1.5 font-bold ${
                                photo.likedByMe ? 'text-rose-400' : 'text-slate-300 hover:text-rose-300'
                              }`}
                            >
                              {photo.likedByMe ? <FaHeart /> : <FaRegHeart />}
                              <span>{photo.likeCount}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleComments(photo.id)}
                              className="inline-flex items-center gap-1.5 font-bold text-slate-300 hover:text-parks-gold"
                            >
                              <FaCommentDots />
                              <span>댓글 {photo.commentCount}</span>
                            </button>
                          </div>

                          {isOpen && (
                            <div className="pt-3 border-t border-white/10 space-y-2">
                              {comments.map((c) => (
                                <div key={c.id} className="rounded-lg bg-white/5 px-3 py-2 text-xs">
                                  <span className="font-bold text-white mr-2">{c.authorName}</span>
                                  <span className="text-cyan-50/90">{c.content}</span>
                                </div>
                              ))}
                              <form
                                onSubmit={(e) => handlePostComment(e, photo.id)}
                                className="flex gap-2 pt-1"
                              >
                                <input
                                  type="text"
                                  value={commentText}
                                  onChange={(e) => setCommentText(e.target.value)}
                                  placeholder={user ? '댓글 남기기...' : '로그인 후 댓글 작성'}
                                  className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white focus:border-parks-gold focus:outline-none"
                                />
                                <button
                                  type="submit"
                                  disabled={commentBusy}
                                  className="px-3 py-1.5 rounded-lg bg-parks-gold text-[#053047] font-black text-xs"
                                >
                                  등록
                                </button>
                              </form>
                            </div>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>
              )
            ) : conditions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/20 bg-[#042436]/60 p-8 text-center">
                <FaWater className="mx-auto text-3xl text-cyan-300/80" />
                <h3 className="mt-3 text-lg font-black text-white">
                  아직 등록된 날짜별 시야 리포트가 없습니다
                </h3>
                <p className="mt-2 text-xs text-cyan-100/75 leading-5">
                  다녀온 날짜의 시야(m), 수온(°C), 조류 세기를 10초 만에 기록해 다른 다이버들에게 생생한 바다 컨디션을 알려주세요.
                </p>
                <button
                  type="button"
                  onClick={openConditionCheckIn}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-white text-[#053047] font-black text-xs transition"
                >
                  <FaThermometerHalf />첫 시야·수온 리포트 남기기
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
                {conditions.map((rep) => {
                  const cur = CURRENT_LABEL[rep.currentLevel] || CURRENT_LABEL.calm
                  return (
                    <div
                      key={rep.id}
                      className="rounded-xl border border-white/10 bg-[#042436] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-black text-parks-gold">{rep.reportDate}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${cur.badge}`}>
                          {cur.text}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm font-black text-white">
                        <span>시야 {rep.visibilityM}m</span>
                        <span>수온 {rep.waterTempC}°C</span>
                      </div>
                      {rep.note && <p className="text-xs text-cyan-50/85 leading-5">{rep.note}</p>}
                      <div className="text-[11px] text-slate-400">
                        제보: {rep.authorName} {rep.authorCert ? `· ${rep.authorCert}` : ''}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Photo Upload Modal */}
      {isPhotoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-parks-gold/40 bg-[#042436] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2 className="text-lg font-black text-white">
                {selectedSpot.nameKo} · 수중 사진 핀 꽂기
              </h2>
              <button
                type="button"
                onClick={() => setIsPhotoModalOpen(false)}
                className="p-2 rounded-lg bg-white/5 text-slate-300"
              >
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handlePhotoSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1">
                  수중 사진 선택 (최대 4MB) <span className="text-parks-gold">*</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">다이빙 날짜</label>
                  <input
                    type="date"
                    value={photoDate}
                    onChange={(e) => setPhotoDate(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">시야 (m)</label>
                  <input
                    type="number"
                    value={photoVisibility}
                    onChange={(e) => setPhotoVisibility(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">수온 (°C)</label>
                  <input
                    type="number"
                    value={photoTemp}
                    onChange={(e) => setPhotoTemp(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1.5">
                  만난 해양생물 태그 (선택 · 도감 자동 연동, 최대 5개)
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {MARINE_DEX_SPECIES.map((sp) => {
                    const active = photoSpecies.includes(sp.nameKo)
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => toggleSpeciesTag(sp.nameKo)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                          active
                            ? 'bg-emerald-400 text-[#053047]'
                            : 'bg-white/5 text-slate-300 hover:bg-white/15'
                        }`}
                      >
                        {sp.emoji} {sp.nameKo}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1">
                  한 줄 설명 / 포인트 후기 <span className="text-parks-gold">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="예: 발리카삭 블랙포레스트 수심 15m에서 거북이 3마리랑 같이 헤엄쳤어요!"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-400"
                />
              </div>
              {photoError && (
                <div className="rounded-lg bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-xs text-rose-200">
                  {photoError}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPhotoModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-white/20 text-xs font-bold text-slate-300"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={photoSubmitting}
                  className="px-5 py-2 rounded-full bg-parks-gold hover:bg-white disabled:opacity-60 text-[#053047] font-black text-xs"
                >
                  {photoSubmitting ? '업로드 중...' : '지도에 핀 꽂기'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Condition Check-In Modal */}
      {isCondModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-cyan-400/40 bg-[#042436] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2 className="text-lg font-black text-white">
                {selectedSpot.nameKo} · 시야/수온 기록
              </h2>
              <button
                type="button"
                onClick={() => setIsCondModalOpen(false)}
                className="p-2 rounded-lg bg-white/5 text-slate-300"
              >
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleCondSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1">다이빙 날짜</label>
                <input
                  type="date"
                  required
                  value={condDate}
                  onChange={(e) => setCondDate(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">시야 (m)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={60}
                    value={condVisibility}
                    onChange={(e) => setCondVisibility(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">수온 (°C)</label>
                  <input
                    type="number"
                    required
                    min={5}
                    max={36}
                    value={condTemp}
                    onChange={(e) => setCondTemp(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1">조류 세기</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['calm', 'moderate', 'strong'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCondCurrent(lvl)}
                      className={`py-2 rounded-xl text-xs font-bold border transition ${
                        condCurrent === lvl
                          ? 'bg-cyan-400 text-[#053047] border-cyan-400 font-black'
                          : 'bg-white/5 text-slate-300 border-white/15'
                      }`}
                    >
                      {CURRENT_LABEL[lvl].text}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1">한 줄 컨디션 메모</label>
                <textarea
                  rows={2}
                  value={condNote}
                  onChange={(e) => setCondNote(e.target.value)}
                  placeholder="예: 오전 1탱크 시야 25m 이상 뻥 뚫렸고 수면 잔잔했어요!"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-400"
                />
              </div>
              {condError && (
                <div className="rounded-lg bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-xs text-rose-200">
                  {condError}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCondModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-white/20 text-xs font-bold text-slate-300"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={condSubmitting}
                  className="px-5 py-2 rounded-full bg-cyan-400 hover:bg-white disabled:opacity-60 text-[#053047] font-black text-xs"
                >
                  {condSubmitting ? '등록 중...' : '리포트 등록'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default WorldDiveMapPage
