import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  FaAward,
  FaCamera,
  FaCheckCircle,
  FaCrown,
  FaDownload,
  FaFish,
  FaPassport,
  FaPlaneDeparture,
  FaQrcode,
  FaShieldAlt,
  FaTimes,
  FaTrash,
  FaTrophy,
} from 'react-icons/fa'
import { useAuth } from '../contexts/AuthContext'
import { WORLD_DIVE_SPOTS } from '../data/worldDiveSpots'
import { compressImageForUpload, formatFileSize } from '../utils/imageResize'

type ActivityType = 'scuba' | 'skin' | 'dsd'
type StampCondition = 'clear' | 'normal' | 'cloudy'
type VerificationTier = 'self' | 'photo' | 'official'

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
  verificationTier?: VerificationTier
  tourCode?: string
  createdAt: string
}

interface PointStat {
  stampCount: number
  officialCount?: number
  photoCount?: number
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
  officialCount?: number
}

const getStampTier = (stamp: DivePointStamp): VerificationTier => {
  if (stamp.verificationTier === 'official') return 'official'
  if (stamp.verificationTier === 'photo' || Boolean(stamp.imageUrl)) return 'photo'
  return 'self'
}

const getHighestTier = (stamps: DivePointStamp[]): VerificationTier => {
  if (stamps.some((s) => getStampTier(s) === 'official')) return 'official'
  if (stamps.some((s) => getStampTier(s) === 'photo')) return 'photo'
  return 'self'
}

const TIER_META: Record<
  VerificationTier,
  { label: string; shortLabel: string; emoji: string; badgeClass: string }
> = {
  official: {
    label: 'Parks 공식 골드',
    shortLabel: '공식 골드',
    emoji: '👑',
    badgeClass: 'bg-parks-gold text-[#053047] border-parks-gold font-black',
  },
  photo: {
    label: '포토 인증',
    shortLabel: '포토 인증',
    emoji: '📷',
    badgeClass: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/50 font-black',
  },
  self: {
    label: '추억 도장',
    shortLabel: '추억 도장',
    emoji: '🌊',
    badgeClass: 'bg-cyan-400/15 text-cyan-200 border-cyan-400/40 font-bold',
  },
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

// Stylized non-overlapping coordinates on a 1000 x 460 passport map
const KOREA_ORIGIN = { x: 760, y: 66 }

const SIMPLE_MAP_COORDS: Record<string, { x: number; y: number }> = {
  dahab: { x: 96, y: 122 },
  maldives: { x: 245, y: 318 },
  phuket: { x: 404, y: 292 },
  'phu-quoc': { x: 486, y: 248 },
  'nha-trang': { x: 554, y: 204 },
  'kota-kinabalu': { x: 604, y: 314 },
  bali: { x: 586, y: 408 },
  cebu: { x: 702, y: 222 },
  bohol: { x: 726, y: 282 },
  okinawa: { x: 786, y: 132 },
  palau: { x: 846, y: 304 },
  saipan: { x: 912, y: 178 },
}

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
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialSpotId = searchParams.get('spot') || 'cebu'
  const urlTourCode = (searchParams.get('code') || '').trim().toUpperCase()
  const urlPointParam = (searchParams.get('point') || '').trim()
  const autoOpenedRef = useRef(false)
  const authNextPath = `/auth?next=${encodeURIComponent(location.pathname + location.search)}`

  const selectedSpot = useMemo(
    () => WORLD_DIVE_SPOTS.find((s) => s.id === initialSpotId) || WORLD_DIVE_SPOTS[0],
    [initialSpotId],
  )

  const [mapFilter, setMapFilter] = useState<'all' | 'parks'>('all')
  const [passport, setPassport] = useState<PassportData>(EMPTY_PASSPORT)
  const [loadingPassport, setLoadingPassport] = useState(true)
  const [voteBusy, setVoteBusy] = useState(false)
  const [passportMessage, setPassportMessage] = useState<string | null>(null)

  // Stamp modal
  const [stampModalPoint, setStampModalPoint] = useState<string | null>(null)
  const [stampActivity, setStampActivity] = useState<ActivityType>('scuba')
  const [stampCondition, setStampCondition] = useState<StampCondition>('clear')
  const [stampTags, setStampTags] = useState<string[]>([])
  const [stampDate, setStampDate] = useState(todayStr())
  const [stampNote, setStampNote] = useState('')
  const [stampTourCode, setStampTourCode] = useState(urlTourCode)
  const [stampPhotoFile, setStampPhotoFile] = useState<File | null>(null)
  const [stampPhotoPreview, setStampPhotoPreview] = useState<string | null>(null)
  const [stampPhotoOptimizing, setStampPhotoOptimizing] = useState(false)
  const [stampPhotoInfo, setStampPhotoInfo] = useState<string | null>(null)
  const [stampSubmitting, setStampSubmitting] = useState(false)
  const [stampError, setStampError] = useState<string | null>(null)

  const selectSpot = (spotId: string) => {
    const nextParams: Record<string, string> = { spot: spotId }
    if (urlTourCode && spotId === initialSpotId) nextParams.code = urlTourCode
    setSearchParams(nextParams)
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

  useEffect(() => {
    fetchPassport()
  }, [user?.id])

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

  const visibleSpots = useMemo(
    () => (mapFilter === 'parks' ? parksBranches : WORLD_DIVE_SPOTS),
    [mapFilter, parksBranches],
  )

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
  const myOfficialCount = useMemo(
    () => passport.myStamps.filter((s) => getStampTier(s) === 'official').length,
    [passport.myStamps],
  )
  const diverRank = getDiverTitle(myTotalStamps)

  const masteredRegionCount = useMemo(() => {
    return WORLD_DIVE_SPOTS.filter((spot) => {
      const myPoints = myStampsBySpotAndPoint[spot.id] || {}
      return (
        spot.signaturePoints.length > 0 &&
        spot.signaturePoints.every((pt) => (myPoints[pt]?.length || 0) > 0)
      )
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

  const selectedCoord = SIMPLE_MAP_COORDS[selectedSpot.id] || { x: 702, y: 222 }
  const flightControlX = (KOREA_ORIGIN.x + selectedCoord.x) / 2
  const flightControlY = Math.min(KOREA_ORIGIN.y, selectedCoord.y) - 48

  const openStampModal = (pointName: string) => {
    if (!user) {
      navigate(authNextPath)
      return
    }
    setStampModalPoint(pointName)
    setStampActivity('scuba')
    setStampCondition('clear')
    setStampTags([])
    setStampDate(todayStr())
    setStampNote('')
    setStampTourCode(urlTourCode)
    setStampPhotoFile(null)
    setStampPhotoOptimizing(false)
    setStampPhotoInfo(null)
    setStampError(null)
  }

  const handleStampPhotoChange = async (file: File | null) => {
    setStampError(null)
    if (!file) {
      setStampPhotoFile(null)
      setStampPhotoInfo(null)
      return
    }
    setStampPhotoOptimizing(true)
    setStampPhotoInfo('고화질 사진 용량을 자동으로 줄이는 중...')
    try {
      const result = await compressImageForUpload(file, {
        maxEdge: 1600,
        maxBytes: 1.5 * 1024 * 1024,
        fallbackMaxBytes: 10 * 1024 * 1024,
      })
      setStampPhotoFile(result.file)
      if (result.wasResized && result.compressedBytes < result.originalBytes) {
        setStampPhotoInfo(
          `자동 최적화 완료 (${formatFileSize(result.originalBytes)} → ${formatFileSize(result.compressedBytes)})`,
        )
      } else {
        setStampPhotoInfo(`업로드 준비 완료 (${formatFileSize(result.compressedBytes)})`)
      }
    } catch (err) {
      setStampPhotoFile(null)
      setStampPhotoInfo(null)
      setStampError(err instanceof Error ? err.message : '사진을 처리하지 못했습니다.')
    } finally {
      setStampPhotoOptimizing(false)
    }
  }

  useEffect(() => {
    if (!autoOpenedRef.current && user && urlPointParam) {
      const matchedPoint = selectedSpot.signaturePoints.find((pt) => pt === urlPointParam)
      if (matchedPoint) {
        autoOpenedRef.current = true
        openStampModal(matchedPoint)
      }
    }
  }, [user, urlPointParam, selectedSpot.id])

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
      const cleanTourCode = stampTourCode.trim().toUpperCase()
      if (stampPhotoFile) {
        const form = new FormData()
        form.append('spotId', selectedSpot.id)
        form.append('pointName', stampModalPoint)
        form.append('activityType', stampActivity)
        form.append('conditionLevel', stampCondition)
        form.append('tags', stampTags.join(', '))
        form.append('diveDate', stampDate)
        if (stampNote.trim()) form.append('note', stampNote.trim())
        if (cleanTourCode) form.append('tourCode', cleanTourCode)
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
            tourCode: cleanTourCode,
          }),
        })
      }
      const data = (await res.json().catch(() => ({}))) as {
        error?: string
        verificationTier?: VerificationTier
      }
      if (!res.ok) {
        setStampError(data.error || '도장 인증에 실패했습니다.')
      } else {
        const stampedName = stampModalPoint
        const earnedTier =
          data.verificationTier || (cleanTourCode ? 'official' : stampPhotoFile ? 'photo' : 'self')
        setStampModalPoint(null)
        setPassportMessage(
          earnedTier === 'official'
            ? `👑 [${stampedName}] Parks 공식 골드 도장이 쾅! 찍혔습니다.`
            : earnedTier === 'photo'
              ? `📷 [${stampedName}] 포토 인증 도장이 쾅! 찍혔습니다.`
              : `🎉 [${stampedName}] 추억 도장이 쾅! 찍혔습니다.`,
        )
        setTimeout(() => setPassportMessage(null), 4500)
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
      navigate(authNextPath)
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
              [selectedSpot.id]:
                typeof data.voteCount === 'number'
                  ? data.voteCount
                  : prev.spotVotes[selectedSpot.id] || 0,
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

    const grad = ctx.createLinearGradient(0, 0, 960, 1200)
    grad.addColorStop(0, '#021c2b')
    grad.addColorStop(0.5, '#053047')
    grad.addColorStop(1, '#084c61')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 960, 1200)

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)'
    ctx.lineWidth = 6
    drawRoundedRect(ctx, 36, 36, 888, 1128, 32)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)'
    ctx.lineWidth = 2
    drawRoundedRect(ctx, 54, 54, 852, 1092, 24)
    ctx.stroke()

    ctx.fillStyle = '#fbbf24'
    ctx.font = 'bold 26px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('PARKS LOCAL DIVING · 다이빙 도장깨기 인증서', 480, 128)

    ctx.fillStyle = '#e0f2fe'
    ctx.font = '600 22px sans-serif'
    ctx.fillText('스쿠버 · 스킨 다이빙 해외 정기 투어 멤버십', 480, 168)

    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    drawRoundedRect(ctx, 96, 210, 768, 220, 24)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 2
    ctx.stroke()

    const displayName = user?.name ? `${user.name} 다이버` : '나의 다이빙 도장깨기'
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 48px sans-serif'
    ctx.fillText(displayName, 480, 290)

    ctx.fillStyle = '#fbbf24'
    ctx.font = 'bold 34px sans-serif'
    ctx.fillText(`${diverRank.emoji} ${diverRank.title}`, 480, 355)

    ctx.fillStyle = '#bae6fd'
    ctx.font = '600 24px sans-serif'
    ctx.fillText(
      `누적 ${myTotalStamps}개  ·  공식 골드 ${myOfficialCount}개  ·  Parks 7대 바다 ${stampedParksBranchCount}/7`,
      480,
      405,
    )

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
      ctx.fillText(
        doneCnt === totalCnt ? '★ 정복 완료!' : `${doneCnt} / ${totalCnt} 포인트`,
        x + boxW / 2,
        y + 102,
      )
    })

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

  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-24">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-parks-gold/20 px-4 py-1.5 text-xs font-black text-parks-gold">
              <FaPassport />
              스쿠버 · 스킨 해외 정기 투어 공식 인증
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              다이빙 도장깨기
            </h1>
            <p className="mt-2 text-base text-cyan-100/90 leading-relaxed">
              지도에서 다녀온 바다를 눌러 <strong className="text-parks-gold">10초 만에 도장 쾅!</strong> 사진 없이도 과거 추억 인증 OK, 다음 정기투어 희망지도 투표하세요.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/dex"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/25 hover:border-parks-gold text-sm font-bold text-cyan-100 hover:text-parks-gold transition whitespace-nowrap"
            >
              <FaFish />해양생물 도감
            </Link>
          </div>
        </div>

        {/* Toast Message */}
        {passportMessage && (
          <div className="rounded-2xl border border-parks-gold/60 bg-parks-gold/20 px-5 py-4 text-base font-black text-amber-100 shadow-lg flex items-center justify-between">
            <span>{passportMessage}</span>
            <button
              type="button"
              onClick={() => setPassportMessage(null)}
              className="text-amber-200 hover:text-white"
            >
              <FaTimes />
            </button>
          </div>
        )}

        {/* QR / Tour Code Auto-Applied Banner */}
        {urlTourCode && (
          <div className="rounded-2xl border-2 border-parks-gold bg-parks-gold/20 px-5 py-4 text-sm sm:text-base font-black text-amber-100 shadow-lg flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <FaQrcode className="text-parks-gold flex-shrink-0" size={18} />
              공식 투어 코드 [{urlTourCode}]가 자동 적용되었습니다! 아래 포인트를 눌러 👑 공식 골드 도장을 찍어보세요.
            </span>
            {!user && (
              <Link
                to={authNextPath}
                className="rounded-xl bg-parks-gold px-4 py-2 text-xs sm:text-sm font-black text-[#053047] hover:bg-white transition"
              >
                3초 로그인하고 바로 찍기 →
              </Link>
            )}
          </div>
        )}

        {/* 1. My Passport Summary Dashboard */}
        <section className="rounded-3xl border-2 border-parks-gold/40 bg-gradient-to-br from-[#053047] via-[#042436] to-[#073b56] p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-parks-gold text-[#053047] px-4 py-1 text-sm font-black">
                <span>{diverRank.emoji}</span>
                <span>{diverRank.title}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                {user ? `${user.name}님의 다이빙 도장깨기` : '로그인하고 내 바다 도장을 모아보세요!'}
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
                  내 도장깨기 인증카드 저장
                </button>
              ) : (
                <Link
                  to={authNextPath}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-parks-gold hover:bg-white text-[#053047] font-black text-base shadow-xl transition"
                >
                  로그인하고 도장 찍기 →
                </Link>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl bg-[#021c2b]/80 border border-parks-gold/40 p-4 sm:p-5 text-center">
              <p className="text-xs sm:text-sm font-bold text-parks-gold">👑 공식 골드 도장</p>
              <p className="mt-1.5 text-2xl sm:text-4xl font-black text-parks-gold">
                {myOfficialCount}
                <span className="text-base sm:text-xl text-amber-200/80 font-bold"> 개</span>
              </p>
            </div>
            <div className="rounded-2xl bg-[#021c2b]/80 border border-white/10 p-4 sm:p-5 text-center">
              <p className="text-xs sm:text-sm font-bold text-cyan-200/85">Parks 7대 바다</p>
              <p className="mt-1.5 text-2xl sm:text-4xl font-black text-white">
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

          {/* 3-Tier Stamp Verification Legend */}
          <div className="mt-4 grid sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5 rounded-xl bg-cyan-400/10 border border-cyan-400/25 px-3.5 py-2.5">
              <span className="text-lg">🌊</span>
              <div>
                <p className="font-black text-cyan-200">1단계 · 추억 도장</p>
                <p className="text-[11px] text-slate-300">사진 없이 10초 만에 셀프 인증</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-emerald-400/10 border border-emerald-400/30 px-3.5 py-2.5">
              <span className="text-lg">📷</span>
              <div>
                <p className="font-black text-emerald-200">2단계 · 포토 인증</p>
                <p className="text-[11px] text-slate-300">수중·보트 사진 1장 첨부 시 자동 승격</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-parks-gold/15 border border-parks-gold/45 px-3.5 py-2.5">
              <span className="text-lg">👑</span>
              <div>
                <p className="font-black text-parks-gold">3단계 · Parks 공식 골드</p>
                <p className="text-[11px] text-amber-100/90">현장 QR·투어코드 인증 (할인·혜택 기준)</p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Simplified Stylized Stamp Passport Map (Replaces heavy map view) */}
        <section className="rounded-3xl border border-white/15 bg-[#042436] shadow-2xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-[#053047] border-b border-white/10">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white">
                한눈에 보는 바다 정복 지도
              </h2>
              <p className="text-xs sm:text-sm text-cyan-100/80">
                가고 싶거나 다녀온 바다를 누르면 바로 아래 포인트 도장판이 열립니다.
              </p>
            </div>
            <div className="inline-flex rounded-full bg-[#021c2b] p-1 border border-white/15">
              <button
                type="button"
                onClick={() => setMapFilter('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black transition ${
                  mapFilter === 'all'
                    ? 'bg-parks-gold text-[#053047]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                전체 12곳
              </button>
              <button
                type="button"
                onClick={() => setMapFilter('parks')}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black transition ${
                  mapFilter === 'parks'
                    ? 'bg-parks-gold text-[#053047]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Parks 7대 바다만
              </button>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <div className="relative min-w-[740px] w-full aspect-[1000/460] bg-gradient-to-b from-[#032336] via-[#05354f] to-[#04283d] select-none">
              {/* Clean Vector Landmasses + Subtle Passport Grid + Flight Arc */}
              <svg
                viewBox="0 0 1000 460"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="oceanGlow" cx="62%" cy="55%" r="55%">
                    <stop offset="0%" stopColor="#0d5c7a" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#032336" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="1000" height="460" fill="url(#oceanGlow)" />

                {/* Subtle lat/lng passport grid */}
                {[92, 184, 276, 368].map((y) => (
                  <line
                    key={`h-${y}`}
                    x1="0"
                    y1={y}
                    x2="1000"
                    y2={y}
                    stroke="rgba(186,230,253,0.08)"
                    strokeDasharray="4 6"
                  />
                ))}
                {[166, 332, 498, 664, 830].map((x) => (
                  <line
                    key={`v-${x}`}
                    x1={x}
                    y1="0"
                    x2={x}
                    y2="460"
                    stroke="rgba(186,230,253,0.08)"
                    strokeDasharray="4 6"
                  />
                ))}

                {/* Stylized simplified continent/island silhouettes */}
                <g fill="#0c4663" stroke="rgba(125,211,252,0.22)" strokeWidth="1.5">
                  {/* Middle East / Red Sea coast */}
                  <path d="M22,60 L132,68 L150,152 L118,192 L62,174 L30,126 Z" />
                  {/* India / Sri Lanka */}
                  <path d="M204,88 L292,102 L308,184 L268,256 L224,234 L196,158 Z" />
                  {/* Mainland East & Southeast Asia */}
                  <path d="M352,20 L718,20 L702,114 L636,144 L584,158 L560,218 L516,258 L472,248 L442,216 L418,288 L390,262 L378,186 L340,140 Z" />
                  {/* Korea Peninsula */}
                  <path d="M740,28 L774,34 L778,86 L748,92 L736,64 Z" />
                  {/* Japan / Okinawa arc */}
                  <path d="M812,38 L850,54 L844,98 L806,104 L796,74 Z" />
                  <ellipse cx="786" cy="134" rx="14" ry="8" />
                  {/* Taiwan */}
                  <ellipse cx="676" cy="158" rx="9" ry="16" />
                  {/* Philippines archipelago */}
                  <path d="M684,186 L718,196 L724,244 L696,258 L678,224 Z" />
                  <path d="M708,266 L746,274 L742,312 L706,304 Z" />
                  {/* Borneo / Kota Kinabalu */}
                  <path d="M558,288 L636,282 L652,344 L608,376 L552,356 Z" />
                  {/* Malay Peninsula & Sumatra / Java / Bali */}
                  <path d="M424,296 L456,312 L478,368 L448,374 L414,324 Z" />
                  <path d="M478,386 L628,402 L622,424 L472,408 Z" />
                </g>

                {/* Subtle region labels */}
                <g fill="rgba(186,230,253,0.28)" fontSize="12" fontWeight="700">
                  <text x="58" y="218">홍해 · 인도양</text>
                  <text x="438" y="138">동남아시아</text>
                  <text x="802" y="246">서태평양</text>
                </g>

                {/* Flight arc from Korea to selected spot */}
                <path
                  d={`M ${KOREA_ORIGIN.x} ${KOREA_ORIGIN.y} Q ${flightControlX} ${flightControlY} ${selectedCoord.x} ${selectedCoord.y}`}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  opacity="0.85"
                />
                <circle cx={KOREA_ORIGIN.x} cy={KOREA_ORIGIN.y} r="5" fill="#38bdf8" />
              </svg>

              {/* Korea Departure Label */}
              <div
                style={{
                  left: `${(KOREA_ORIGIN.x / 1000) * 100}%`,
                  top: `${(KOREA_ORIGIN.y / 460) * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-full -mt-2 pointer-events-none"
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/25 border border-sky-300/50 px-2.5 py-0.5 text-[11px] font-black text-sky-100 whitespace-nowrap">
                  ✈️ 한국 출발
                </span>
              </div>

              {/* Clickable Dive Spot Stamp Pins */}
              {visibleSpots.map((spot) => {
                const coord = SIMPLE_MAP_COORDS[spot.id]
                if (!coord) return null
                const isSelected = spot.id === selectedSpot.id
                const myPts = myStampsBySpotAndPoint[spot.id] || {}
                const doneCount = spot.signaturePoints.filter(
                  (pt) => (myPts[pt]?.length || 0) > 0,
                ).length
                const totalPoints = spot.signaturePoints.length
                const isMastered = totalPoints > 0 && doneCount === totalPoints
                const hasAny = doneCount > 0
                const shortName = spot.nameKo.split(' ')[0]

                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => selectSpot(spot.id)}
                    aria-pressed={isSelected}
                    style={{
                      left: `${(coord.x / 1000) * 100}%`,
                      top: `${(coord.y / 460) * 100}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-black whitespace-nowrap transition-all cursor-pointer ${
                      isSelected
                        ? 'z-30 scale-110 bg-parks-gold text-[#053047] border-2 border-white shadow-[0_0_0_6px_rgba(251,191,36,0.3),0_8px_20px_rgba(0,0,0,0.45)]'
                        : isMastered
                          ? 'z-20 bg-emerald-400 text-[#053047] border-2 border-white/80 shadow-lg hover:scale-105'
                          : spot.isParksBranch
                            ? 'z-20 bg-[#053047]/95 text-white border-2 border-parks-gold/80 shadow-lg hover:scale-105 hover:bg-[#074261]'
                            : 'z-10 bg-[#0b2336]/90 text-cyan-100 border border-cyan-400/60 shadow hover:scale-105 hover:border-white'
                    }`}
                  >
                    <img
                      src={`https://flagcdn.com/w40/${spot.flag}.png`}
                      alt={spot.countryKo}
                      className="h-4 w-4 rounded-full object-cover flex-shrink-0"
                    />
                    <span>{shortName}</span>
                    {isMastered ? (
                      <span className="text-[11px] font-black">★</span>
                    ) : hasAny ? (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                          isSelected
                            ? 'bg-[#053047] text-parks-gold'
                            : 'bg-parks-gold text-[#053047]'
                        }`}
                      >
                        {doneCount}/{totalPoints}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3 bg-[#053047] border-t border-white/10 text-xs font-bold">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-parks-gold">
                <span className="h-3 w-3 rounded-full border-2 border-parks-gold bg-[#053047] inline-block" />
                Parks 7대 직계약 바다
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="h-3 w-3 rounded-full bg-emerald-400 inline-block" />
                지역 정복 완료 (★)
              </span>
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <span className="h-3 w-3 rounded-full border border-cyan-400 bg-[#0b2336] inline-block" />
                글로벌 인기 스팟
              </span>
            </div>
            <span className="text-cyan-200/75 sm:hidden">← 지도를 좌우로 밀어보세요 →</span>
          </div>
        </section>

        {/* Region Quick Pills */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          {WORLD_DIVE_SPOTS.map((spot) => {
            const isSelected = spot.id === selectedSpot.id
            const myPts = myStampsBySpotAndPoint[spot.id] || {}
            const myCount = spot.signaturePoints.filter(
              (pt) => (myPts[pt]?.length || 0) > 0,
            ).length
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
                {myCount > 0 && (
                  <span
                    className={`text-xs font-black ${
                      isSelected ? 'text-[#053047]' : 'text-emerald-300'
                    }`}
                  >
                    {myCount}/{spot.signaturePoints.length}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* 3. Selected Region Header + Point Stamp Cards */}
        <section className="space-y-6">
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
                <p className="text-sm font-bold text-emerald-300">
                  베스트 시즌: {selectedSpot.bestSeason}
                </p>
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

            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-sm sm:text-base font-black">
                <span className="text-white">{selectedSpot.nameKo.split(' ')[0]} 정복 진행률</span>
                <span className="text-parks-gold">
                  {selectedSpotStampedCount} / {selectedSpot.signaturePoints.length} 포인트 (
                  {selectedSpotProgressPct}%)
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

          {loadingPassport ? (
            <div className="py-14 text-center text-base font-bold text-cyan-100/80">
              다이빙 도장깨기 기록을 불러오는 중...
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {selectedSpot.signaturePoints.map((pointName) => {
                const myPointStamps = selectedSpotMyPoints[pointName] || []
                const isStamped = myPointStamps.length > 0
                const highestTier = isStamped ? getHighestTier(myPointStamps) : null
                const highestTierMeta = highestTier ? TIER_META[highestTier] : null
                const myLatest = myPointStamps[0]
                const myLatestTier = myLatest ? getStampTier(myLatest) : 'self'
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
                      highestTier === 'official'
                        ? 'bg-gradient-to-br from-[#093e59] to-[#042436] border-parks-gold shadow-[0_0_24px_rgba(251,191,36,0.2)]'
                        : highestTier === 'photo'
                          ? 'bg-gradient-to-br from-[#073a54] to-[#042436] border-emerald-400/80'
                          : isStamped
                            ? 'bg-gradient-to-br from-[#073a54] to-[#042436] border-cyan-400/70'
                            : 'bg-[#053047] border-dashed border-white/25 hover:border-cyan-300/60'
                    }`}
                  >
                    {isStamped && highestTierMeta && (
                      <div
                        className={`absolute top-4 right-4 rotate-12 rounded-full border-4 w-20 h-20 flex flex-col items-center justify-center shadow-lg pointer-events-none ${
                          highestTier === 'official'
                            ? 'border-parks-gold bg-parks-gold/20 text-parks-gold'
                            : highestTier === 'photo'
                              ? 'border-emerald-400 bg-emerald-400/15 text-emerald-200'
                              : 'border-cyan-300 bg-cyan-400/15 text-cyan-200'
                        }`}
                      >
                        <span className="text-xs leading-none">{highestTierMeta.emoji}</span>
                        <span className="text-[11px] font-black mt-0.5">
                          {highestTierMeta.shortLabel}
                        </span>
                        <span className="text-[10px] font-bold">
                          {shortDate(myLatest.diveDate)}
                        </span>
                      </div>
                    )}

                    <div className="space-y-4">
                      <div className="flex items-start gap-3 pr-20">
                        <div
                          className={`flex-shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center text-xl font-black ${
                            highestTier === 'official'
                              ? 'bg-parks-gold text-[#053047]'
                              : highestTier === 'photo'
                                ? 'bg-emerald-400 text-[#053047]'
                                : isStamped
                                  ? 'bg-cyan-400 text-[#053047]'
                                  : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {highestTier === 'official' ? (
                            <FaCrown />
                          ) : isStamped ? (
                            <FaCheckCircle />
                          ) : (
                            '○'
                          )}
                        </div>
                        <div>
                          <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                            {pointName}
                          </h3>
                          <p className="mt-1 text-sm font-bold text-cyan-200/85">
                            {stat
                              ? `멤버 인증 ${stat.stampCount}명${stat.officialCount ? ` (👑 공식 ${stat.officialCount})` : ''} · 최근 ${shortDate(stat.latestDate)}`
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

                      {isStamped && myLatest && (
                        <div className="rounded-2xl bg-parks-gold/15 border border-parks-gold/35 p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs sm:text-sm">
                            <span className="inline-flex items-center gap-1.5 font-black text-parks-gold">
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[11px] ${TIER_META[myLatestTier].badgeClass}`}
                              >
                                {TIER_META[myLatestTier].emoji} {TIER_META[myLatestTier].shortLabel}
                              </span>
                              <span>
                                {myLatest.diveDate} · {myActivity?.emoji} {myActivity?.shortLabel}
                              </span>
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
                            <p className="text-sm text-cyan-50/85 line-clamp-2">
                              {stat.latestNote}
                            </p>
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

        {/* 4. Leaderboard TOP 5 & Real-Time Member Stamp Feed */}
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
                      {entry.officialCount ? (
                        <span className="mr-1.5 rounded-full bg-parks-gold px-2 py-0.5 text-[11px] text-[#053047]">
                          👑 {entry.officialCount}
                        </span>
                      ) : null}
                      {entry.stampCount}개{' '}
                      <span className="text-xs text-slate-300 font-bold">
                        ({entry.spotCount}개 바다)
                      </span>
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
                  const cond =
                    CONDITION_OPTIONS.find((c) => c.id === act.conditionLevel) ||
                    CONDITION_OPTIONS[0]
                  return (
                    <li
                      key={act.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#042436] border border-white/10 px-4 py-2.5 text-sm"
                    >
                      <div className="min-w-0 truncate">
                        <span className="font-black text-white">
                          {maskAuthorName(act.authorName)}
                        </span>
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
      </main>

      {/* =================== 10-SECOND ONE-TAP STAMP MODAL =================== */}
      {stampModalPoint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border-2 border-parks-gold/60 bg-[#042436] p-6 sm:p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <span className="text-xs font-black text-parks-gold">{selectedSpot.nameKo}</span>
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

            <div
              className={`mt-4 rounded-2xl border px-4 py-3 text-sm font-bold ${
                stampTourCode.trim()
                  ? 'bg-parks-gold/20 border-parks-gold/60 text-amber-100'
                  : stampPhotoFile
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100'
                    : 'bg-cyan-500/15 border-cyan-400/35 text-cyan-100'
              }`}
            >
              {stampTourCode.trim() ? (
                <span>
                  👑 <strong>Parks 공식 골드 도장</strong>으로 인증됩니다! (할인·혜택 실적 반영)
                </span>
              ) : stampPhotoFile ? (
                <span>
                  📷 <strong>포토 인증 도장</strong>으로 승격됩니다! (공식 투어 코드 입력 시 골드)
                </span>
              ) : (
                <span>
                  🌊 <strong>추억 도장</strong> (사진 1장 올리면 📷 포토 인증 · 현장 코드 입력 시 👑 공식 골드)
                </span>
              )}
            </div>

            <form onSubmit={handleStampSubmit} className="mt-5 space-y-5">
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
                        {active ? '✓ ' : '+ '}
                        {chip}
                      </button>
                    )
                  })}
                </div>
              </div>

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
                    5. 사진 올리기 (선택 · 용량 자동 조절)
                  </label>
                  <label className="flex items-center justify-center gap-2 w-full rounded-2xl border-2 border-dashed border-white/25 hover:border-parks-gold bg-white/5 px-4 py-3 text-sm font-bold text-cyan-100 cursor-pointer transition">
                    <FaCamera />
                    <span className="truncate">
                      {stampPhotoOptimizing
                        ? '사진 용량 줄이는 중...'
                        : stampPhotoFile
                          ? stampPhotoFile.name
                          : '사진 선택 (없어도 OK)'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={stampPhotoOptimizing}
                      className="sr-only"
                      onChange={(e) => {
                        const picked = e.target.files?.[0] || null
                        e.target.value = ''
                        void handleStampPhotoChange(picked)
                      }}
                    />
                  </label>
                  {stampPhotoInfo && (
                    <p className="mt-1.5 text-xs font-bold text-emerald-300">{stampPhotoInfo}</p>
                  )}
                </div>
              </div>

              {stampPhotoPreview && (
                <div className="relative overflow-hidden rounded-2xl border border-white/20">
                  <img
                    src={stampPhotoPreview}
                    alt="미리보기"
                    className="w-full max-h-48 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setStampPhotoFile(null)
                      setStampPhotoInfo(null)
                    }}
                    className="absolute top-2 right-2 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white"
                  >
                    사진 빼기
                  </button>
                </div>
              )}

              <div>
                <label className="block text-sm font-black text-white mb-1.5">
                  6. 공식 투어 코드 (Parks 지점 · 정기투어 전용, 선택)
                </label>
                <input
                  type="text"
                  value={stampTourCode}
                  onChange={(e) => setStampTourCode(e.target.value.toUpperCase())}
                  placeholder="예: CEBU26 (없으면 비워두세요)"
                  className="w-full rounded-2xl border border-parks-gold/40 bg-parks-gold/10 px-4 py-3 text-base font-black tracking-wider text-parks-gold placeholder-slate-400 focus:border-parks-gold focus:outline-none uppercase"
                />
                <p className="mt-1.5 text-xs text-cyan-100/75">
                  현지 강사님이나 단톡방에서 받은 코드를 입력하면 👑 Parks 공식 골드 도장으로 찍힙니다.
                </p>
              </div>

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
                  disabled={stampSubmitting || stampPhotoOptimizing}
                  className="flex-1 py-4 rounded-2xl bg-parks-gold hover:bg-white disabled:opacity-60 text-[#053047] font-black text-lg shadow-xl transition"
                >
                  {stampPhotoOptimizing
                    ? '사진 용량 최적화 중...'
                    : stampSubmitting
                      ? '도장 찍는 중...'
                      : stampTourCode.trim()
                        ? '👑 공식 골드 도장 쾅!'
                        : stampPhotoFile
                          ? '📷 포토 인증 도장 쾅!'
                          : '도장 쾅! 찍기'}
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
