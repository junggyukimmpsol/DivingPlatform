import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  FaAward,
  FaCamera,
  FaCheckCircle,
  FaCommentDots,
  FaDownload,
  FaFish,
  FaGlobeAsia,
  FaHeart,
  FaMapMarkedAlt,
  FaPassport,
  FaPlaneDeparture,
  FaRegHeart,
  FaShieldAlt,
  FaThermometerHalf,
  FaTimes,
  FaTrash,
  FaTrophy,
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

type ActivityType = 'scuba' | 'skin' | 'dsd'
type StampCondition = 'clear' | 'normal' | 'cloudy'

interface DivePointStamp {
  id: string
  userId?: string
  authorName: string
  authorCert: string
  spotId: string
  pointName: string
  activityType: ActivityType
  conditionLevel: StampCondition
  tags: string[]
  diveDate: string
  note: string
  imageUrl: string
  createdAt: string
}

interface PointStat {
  stampCount: number
  latestDate: string | null
  latestCondition: StampCondition | null
  latestTags: string[]
  latestNote: string
  latestActivity: ActivityType | null
  latestImageUrl: string
  clearCount: number
  normalCount: number
  cloudyCount: number
}

interface LeaderboardEntry {
  userId: string
  authorName: string
  authorCert: string
  stampCount: number
  spotCount: number
}

interface PassportData {
  pointStats: Record<string, Record<string, PointStat>>
  spotVotes: Record<string, number>
  myVotes: string[]
  myStamps: DivePointStamp[]
  leaderboard: LeaderboardEntry[]
  recentActivity: DivePointStamp[]
}

const EMPTY_PASSPORT: PassportData = {
  pointStats: {},
  spotVotes: {},
  myVotes: [],
  myStamps: [],
  leaderboard: [],
  recentActivity: [],
}

const CURRENT_LABEL: Record<string, { text: string; badge: string }> = {
  calm: { text: '조류 약함', badge: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35' },
  moderate: { text: '조류 보통', badge: 'bg-amber-500/20 text-amber-200 border border-amber-400/35' },
  strong: { text: '조류 강함', badge: 'bg-rose-500/20 text-rose-200 border border-rose-400/35' },
}

const ACTIVITY_OPTIONS: { id: ActivityType; label: string; shortLabel: string; emoji: string }[] = [
  { id: 'scuba', label: '스쿠버 펀다이빙', shortLabel: '스쿠버', emoji: '🤿' },
  { id: 'skin', label: '스킨·프리다이빙', shortLabel: '스킨·프리', emoji: '🧜' },
  { id: 'dsd', label: '체험·스노클링', shortLabel: '체험·스노클', emoji: '🏊' },
]

const CONDITION_OPTIONS: { id: StampCondition; label: string; emoji: string; badge: string }[] = [
  { id: 'clear', label: '시야 맑음', emoji: '✨', badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40' },
  { id: 'normal', label: '보통', emoji: '🌊', badge: 'bg-sky-500/20 text-sky-200 border-sky-400/40' },
  { id: 'cloudy', label: '흐림', emoji: '🌫️', badge: 'bg-slate-500/25 text-slate-200 border-slate-400/40' },
]

const HIGHLIGHT_CHIPS = [
  '거북이 봤어요',
  '정어리떼 대박',
  '시야 뻥 뚫림',
  '초보도 편해요',
  '인생샷 건졌어요',
  '강사님 친절',
]

const getDiverTitle = (stampCount: number) => {
  if (stampCount >= 15) return { title: '바다 그랜드마스터', emoji: '👑', next: null, nextLabel: '최고 등급 달성!' }
  if (stampCount >= 7) return { title: '동남아 정복자', emoji: '🧭', next: 15, nextLabel: '바다 그랜드마스터까지' }
  if (stampCount >= 3) return { title: '산호초 탐험가', emoji: '🐠', next: 7, nextLabel: '동남아 정복자까지' }
  if (stampCount >= 1) return { title: '첫 입수 다이버', emoji: '🌊', next: 3, nextLabel: '산호초 탐험가까지' }
  return { title: '입수 준비 다이버', emoji: '🎫', next: 1, nextLabel: '첫 도장을 찍어보세요!' }
}

const maskAuthorName = (name: string) => {
  const trimmed = (name || '다이버').trim()
  if (trimmed.length <= 1) return trimmed
  if (trimmed.length === 2) return `${trimmed[0]}O`
  return `${trimmed[0]}${'O'.repeat(Math.min(2, trimmed.length - 1))}`
}

const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const shortDate = (dateStr: string | null | undefined) => {
  if (!dateStr) return ''
  const parts = dateStr.split('-')
  if (parts.length !== 3) return dateStr
  return `${Number(parts[1])}/${Number(parts[2])}`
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

const getSpotNameById = (spotId: string) => {
  const spot = WORLD_DIVE_SPOTS.find((s) => s.id === spotId)
  return spot ? spot.nameKo.split(' ')[0] : spotId
}

const drawRoundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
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

  const [viewMode, setViewMode] = useState<'passport' | 'map'>(
    searchParams.get('view') === 'map' ? 'map' : 'passport',
  )
  const [activeTab, setActiveTab] = useState<'photos' | 'conditions'>('photos')
  const [mapStyle, setMapStyle] = useState<'clean' | 'satellite'>('clean')
  const [summaries, setSummaries] = useState<Record<string, SpotSummary>>({})
  const [passport, setPassport] = useState<PassportData>(EMPTY_PASSPORT)
  const [loadingPassport, setLoadingPassport] = useState(true)
  const [photos, setPhotos] = useState<DiveMapPhoto[]>([])
  const [conditions, setConditions] = useState<ConditionReport[]>([])
  const [loadingSpot, setLoadingSpot] = useState(false)
  const [voteBusy, setVoteBusy] = useState(false)
  const [passportMessage, setPassportMessage] = useState<string | null>(null)

  // Stamp modal
  const [stampModalPoint, setStampModalPoint] = useState<string | null>(null)
  const [stampActivity, setStampActivity] = useState<ActivityType>('scuba')
  const [stampCondition, setStampCondition] = useState<StampCondition>('clear')
  const [stampTags, setStampTags] = useState<string[]>([])
  const [stampDate, setStampDate] = useState(todayStr())
  const [stampNote, setStampNote] = useState('')
  const [stampPhotoFile, setStampPhotoFile] = useState<File | null>(null)
  const [stampPhotoPreview, setStampPhotoPreview] = useState<string | null>(null)
  const [stampSubmitting, setStampSubmitting] = useState(false)
  const [stampError, setStampError] = useState<string | null>(null)

  // Map Photo upload modal
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoDate, setPhotoDate] = useState(todayStr())
  const [photoCaption, setPhotoCaption] = useState('')
  const [photoVisibility, setPhotoVisibility] = useState('20')
  const [photoTemp, setPhotoTemp] = useState('28')
  const [photoSpecies, setPhotoSpecies] = useState<string[]>([])
  const [photoSubmitting, setPhotoSubmitting] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)

  // Map Condition modal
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
    const next: Record<string, string> = { spot: spotId }
    if (viewMode === 'map') next.view = 'map'
    setSearchParams(next)
  }

  const switchViewMode = (mode: 'passport' | 'map') => {
    setViewMode(mode)
    const next: Record<string, string> = { spot: selectedSpot.id }
    if (mode === 'map') next.view = 'map'
    setSearchParams(next)
  }

  const fetchPassport = async () => {
    setLoadingPassport(true)
    try {
      const res = await fetch('/api/dive-passport', { credentials: 'include' })
      const data = (await res.json().catch(() => ({}))) as Partial<PassportData> & { ok?: boolean }
      if (res.ok) {
        setPassport({
          pointStats: data.pointStats || {},
          spotVotes: data.spotVotes || {},
          myVotes: data.myVotes || [],
          myStamps: data.myStamps || [],
          leaderboard: data.leaderboard || [],
          recentActivity: data.recentActivity || [],
        })
      }
    } catch {
      // ignore
    } finally {
      setLoadingPassport(false)
    }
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
    fetchPassport()
    fetchSummary()
  }, [user?.id])

  useEffect(() => {
    if (viewMode === 'map') {
      fetchSpotDetails(selectedSpot.id)
      setOpenCommentsId(null)
    }
  }, [selectedSpot.id, viewMode])

  useEffect(() => {
    if (!stampPhotoFile) {
      setStampPhotoPreview(null)
      return
    }
    const url = URL.createObjectURL(stampPhotoFile)
    setStampPhotoPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [stampPhotoFile])

  const parksBranches = useMemo(() => WORLD_DIVE_SPOTS.filter((s) => s.isParksBranch), [])

  const myStampsBySpotAndPoint = useMemo(() => {
    const map: Record<string, Record<string, DivePointStamp[]>> = {}
    for (const s of passport.myStamps) {
      if (!map[s.spotId]) map[s.spotId] = {}
      if (!map[s.spotId][s.pointName]) map[s.spotId][s.pointName] = []
      map[s.spotId][s.pointName].push(s)
    }
    return map
  }, [passport.myStamps])

  const myStampedSpotIds = useMemo(
    () => new Set(passport.myStamps.map((s) => s.spotId)),
    [passport.myStamps],
  )

  const stampedParksBranchCount = useMemo(
    () => parksBranches.filter((b) => myStampedSpotIds.has(b.id)).length,
    [parksBranches, myStampedSpotIds],
  )

  const myTotalStamps = passport.myStamps.length
  const diverRank = getDiverTitle(myTotalStamps)

  const masteredRegionCount = useMemo(() => {
    return WORLD_DIVE_SPOTS.filter((spot) => {
      const myPoints = myStampsBySpotAndPoint[spot.id] || {}
      return spot.signaturePoints.length > 0 && spot.signaturePoints.every((pt) => (myPoints[pt]?.length || 0) > 0)
    }).length
  }, [myStampsBySpotAndPoint])

  const selectedSpotMyPoints = myStampsBySpotAndPoint[selectedSpot.id] || {}
  const selectedSpotStampedCount = selectedSpot.signaturePoints.filter(
    (pt) => (selectedSpotMyPoints[pt]?.length || 0) > 0,
  ).length
  const selectedSpotProgressPct = selectedSpot.signaturePoints.length
    ? Math.round((selectedSpotStampedCount / selectedSpot.signaturePoints.length) * 100)
    : 0
  const isSelectedSpotMastered =
    selectedSpot.signaturePoints.length > 0 &&
    selectedSpotStampedCount === selectedSpot.signaturePoints.length

  const selectedVoteCount = passport.spotVotes[selectedSpot.id] || 0
  const hasVotedSelected = passport.myVotes.includes(selectedSpot.id)

  const openStampModal = (pointName: string) => {
    if (!user) {
      navigate('/auth')
      return
    }
    setStampModalPoint(pointName)
    setStampActivity('scuba')
    setStampCondition('clear')
    setStampTags([])
    setStampDate(todayStr())
    setStampNote('')
    setStampPhotoFile(null)
    setStampError(null)
  }

  const toggleHighlightChip = (tag: string) => {
    setStampTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 4),
    )
  }

  const handleStampSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stampModalPoint) return
    setStampSubmitting(true)
    setStampError(null)
    try {
      let res: Response
      if (stampPhotoFile) {
        const form = new FormData()
        form.append('spotId', selectedSpot.id)
        form.append('pointName', stampModalPoint)
        form.append('activityType', stampActivity)
        form.append('conditionLevel', stampCondition)
        form.append('tags', stampTags.join(', '))
        form.append('diveDate', stampDate)
        if (stampNote.trim()) form.append('note', stampNote.trim())
        form.append('photo', stampPhotoFile)
        res = await fetch('/api/dive-passport/stamp', {
          method: 'POST',
          credentials: 'include',
          body: form,
        })
      } else {
        res = await fetch('/api/dive-passport/stamp', {
          method: 'POST',
          credentials: 'include',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            spotId: selectedSpot.id,
            pointName: stampModalPoint,
            activityType: stampActivity,
            conditionLevel: stampCondition,
            tags: stampTags,
            diveDate: stampDate,
            note: stampNote.trim(),
          }),
        })
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setStampError(data.error || '도장 인증에 실패했습니다.')
      } else {
        const stampedName = stampModalPoint
        setStampModalPoint(null)
        setPassportMessage(`🎉 [${stampedName}] 도장이 여권에 쾅! 찍혔습니다.`)
        setTimeout(() => setPassportMessage(null), 4000)
        await fetchPassport()
      }
    } catch {
      setStampError('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setStampSubmitting(false)
    }
  }

  const handleDeleteStamp = async (stampId: string, pointName: string) => {
    if (!window.confirm(`[${pointName}]의 최근 도장 기록을 삭제할까요?`)) return
    const res = await fetch(`/api/dive-passport/stamps/${encodeURIComponent(stampId)}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      await fetchPassport()
    }
  }

  const handleToggleVote = async () => {
    if (!user) {
      navigate('/auth')
      return
    }
    if (voteBusy) return
    setVoteBusy(true)
    try {
      const res = await fetch('/api/dive-passport/vote', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ spotId: selectedSpot.id }),
      })
      const data = (await res.json().catch(() => ({}))) as { voted?: boolean; voteCount?: number }
      if (res.ok) {
        setPassport((prev) => {
          const nextVotes = data.voted
            ? Array.from(new Set([...prev.myVotes, selectedSpot.id]))
            : prev.myVotes.filter((id) => id !== selectedSpot.id)
          return {
            ...prev,
            myVotes: nextVotes,
            spotVotes: {
              ...prev.spotVotes,
              [selectedSpot.id]: typeof data.voteCount === 'number' ? data.voteCount : prev.spotVotes[selectedSpot.id] || 0,
            },
          }
        })
      }
    } finally {
      setVoteBusy(false)
    }
  }

  const handleDownloadPassportImage = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 960
    canvas.height = 1200
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Deep ocean background gradient
    const grad = ctx.createLinearGradient(0, 0, 960, 1200)
    grad.addColorStop(0, '#021c2b')
    grad.addColorStop(0.5, '#053047')
    grad.addColorStop(1, '#084c61')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 960, 1200)

    // Gold double border
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)'
    ctx.lineWidth = 6
    drawRoundedRect(ctx, 36, 36, 888, 1128, 32)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)'
    ctx.lineWidth = 2
    drawRoundedRect(ctx, 54, 54, 852, 1092, 24)
    ctx.stroke()

    // Header
    ctx.fillStyle = '#fbbf24'
    ctx.font = 'bold 26px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('PARKS LOCAL DIVING · 공식 다이빙 여권', 480, 128)

    ctx.fillStyle = '#e0f2fe'
    ctx.font = '600 22px sans-serif'
    ctx.fillText('스쿠버 · 스킨 다이빙 해외 정기 투어 멤버십', 480, 168)

    // Member Name & Title Badge
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    drawRoundedRect(ctx, 96, 210, 768, 220, 24)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 2
    ctx.stroke()

    const displayName = user?.name ? `${user.name} 다이버` : '나의 다이빙 여권'
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 48px sans-serif'
    ctx.fillText(displayName, 480, 290)

    ctx.fillStyle = '#fbbf24'
    ctx.font = 'bold 34px sans-serif'
    ctx.fillText(`${diverRank.emoji} ${diverRank.title}`, 480, 355)

    ctx.fillStyle = '#bae6fd'
    ctx.font = '600 24px sans-serif'
    ctx.fillText(
      `누적 도장 ${myTotalStamps}개  ·  Parks 7대 바다 ${stampedParksBranchCount}/7  ·  정복 완료 지역 ${masteredRegionCount}곳`,
      480,
      405,
    )

    // 7 Branch Passport Stamps Grid
    ctx.fillStyle = '#fbbf24'
    ctx.font = 'bold 26px sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('Parks 7대 대표 바다 도장 현황', 96, 495)

    const cols = 3
    const boxW = 240
    const boxH = 148
    const gapX = 24
    const gapY = 24
    const startX = 96
    const startY = 528

    parksBranches.forEach((branch, idx) => {
      const col = idx % cols
      const row = Math.floor(idx / cols)
      const x = startX + col * (boxW + gapX)
      const y = startY + row * (boxH + gapY)
      const myPts = myStampsBySpotAndPoint[branch.id] || {}
      const doneCnt = branch.signaturePoints.filter((pt) => (myPts[pt]?.length || 0) > 0).length
      const totalCnt = branch.signaturePoints.length
      const hasAny = doneCnt > 0

      ctx.fillStyle = hasAny ? 'rgba(251, 191, 36, 0.16)' : 'rgba(255, 255, 255, 0.05)'
      drawRoundedRect(ctx, x, y, boxW, boxH, 18)
      ctx.fill()
      ctx.strokeStyle = hasAny ? '#fbbf24' : 'rgba(255,255,255,0.2)'
      ctx.lineWidth = hasAny ? 3 : 1.5
      ctx.stroke()

      ctx.textAlign = 'center'
      ctx.fillStyle = hasAny ? '#ffffff' : '#94a3b8'
      ctx.font = 'bold 26px sans-serif'
      ctx.fillText(branch.nameKo.split(' ')[0], x + boxW / 2, y + 58)

      ctx.fillStyle = hasAny ? '#fbbf24' : '#64748b'
      ctx.font = 'bold 22px sans-serif'
      ctx.fillText(doneCnt === totalCnt ? '★ 정복 완료!' : `${doneCnt} / ${totalCnt} 포인트`, x + boxW / 2, y + 102)
    })

    // Footer CTA
    ctx.fillStyle = 'rgba(251, 191, 36, 0.14)'
    drawRoundedRect(ctx, 96, 1028, 768, 78, 18)
    ctx.fill()
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fde68a'
    ctx.font = 'bold 24px sans-serif'
    ctx.fillText(`발급일: ${todayStr()}   |   divingplatform.parkslocaldiving.workers.dev`, 480, 1076)

    const link = document.createElement('a')
    link.download = `parks-diving-passport-${todayStr()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  // Existing Map View Handlers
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
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-24">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Header & View Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-parks-gold/20 px-4 py-1.5 text-xs font-black text-parks-gold">
              <FaPassport />
              스쿠버 · 스킨 해외 정기 투어 다이빙 스탬프 여권
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              내 바다 도장깨기 · 스탬프 여권
            </h1>
            <p className="mt-2 text-base text-cyan-100/90 leading-relaxed">
              다녀온 포인트마다 <strong className="text-parks-gold">10초 만에 도장 쾅!</strong> 사진 없이도 과거 추억 인증 OK, 다음 정기투어 희망지도 투표하세요.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full bg-[#042436] p-1 border border-white/15 shadow-lg">
              <button
                type="button"
                onClick={() => switchViewMode('passport')}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-black transition whitespace-nowrap ${
                  viewMode === 'passport'
                    ? 'bg-parks-gold text-[#053047] shadow'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                <FaPassport />
                스탬프북 보기
              </button>
              <button
                type="button"
                onClick={() => switchViewMode('map')}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-black transition whitespace-nowrap ${
                  viewMode === 'map'
                    ? 'bg-cyan-400 text-[#053047] shadow'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                <FaMapMarkedAlt />
                지도 보기
              </button>
            </div>
            <Link
              to="/dex"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/25 hover:border-parks-gold text-sm font-bold text-cyan-100 hover:text-parks-gold transition whitespace-nowrap"
            >
              <FaFish />해양생물 도감
            </Link>
          </div>
        </div>

        {/* Toast Message */}
        {passportMessage && (
          <div className="rounded-2xl border border-parks-gold/60 bg-parks-gold/20 px-5 py-4 text-base font-black text-amber-100 shadow-lg flex items-center justify-between">
            <span>{passportMessage}</span>
            <button type="button" onClick={() => setPassportMessage(null)} className="text-amber-200 hover:text-white">
              <FaTimes />
            </button>
          </div>
        )}

        {/* Passport Dashboard (Always shown in passport mode) */}
        {viewMode === 'passport' && (
          <>
            <section className="rounded-3xl border-2 border-parks-gold/40 bg-gradient-to-br from-[#053047] via-[#042436] to-[#073b56] p-6 sm:p-8 shadow-2xl">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 rounded-full bg-parks-gold text-[#053047] px-4 py-1 text-sm font-black">
                    <span>{diverRank.emoji}</span>
                    <span>{diverRank.title}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white">
                    {user ? `${user.name}님의 다이빙 여권` : '로그인하고 내 바다 도장을 모아보세요!'}
                  </h2>
                  <p className="text-sm sm:text-base text-cyan-100/85">
                    {user
                      ? diverRank.next
                        ? `다음 칭호 ${diverRank.nextLabel} ${diverRank.next - myTotalStamps}개 남았어요!`
                        : '모든 칭호를 정복한 전설의 바다 탐험가입니다!'
                      : '당근 모임 「스쿠버 스킨 다이빙 해외 정기 투어」 멤버라면 과거 다녀온 바다부터 편하게 찍어보세요.'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  {user ? (
                    <button
                      type="button"
                      onClick={handleDownloadPassportImage}
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-parks-gold hover:bg-white text-[#053047] font-black text-base shadow-xl transition"
                    >
                      <FaDownload />
                      내 다이빙 여권 이미지 저장
                    </button>
                  ) : (
                    <Link
                      to="/auth"
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-parks-gold hover:bg-white text-[#053047] font-black text-base shadow-xl transition"
                    >
                      로그인하고 도장 찍기 →
                    </Link>
                  )}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
                <div className="rounded-2xl bg-[#021c2b]/80 border border-white/10 p-4 sm:p-5 text-center">
                  <p className="text-xs sm:text-sm font-bold text-cyan-200/85">Parks 7대 바다</p>
                  <p className="mt-1.5 text-2xl sm:text-4xl font-black text-parks-gold">
                    {stampedParksBranchCount}
                    <span className="text-base sm:text-xl text-slate-300 font-bold"> / 7</span>
                  </p>
                </div>
                <div className="rounded-2xl bg-[#021c2b]/80 border border-white/10 p-4 sm:p-5 text-center">
                  <p className="text-xs sm:text-sm font-bold text-cyan-200/85">누적 포인트 도장</p>
                  <p className="mt-1.5 text-2xl sm:text-4xl font-black text-white">
                    {myTotalStamps}
                    <span className="text-base sm:text-xl text-slate-300 font-bold"> 개</span>
                  </p>
                </div>
                <div className="rounded-2xl bg-[#021c2b]/80 border border-white/10 p-4 sm:p-5 text-center">
                  <p className="text-xs sm:text-sm font-bold text-cyan-200/85">정복 완료 지역</p>
                  <p className="mt-1.5 text-2xl sm:text-4xl font-black text-emerald-300">
                    {masteredRegionCount}
                    <span className="text-base sm:text-xl text-slate-300 font-bold"> 곳</span>
                  </p>
                </div>
              </div>
            </section>

            {/* Leaderboard TOP 5 & Real-Time Stamp Feed */}
            <section className="grid lg:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/15 bg-[#053047] p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-black text-white flex items-center gap-2">
                    <FaTrophy className="text-parks-gold" />
                    이달의 바다 정복 랭킹 TOP 5
                  </h3>
                  <span className="text-xs font-bold text-cyan-200/80">전체 멤버 기준</span>
                </div>
                {passport.leaderboard.length === 0 ? (
                  <p className="text-sm text-cyan-100/75 py-4 text-center">
                    첫 번째 도장을 찍어 명예의 전당 1위에 올라보세요!
                  </p>
                ) : (
                  <ol className="space-y-2.5">
                    {passport.leaderboard.map((entry, idx) => (
                      <li
                        key={entry.userId}
                        className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm sm:text-base ${
                          idx === 0
                            ? 'bg-parks-gold/20 border border-parks-gold/45 text-white'
                            : 'bg-[#042436] border border-white/10 text-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 text-center font-black text-parks-gold">
                            {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}`}
                          </span>
                          <span className="font-black">{maskAuthorName(entry.authorName)}</span>
                          {entry.authorCert && (
                            <span className="hidden sm:inline rounded bg-white/10 px-2 py-0.5 text-xs text-cyan-200">
                              {entry.authorCert}
                            </span>
                          )}
                        </div>
                        <div className="text-right font-black text-parks-gold">
                          {entry.stampCount}개 <span className="text-xs text-slate-300 font-bold">({entry.spotCount}개 바다)</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="rounded-2xl border border-white/15 bg-[#053047] p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-black text-white flex items-center gap-2">
                    <FaAward className="text-cyan-300" />
                    실시간 멤버 인증 피드
                  </h3>
                  <span className="text-xs font-bold text-cyan-200/80">최근 8건</span>
                </div>
                {passport.recentActivity.length === 0 ? (
                  <p className="text-sm text-cyan-100/75 py-4 text-center">
                    아직 등록된 도장이 없습니다. 첫 추억 인증의 주인공이 되어보세요!
                  </p>
                ) : (
                  <ul className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                    {passport.recentActivity.map((act) => {
                      const cond = CONDITION_OPTIONS.find((c) => c.id === act.conditionLevel) || CONDITION_OPTIONS[0]
                      return (
                        <li
                          key={act.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[#042436] border border-white/10 px-4 py-2.5 text-sm"
                        >
                          <div className="min-w-0 truncate">
                            <span className="font-black text-white">{maskAuthorName(act.authorName)}</span>
                            <span className="text-slate-300">님이 </span>
                            <button
                              type="button"
                              onClick={() => selectSpot(act.spotId)}
                              className="font-black text-parks-gold hover:underline"
                            >
                              [{getSpotNameById(act.spotId)} · {act.pointName}]
                            </button>
                            <span className="text-slate-300"> 인증</span>
                          </div>
                          <span className="flex-shrink-0 text-xs font-bold text-cyan-200">
                            {cond.emoji} {shortDate(act.diveDate)}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}

        {/* Region Selector Pills (Shared by Passport & Map) */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
          {WORLD_DIVE_SPOTS.map((spot) => {
            const isSelected = spot.id === selectedSpot.id
            const myPts = myStampsBySpotAndPoint[spot.id] || {}
            const myCount = spot.signaturePoints.filter((pt) => (myPts[pt]?.length || 0) > 0).length
            const sum = summaries[spot.id]
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => selectSpot(spot.id)}
                className={`flex-shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition border ${
                  isSelected
                    ? 'bg-parks-gold text-[#053047] border-parks-gold font-black shadow-lg'
                    : spot.isParksBranch
                      ? 'bg-[#053047] text-white border-parks-gold/40 hover:border-parks-gold'
                      : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/15'
                }`}
              >
                <img
                  src={`https://flagcdn.com/w40/${spot.flag}.png`}
                  alt={spot.countryKo}
                  className="h-4 w-4 rounded-full object-cover"
                />
                <span>{spot.nameKo.split(' ')[0]}</span>
                {spot.isParksBranch && !isSelected && (
                  <span className="rounded bg-parks-gold/20 px-1.5 py-0.5 text-[10px] font-black text-parks-gold">
                    직계약
                  </span>
                )}
                {viewMode === 'passport' && myCount > 0 && (
                  <span className={`text-xs font-black ${isSelected ? 'text-[#053047]' : 'text-emerald-300'}`}>
                    {myCount}/{spot.signaturePoints.length}
                  </span>
                )}
                {viewMode === 'map' && sum && (sum.photoCount > 0 || sum.conditionCount > 0) && (
                  <span className="opacity-75 text-xs">({sum.photoCount + sum.conditionCount})</span>
                )}
              </button>
            )
          })}
        </div>

        {/* =================== PASSPORT STAMP BOOK VIEW =================== */}
        {viewMode === 'passport' ? (
          <section className="space-y-6">
            {/* Selected Region Header Card */}
            <div className="rounded-3xl border border-white/15 bg-[#053047] p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                <div className="space-y-2.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <img
                      src={`https://flagcdn.com/w40/${selectedSpot.flag}.png`}
                      alt={selectedSpot.countryKo}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                    <span className="text-sm font-bold text-cyan-200">{selectedSpot.countryKo}</span>
                    {selectedSpot.isParksBranch && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-parks-gold px-3 py-0.5 text-xs font-black text-[#053047]">
                        <FaShieldAlt size={11} />Parks 공식 직계약 지점
                      </span>
                    )}
                    {isSelectedSpotMastered && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-3 py-0.5 text-xs font-black text-[#053047]">
                        🏆 지역 정복 마스터!
                      </span>
                    )}
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-black text-white">{selectedSpot.nameKo}</h2>
                  <p className="text-base text-cyan-50/85 leading-relaxed">{selectedSpot.summary}</p>
                  <p className="text-sm font-bold text-emerald-300">베스트 시즌: {selectedSpot.bestSeason}</p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-3 flex-shrink-0">
                  <button
                    type="button"
                    disabled={voteBusy}
                    onClick={handleToggleVote}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm sm:text-base font-black transition border-2 ${
                      hasVotedSelected
                        ? 'bg-cyan-400 text-[#053047] border-cyan-400'
                        : 'bg-[#042436] text-cyan-200 border-cyan-400/50 hover:bg-cyan-400/15'
                    }`}
                  >
                    <FaPlaneDeparture />
                    {hasVotedSelected ? '다음 정기투어 희망 완료' : '다음 정기투어 희망 (+1)'}
                    <span className="rounded-full bg-black/20 px-2.5 py-0.5 text-xs">
                      {selectedVoteCount}표
                    </span>
                  </button>

                  {selectedSpot.isParksBranch && selectedSpot.bookingPath && (
                    <Link
                      to={selectedSpot.bookingPath}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-parks-gold hover:bg-white text-[#053047] font-black text-base shadow-lg transition"
                    >
                      이 지점 바로 예약 →
                    </Link>
                  )}
                </div>
              </div>

              {/* Region Progress Bar */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between text-sm sm:text-base font-black">
                  <span className="text-white">
                    {selectedSpot.nameKo.split(' ')[0]} 정복 진행률
                  </span>
                  <span className="text-parks-gold">
                    {selectedSpotStampedCount} / {selectedSpot.signaturePoints.length} 포인트 ({selectedSpotProgressPct}%)
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full bg-[#021c2b] border border-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-all duration-500"
                    style={{ width: `${selectedSpotProgressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Big Point Stamp Cards Grid */}
            {loadingPassport ? (
              <div className="py-14 text-center text-base font-bold text-cyan-100/80">
                다이빙 여권 도장을 불러오는 중...
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-5">
                {selectedSpot.signaturePoints.map((pointName) => {
                  const myPointStamps = selectedSpotMyPoints[pointName] || []
                  const isStamped = myPointStamps.length > 0
                  const myLatest = myPointStamps[0]
                  const stat = passport.pointStats[selectedSpot.id]?.[pointName]
                  const latestCond = stat?.latestCondition
                    ? CONDITION_OPTIONS.find((c) => c.id === stat.latestCondition)
                    : null
                  const myCond = myLatest
                    ? CONDITION_OPTIONS.find((c) => c.id === myLatest.conditionLevel)
                    : null
                  const myActivity = myLatest
                    ? ACTIVITY_OPTIONS.find((a) => a.id === myLatest.activityType)
                    : null
                  const displayImg = myLatest?.imageUrl || stat?.latestImageUrl || ''

                  return (
                    <article
                      key={pointName}
                      className={`relative overflow-hidden rounded-3xl border-2 p-6 transition shadow-xl flex flex-col justify-between gap-5 ${
                        isStamped
                          ? 'bg-gradient-to-br from-[#073a54] to-[#042436] border-parks-gold'
                          : 'bg-[#053047] border-dashed border-white/25 hover:border-cyan-300/60'
                      }`}
                    >
                      {/* Golden Stamp Seal when completed */}
                      {isStamped && (
                        <div className="absolute top-4 right-4 rotate-12 rounded-full border-4 border-parks-gold bg-parks-gold/15 w-20 h-20 flex flex-col items-center justify-center text-parks-gold shadow-lg pointer-events-none">
                          <span className="text-[10px] font-black tracking-wider">STAMPED</span>
                          <span className="text-xs font-black">정복 완료</span>
                          <span className="text-[10px] font-bold">{shortDate(myLatest.diveDate)}</span>
                        </div>
                      )}

                      <div className="space-y-4">
                        <div className="flex items-start gap-3 pr-20">
                          <div
                            className={`flex-shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center text-xl font-black ${
                              isStamped
                                ? 'bg-parks-gold text-[#053047]'
                                : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            {isStamped ? <FaCheckCircle /> : '○'}
                          </div>
                          <div>
                            <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                              {pointName}
                            </h3>
                            <p className="mt-1 text-sm font-bold text-cyan-200/85">
                              {stat
                                ? `멤버 인증 ${stat.stampCount}명 · 최근 ${shortDate(stat.latestDate)}`
                                : '아직 인증 전 · 첫 번째 도장의 주인공이 되어보세요!'}
                            </p>
                          </div>
                        </div>

                        {displayImg && (
                          <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#021c2b]">
                            <img
                              src={displayImg}
                              alt={`${pointName} 인증 사진`}
                              className="w-full h-48 object-cover"
                              loading="lazy"
                            />
                          </div>
                        )}

                        {/* My latest stamp info */}
                        {isStamped && myLatest && (
                          <div className="rounded-2xl bg-parks-gold/12 border border-parks-gold/35 p-4 space-y-2">
                            <div className="flex items-center justify-between text-xs sm:text-sm">
                              <span className="font-black text-parks-gold">
                                내 기록 ({myLatest.diveDate}) · {myActivity?.emoji} {myActivity?.shortLabel}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteStamp(myLatest.id, pointName)}
                                className="text-slate-300 hover:text-rose-300 inline-flex items-center gap-1 text-xs font-bold"
                                aria-label="최근 도장 삭제"
                              >
                                <FaTrash size={11} /> 삭제
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-1.5 text-xs font-bold">
                              {myCond && (
                                <span className={`px-2.5 py-1 rounded-full border ${myCond.badge}`}>
                                  {myCond.emoji} {myCond.label}
                                </span>
                              )}
                              {myLatest.tags.map((t) => (
                                <span
                                  key={t}
                                  className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                                >
                                  #{t}
                                </span>
                              ))}
                            </div>
                            {myLatest.note && (
                              <p className="text-sm text-white/95 leading-relaxed">{myLatest.note}</p>
                            )}
                          </div>
                        )}

                        {/* Community summary (if not stamped or different from mine) */}
                        {!isStamped && stat && (
                          <div className="rounded-2xl bg-[#042436] border border-white/10 p-4 space-y-2">
                            <div className="flex flex-wrap gap-1.5 text-xs font-bold">
                              {latestCond && (
                                <span className={`px-2.5 py-1 rounded-full border ${latestCond.badge}`}>
                                  최근 시야: {latestCond.emoji} {latestCond.label}
                                </span>
                              )}
                              {stat.latestTags.slice(0, 3).map((t) => (
                                <span
                                  key={t}
                                  className="px-2.5 py-1 rounded-full bg-white/10 text-cyan-100"
                                >
                                  #{t}
                                </span>
                              ))}
                            </div>
                            {stat.latestNote && (
                              <p className="text-sm text-cyan-50/85 line-clamp-2">{stat.latestNote}</p>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => openStampModal(pointName)}
                        className={`w-full py-4 rounded-2xl text-base sm:text-lg font-black transition shadow-lg flex items-center justify-center gap-2 ${
                          isStamped
                            ? 'bg-white/10 hover:bg-parks-gold hover:text-[#053047] text-parks-gold border-2 border-parks-gold/50'
                            : 'bg-parks-gold hover:bg-white text-[#053047]'
                        }`}
                      >
                        <FaCamera />
                        {isStamped ? '추억 사진/기록 하나 더 추가' : '이 포인트 도장 찍기'}
                      </button>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        ) : (
          /* =================== CLEAN INTERACTIVE MAP VIEW =================== */
          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#042436] shadow-2xl">
                <div className="h-[420px] sm:h-[520px] w-full relative z-10">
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
                      글로벌 인기 스팟
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={openConditionCheckIn}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-400 hover:bg-white text-[#053047] font-black text-xs transition"
                    >
                      <FaThermometerHalf />시야 기록
                    </button>
                    <button
                      type="button"
                      onClick={openPhotoUpload}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-xs transition"
                    >
                      <FaCamera />사진 핀 꽂기
                    </button>
                  </div>
                </div>
              </div>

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
              </div>
            </div>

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
                    <FaGlobeAsia className="mx-auto text-3xl text-parks-gold/80" />
                    <h3 className="mt-3 text-lg font-black text-white">
                      {selectedSpot.nameKo}의 첫 수중 사진 핀을 꽂아보세요
                    </h3>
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
        )}
      </main>

      {/* =================== 10-SECOND ONE-TAP STAMP MODAL =================== */}
      {stampModalPoint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border-2 border-parks-gold/60 bg-[#042436] p-6 sm:p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <span className="text-xs font-black text-parks-gold">
                  {selectedSpot.nameKo}
                </span>
                <h2 className="mt-1 text-2xl font-black text-white">
                  [{stampModalPoint}] 도장 찍기
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setStampModalPoint(null)}
                className="p-2.5 rounded-xl bg-white/10 text-slate-200 hover:bg-white/20"
                aria-label="모달 닫기"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-cyan-500/15 border border-cyan-400/35 px-4 py-3 text-sm font-bold text-cyan-100">
              💡 예전에 다녀온 바다도 <strong>추억 도장 OK!</strong> 사진이 없어도 바로 찍을 수 있어요.
            </div>

            <form onSubmit={handleStampSubmit} className="mt-5 space-y-5">
              {/* 1. Activity Mode */}
              <div>
                <label className="block text-sm font-black text-white mb-2">
                  1. 어떤 활동으로 다녀오셨나요?
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {ACTIVITY_OPTIONS.map((opt) => {
                    const active = stampActivity === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setStampActivity(opt.id)}
                        className={`py-3.5 px-2 rounded-2xl border-2 text-center transition ${
                          active
                            ? 'bg-parks-gold text-[#053047] border-parks-gold font-black shadow-lg'
                            : 'bg-white/5 text-slate-200 border-white/15 hover:border-white/40 font-bold'
                        }`}
                      >
                        <div className="text-2xl mb-1">{opt.emoji}</div>
                        <div className="text-xs sm:text-sm leading-tight">{opt.label}</div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 2. Visibility Big Buttons */}
              <div>
                <label className="block text-sm font-black text-white mb-2">
                  2. 그날 바닷속 시야는 어땠나요?
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {CONDITION_OPTIONS.map((opt) => {
                    const active = stampCondition === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setStampCondition(opt.id)}
                        className={`py-3.5 px-2 rounded-2xl border-2 text-sm sm:text-base font-black transition ${
                          active
                            ? 'bg-cyan-400 text-[#053047] border-cyan-400 shadow-lg'
                            : 'bg-white/5 text-slate-200 border-white/15 hover:border-white/40'
                        }`}
                      >
                        {opt.emoji} {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 3. One-Tap Highlight Chips */}
              <div>
                <label className="block text-sm font-black text-white mb-2">
                  3. 좋았던 점 톡톡 선택 (선택, 최대 4개)
                </label>
                <div className="flex flex-wrap gap-2">
                  {HIGHLIGHT_CHIPS.map((chip) => {
                    const active = stampTags.includes(chip)
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => toggleHighlightChip(chip)}
                        className={`px-4 py-2 rounded-full text-sm font-bold border transition ${
                          active
                            ? 'bg-emerald-400 text-[#053047] border-emerald-400 font-black'
                            : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/15'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}{chip}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 4. Date + Optional Photo */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-black text-white mb-1.5">
                    4. 다녀온 날짜
                  </label>
                  <input
                    type="date"
                    required
                    value={stampDate}
                    onChange={(e) => setStampDate(e.target.value)}
                    className="w-full rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-base text-white focus:border-parks-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-black text-white mb-1.5">
                    5. 사진 올리기 (선택)
                  </label>
                  <label className="flex items-center justify-center gap-2 w-full rounded-2xl border-2 border-dashed border-white/25 hover:border-parks-gold bg-white/5 px-4 py-3 text-sm font-bold text-cyan-100 cursor-pointer transition">
                    <FaCamera />
                    <span className="truncate">{stampPhotoFile ? stampPhotoFile.name : '사진 선택 (없어도 OK)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => setStampPhotoFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              {stampPhotoPreview && (
                <div className="relative overflow-hidden rounded-2xl border border-white/20">
                  <img src={stampPhotoPreview} alt="미리보기" className="w-full max-h-48 object-cover" />
                  <button
                    type="button"
                    onClick={() => setStampPhotoFile(null)}
                    className="absolute top-2 right-2 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white"
                  >
                    사진 빼기
                  </button>
                </div>
              )}

              {/* 5. Optional 1-line Memo */}
              <div>
                <label className="block text-sm font-black text-white mb-1.5">
                  한 줄 소감 (선택)
                </label>
                <input
                  type="text"
                  value={stampNote}
                  onChange={(e) => setStampNote(e.target.value)}
                  placeholder="예: 시야 너무 좋고 거북이 바로 앞에서 봤어요!"
                  className="w-full rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-base text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                />
              </div>

              {stampError && (
                <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-4 py-3 text-sm font-bold text-rose-200">
                  {stampError}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStampModalPoint(null)}
                  className="px-6 py-4 rounded-2xl border border-white/20 text-base font-bold text-slate-200 hover:bg-white/10"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={stampSubmitting}
                  className="flex-1 py-4 rounded-2xl bg-parks-gold hover:bg-white disabled:opacity-60 text-[#053047] font-black text-lg shadow-xl transition"
                >
                  {stampSubmitting ? '도장 찍는 중...' : '도장 쾅! 찍기'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Map Photo Upload Modal */}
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

      {/* Map Condition Check-In Modal */}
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
