import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FaAward,
  FaBookOpen,
  FaCalendarAlt,
  FaCamera,
  FaCrown,
  FaExchangeAlt,
  FaExpand,
  FaFish,
  FaLock,
  FaMapMarkerAlt,
  FaPassport,
  FaTimes,
  FaTrash,
} from 'react-icons/fa'
import { useAuth } from '../contexts/AuthContext'
import { MARINE_DEX_SPECIES, MarineSpecies, RARITY_META } from '../data/marineDex'
import { compressImageForUpload, formatFileSize } from '../utils/imageResize'

type VerificationTier = 'sighting' | 'selfie'

type MarineDexEntry = {
  speciesId: string
  verificationTier: VerificationTier
  imageUrl: string
  spotName: string
  spottedDate: string
  note: string
  updatedAt: string
}

type MarineDexApiResponse = {
  entries?: MarineDexEntry[]
  autoIds?: string[]
  error?: string
}

const getTodayString = () => {
  const now = new Date()
  const y = now.getFullYear()
  const m = `${now.getMonth() + 1}`.padStart(2, '0')
  const d = `${now.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${d}`
}

const MarineDexPage: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [category, setCategory] = useState<'전체' | MarineSpecies['category']>('전체')
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'selfie' | 'undiscovered'>('all')
  const [entriesById, setEntriesById] = useState<Record<string, MarineDexEntry>>({})
  const [autoMatchedIds, setAutoMatchedIds] = useState<Set<string>>(new Set())
  const [showReferenceIds, setShowReferenceIds] = useState<Set<string>>(new Set())

  // Lightbox modal
  const [selectedSpecies, setSelectedSpecies] = useState<MarineSpecies | null>(null)
  const [lightboxShowRef, setLightboxShowRef] = useState(false)

  // Photo verification modal
  const [verifySpecies, setVerifySpecies] = useState<MarineSpecies | null>(null)
  const [tier, setTier] = useState<VerificationTier>('sighting')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')
  const [photoSizeNote, setPhotoSizeNote] = useState('')
  const [photoResizing, setPhotoResizing] = useState(false)
  const [spotName, setSpotName] = useState('')
  const [spottedDate, setSpottedDate] = useState(getTodayString())
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formError, setFormError] = useState('')
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const applyDexResponse = (data: MarineDexApiResponse | null) => {
    if (!data) return
    const map: Record<string, MarineDexEntry> = {}
    for (const entry of data.entries || []) {
      map[entry.speciesId] = entry
    }
    setEntriesById(map)
    setAutoMatchedIds(new Set(data.autoIds || []))
  }

  useEffect(() => {
    if (!user) {
      setEntriesById({})
      setAutoMatchedIds(new Set())
      return
    }
    fetch('/api/marine-dex', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MarineDexApiResponse | null) => applyDexResponse(data))
      .catch(() => {})
  }, [user])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (verifySpecies) {
          closeVerifyModal()
        } else if (selectedSpecies) {
          setSelectedSpecies(null)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedSpecies, verifySpecies])

  useEffect(() => {
    return () => {
      if (photoPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreviewUrl)
      }
    }
  }, [photoPreviewUrl])

  const openVerifyModal = (species: MarineSpecies, initialTier?: VerificationTier) => {
    if (!user) {
      navigate('/auth?next=/dex')
      return
    }
    const existing = entriesById[species.id]
    setSelectedSpecies(null)
    setVerifySpecies(species)
    setTier(initialTier || existing?.verificationTier || 'sighting')
    setPhotoFile(null)
    setPhotoPreviewUrl(existing?.imageUrl || '')
    setPhotoSizeNote('')
    setPhotoResizing(false)
    setSpotName(existing?.spotName || '')
    setSpottedDate(existing?.spottedDate || getTodayString())
    setNote(existing?.note || '')
    setFormError('')
  }

  const closeVerifyModal = () => {
    if (submitting || deleting) return
    if (photoPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreviewUrl)
    }
    setVerifySpecies(null)
    setPhotoFile(null)
    setPhotoPreviewUrl('')
    setPhotoSizeNote('')
    setFormError('')
  }

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.files?.[0]
    if (!raw) return
    setFormError('')
    if (!raw.type.startsWith('image/')) {
      setFormError('사진 파일(JPG, PNG, HEIC 등)만 업로드할 수 있습니다.')
      return
    }
    setPhotoResizing(true)
    setPhotoSizeNote('사진 크기를 자동으로 최적화하는 중...')
    try {
      const result = await compressImageForUpload(raw, {
        maxEdge: 1600,
        maxBytes: 1.5 * 1024 * 1024,
        fallbackMaxBytes: 10 * 1024 * 1024,
      })
      if (photoPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreviewUrl)
      }
      setPhotoFile(result.file)
      setPhotoPreviewUrl(URL.createObjectURL(result.file))
      setPhotoSizeNote(
        result.wasResized
          ? `자동 최적화 완료 (${formatFileSize(result.originalBytes)} → ${formatFileSize(result.compressedBytes)})`
          : `업로드 준비 완료 (${formatFileSize(result.compressedBytes)})`,
      )
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : '사진 처리 중 오류가 발생했습니다.')
      setPhotoSizeNote('')
    } finally {
      setPhotoResizing(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!verifySpecies) return
    const existing = entriesById[verifySpecies.id]

    if (!photoFile && !existing) {
      setFormError('도감 인증을 위해 사진을 1장 올려주세요.')
      return
    }
    if (!photoFile && tier === 'selfie' && existing?.verificationTier !== 'selfie') {
      setFormError('2단계 본인 인증으로 업그레이드하려면 내 얼굴이 함께 나온 새 사진을 올려주세요.')
      return
    }

    setSubmitting(true)
    setFormError('')
    try {
      const form = new FormData()
      form.append('speciesId', verifySpecies.id)
      form.append('verificationTier', tier)
      if (photoFile) form.append('photo', photoFile)
      if (spotName.trim()) form.append('spotName', spotName.trim())
      if (spottedDate) form.append('spottedDate', spottedDate)
      if (note.trim()) form.append('note', note.trim())

      const res = await fetch('/api/marine-dex/verify', {
        method: 'POST',
        credentials: 'include',
        body: form,
      })
      const data = (await res.json().catch(() => ({}))) as MarineDexApiResponse
      if (!res.ok) {
        setFormError(data.error || '인증 저장에 실패했습니다.')
        return
      }
      applyDexResponse(data)
      setShowReferenceIds((prev) => {
        const next = new Set(prev)
        next.delete(verifySpecies.id)
        return next
      })
      setVerifySpecies(null)
    } catch {
      setFormError('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteEntry = async () => {
    if (!verifySpecies) return
    if (!window.confirm(`${verifySpecies.nameKo} 인증 기록과 사진을 삭제할까요?`)) return
    setDeleting(true)
    setFormError('')
    try {
      const res = await fetch(`/api/marine-dex/${encodeURIComponent(verifySpecies.id)}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      const data = (await res.json().catch(() => ({}))) as MarineDexApiResponse
      if (!res.ok) {
        setFormError(data.error || '삭제에 실패했습니다.')
        return
      }
      applyDexResponse(data)
      setVerifySpecies(null)
    } catch {
      setFormError('네트워크 오류가 발생했습니다.')
    } finally {
      setDeleting(false)
    }
  }

  const toggleCardPhotoMode = (speciesId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setShowReferenceIds((prev) => {
      const next = new Set(prev)
      if (next.has(speciesId)) next.delete(speciesId)
      else next.add(speciesId)
      return next
    })
  }

  const verifiedIds = useMemo(() => new Set(Object.keys(entriesById)), [entriesById])
  const verifiedCount = MARINE_DEX_SPECIES.filter((s) => verifiedIds.has(s.id)).length
  const selfieCount = MARINE_DEX_SPECIES.filter(
    (s) => entriesById[s.id]?.verificationTier === 'selfie',
  ).length
  const sightingCount = verifiedCount - selfieCount
  const progressPct = Math.round((verifiedCount / MARINE_DEX_SPECIES.length) * 100)

  const filtered = useMemo(() => {
    return MARINE_DEX_SPECIES.filter((s) => {
      if (category !== '전체' && s.category !== category) return false
      const entry = entriesById[s.id]
      if (statusFilter === 'verified' && !entry) return false
      if (statusFilter === 'selfie' && entry?.verificationTier !== 'selfie') return false
      if (statusFilter === 'undiscovered' && entry) return false
      return true
    })
  }, [category, statusFilter, entriesById])

  const badges = useMemo(() => {
    return [
      {
        title: '거북이 헌터',
        unlocked: verifiedIds.has('green-turtle') || verifiedIds.has('hawksbill-turtle'),
        desc: '바다거북 1종 이상 사진 인증',
      },
      {
        title: '전설 대물 콜렉터',
        unlocked:
          verifiedIds.has('whale-shark') ||
          verifiedIds.has('manta-ray') ||
          verifiedIds.has('mola-mola') ||
          verifiedIds.has('thresher-shark'),
        desc: '고래상어·만타·몰라몰라·환도상어 사진 인증',
      },
      {
        title: '본인 인증 스타',
        unlocked: selfieCount >= 1,
        desc: '2단계 본인 인증샷 1종 이상 달성',
      },
      {
        title: '오션 마스터',
        unlocked: verifiedCount >= 10,
        desc: '해양생물 10종 이상 사진 인증',
      },
    ]
  }, [verifiedIds, verifiedCount, selfieCount])

  const existingVerifyEntry = verifySpecies ? entriesById[verifySpecies.id] : undefined
  const selectedEntry = selectedSpecies ? entriesById[selectedSpecies.id] : undefined

  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-20">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-3.5 py-1 text-xs font-black text-emerald-200">
              <FaFish />
              PHOTO VERIFIED MARINE DEX
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black text-white tracking-tight">
              다이버 해양생물 도감 (24종)
            </h1>
            <p className="mt-2 text-sm sm:text-base text-cyan-100/85 leading-relaxed">
              직접 찍은 사진으로 채우는 나만의 수중 도감입니다. 1단계 목격 사진으로 카드를 열고, 2단계 내 얼굴 인증샷으로 골드 등급을 완성해 보세요.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/map"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/25 hover:border-parks-gold text-sm font-bold text-cyan-100 hover:text-parks-gold transition"
            >
              <FaPassport />다이빙 도장깨기
            </Link>
            <Link
              to="/logbook"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm transition"
            >
              <FaBookOpen />내 로그북 기록
            </Link>
          </div>
        </div>

        {/* Progress, 2-Stage Guide & Badges */}
        <section className="rounded-2xl border border-white/15 bg-[#053047] p-6 space-y-5 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-parks-gold">
                {user ? `${user.name}님의 도감 사진 인증 현황` : '로그인하면 내 수중 사진으로 도감을 채울 수 있습니다'}
              </p>
              <p className="mt-1 text-2xl sm:text-3xl font-black text-white">
                {verifiedCount} / {MARINE_DEX_SPECIES.length}종 인증{' '}
                <span className="text-parks-gold">({progressPct}%)</span>
              </p>
            </div>

            {user ? (
              <div className="flex flex-wrap gap-2.5">
                <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 flex items-center gap-2.5">
                  <FaCamera className="text-emerald-300" />
                  <div>
                    <p className="text-[11px] font-bold text-emerald-200/90">1단계 목격 인증</p>
                    <p className="text-base font-black text-white">{sightingCount}종</p>
                  </div>
                </div>
                <div className="rounded-xl border border-parks-gold/60 bg-parks-gold/15 px-4 py-2.5 flex items-center gap-2.5">
                  <FaCrown className="text-parks-gold" />
                  <div>
                    <p className="text-[11px] font-bold text-parks-gold">2단계 본인 인증</p>
                    <p className="text-base font-black text-white">{selfieCount}종</p>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                to="/auth?next=/dex"
                className="px-5 py-3 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm self-start lg:self-auto transition"
              >
                로그인하고 사진 인증하기 →
              </Link>
            )}
          </div>

          <div className="h-3.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-parks-gold transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* 2-Stage Photo Verification Legend */}
          <div className="grid sm:grid-cols-2 gap-3 rounded-xl bg-[#042436] border border-white/10 p-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                <FaCamera size={14} />
              </span>
              <div>
                <p className="text-sm font-black text-emerald-200">1단계 · 목격 사진 인증</p>
                <p className="text-xs text-cyan-100/75 mt-0.5 leading-relaxed">
                  바다에서 직접 찍은 생물 사진을 올리면 흑백 도감이 컬러로 열리고 내 사진이 카드에 등록됩니다.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-parks-gold/25 text-parks-gold">
                <FaCrown size={14} />
              </span>
              <div>
                <p className="text-sm font-black text-parks-gold">2단계 · 본인 인증샷 (골드)</p>
                <p className="text-xs text-cyan-100/75 mt-0.5 leading-relaxed">
                  내 얼굴과 생물이 함께 나온 인증샷을 올리면 골드 테두리와 👑 본인 인증 배지가 부여됩니다.
                </p>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {badges.map((badge) => (
              <div
                key={badge.title}
                className={`rounded-xl border p-4 flex items-center gap-3.5 ${
                  badge.unlocked
                    ? 'border-parks-gold/70 bg-parks-gold/15'
                    : 'border-white/10 bg-[#042436] opacity-75'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    badge.unlocked ? 'bg-parks-gold text-[#053047]' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {badge.unlocked ? <FaAward size={16} /> : <FaLock size={13} />}
                </div>
                <div>
                  <p className="text-sm font-black text-white">{badge.title}</p>
                  <p className="text-xs text-cyan-100/75 mt-0.5">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Category & Status Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['전체', '거북·가오리·상어', '군영·대형어', '산호·마크로'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2.5 rounded-full text-sm font-black transition ${
                  category === cat
                    ? 'bg-parks-gold text-[#053047] shadow-md'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#042436] p-1 rounded-full border border-white/10 self-start sm:self-auto">
            {(
              [
                { key: 'all', label: '전체 보기' },
                { key: 'verified', label: `인증 완료 (${verifiedCount})` },
                { key: 'selfie', label: `👑 본인 인증 (${selfieCount})` },
                {
                  key: 'undiscovered',
                  label: `미발견 (${MARINE_DEX_SPECIES.length - verifiedCount})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition ${
                  statusFilter === tab.key
                    ? 'bg-cyan-400/25 text-cyan-100 border border-cyan-300/40'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Species Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/15 bg-[#053047] p-10 text-center space-y-3">
            <p className="text-base font-bold text-white">선택한 조건에 해당하는 생물이 없습니다.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('전체')
                setStatusFilter('all')
              }}
              className="px-4 py-2 rounded-full bg-parks-gold text-[#053047] font-black text-sm"
            >
              전체 24종 다시 보기
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((species) => {
              const entry = entriesById[species.id]
              const isVerified = Boolean(entry)
              const isSelfie = entry?.verificationTier === 'selfie'
              const isAutoHint = !isVerified && autoMatchedIds.has(species.id)
              const showingRef = showReferenceIds.has(species.id)
              const displayPhoto = isVerified && !showingRef ? entry.imageUrl : species.image
              const rarity = RARITY_META[species.rarity]

              const cardBorderClass = isSelfie
                ? 'bg-[#053047] border-parks-gold ring-1 ring-parks-gold/60 shadow-xl shadow-amber-950/40'
                : isVerified
                  ? 'bg-[#053047] border-emerald-400/60 shadow-xl shadow-black/30'
                  : 'bg-[#042436] border-white/15 hover:border-white/30'

              return (
                <article
                  key={species.id}
                  className={`group rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-300 ${cardBorderClass}`}
                >
                  <div>
                    {/* Photo Header */}
                    <div
                      onClick={() => {
                        setLightboxShowRef(false)
                        setSelectedSpecies(species)
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setLightboxShowRef(false)
                          setSelectedSpecies(species)
                        }
                      }}
                      className="relative h-56 w-full overflow-hidden bg-[#021e2e] cursor-pointer"
                    >
                      <img
                        src={displayPhoto}
                        alt={
                          isVerified && !showingRef
                            ? `${species.nameKo} 내 인증 사진`
                            : `${species.nameKo} (${species.nameEn}) 도감 사진`
                        }
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
                          isVerified
                            ? 'grayscale-0 brightness-100 saturate-105'
                            : 'grayscale-[65%] brightness-[0.75] group-hover:grayscale-[30%] group-hover:brightness-90'
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#042436] via-transparent to-black/40 pointer-events-none" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-black ${rarity.badgeClass}`}
                        >
                          {rarity.label}
                        </span>
                        {isSelfie ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-parks-gold text-[#053047] text-xs font-black shadow-md">
                            <FaCrown size={11} />
                            본인 인증
                          </span>
                        ) : isVerified ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-400 text-[#053047] text-xs font-black shadow-md">
                            <FaCamera size={11} />
                            목격 인증
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 text-slate-200 border border-white/20 text-xs font-bold backdrop-blur-sm">
                            미발견
                          </span>
                        )}
                      </div>

                      {/* Bottom-right photo controls */}
                      <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                        {isVerified && (
                          <button
                            type="button"
                            onClick={(e) => toggleCardPhotoMode(species.id, e)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 hover:bg-black/90 text-white text-[11px] font-bold backdrop-blur-sm border border-white/20 transition"
                          >
                            <FaExchangeAlt size={9} />
                            {showingRef ? '내 사진' : '도감 사진'}
                          </button>
                        )}
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 text-white/90 text-[11px] font-bold backdrop-blur-sm">
                          <FaExpand size={10} />
                        </span>
                      </div>

                      {/* Title overlay on bottom-left */}
                      <div className="absolute bottom-3 left-3.5 right-32">
                        <h2 className="text-xl font-black text-white drop-shadow-md leading-tight">
                          {species.nameKo}
                        </h2>
                        <p className="text-xs font-medium text-cyan-100/85 drop-shadow">
                          {species.nameEn}
                        </p>
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-cyan-200/75">
                          {species.category}
                        </span>
                        {isVerified && !showingRef && (
                          <span className="text-[11px] font-bold text-emerald-300">
                            내 수중 사진 표시 중
                          </span>
                        )}
                      </div>

                      {/* Action Buttons */}
                      {!isVerified ? (
                        <button
                          type="button"
                          onClick={() => openVerifyModal(species, 'sighting')}
                          className="w-full py-2.5 px-4 rounded-xl bg-parks-gold hover:bg-white text-[#053047] font-black text-sm flex items-center justify-center gap-2 transition shadow-sm"
                        >
                          <FaCamera size={14} />
                          사진으로 인증하기
                        </button>
                      ) : isSelfie ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openVerifyModal(species, 'selfie')}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-parks-gold/20 hover:bg-parks-gold/30 text-parks-gold border border-parks-gold/50 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition"
                          >
                            <FaCrown size={13} />
                            본인 인증 사진·기록 수정
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openVerifyModal(species, 'selfie')}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-parks-gold hover:bg-white text-[#053047] font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition shadow-sm"
                          >
                            <FaCrown size={13} />
                            본인 인증 업그레이드
                          </button>
                          <button
                            type="button"
                            onClick={() => openVerifyModal(species, 'sighting')}
                            className="py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 font-bold text-xs sm:text-sm transition"
                          >
                            수정
                          </button>
                        </div>
                      )}

                      {isAutoHint && (
                        <p className="text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-400/30 rounded-lg px-3 py-1.5">
                          💡 로그북·도장깨기에 목격 기록이 있어요! 사진을 올려 인증해 보세요.
                        </p>
                      )}

                      {entry && (entry.spotName || entry.spottedDate || entry.note) && (
                        <div className="rounded-xl bg-[#032030] border border-white/10 p-3 space-y-1 text-xs">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-cyan-200 font-bold">
                            {entry.spotName && (
                              <span className="inline-flex items-center gap-1">
                                <FaMapMarkerAlt className="text-parks-gold" size={11} />
                                {entry.spotName}
                              </span>
                            )}
                            {entry.spottedDate && (
                              <span className="inline-flex items-center gap-1 text-slate-300">
                                <FaCalendarAlt size={10} />
                                {entry.spottedDate}
                              </span>
                            )}
                          </div>
                          {entry.note && (
                            <p className="text-slate-200 leading-relaxed">{entry.note}</p>
                          )}
                        </div>
                      )}

                      <p className="text-sm text-cyan-50/85 leading-relaxed">{species.tip}</p>
                    </div>
                  </div>

                  {/* Recommended Branches */}
                  <div className="px-5 py-3.5 border-t border-white/10 bg-black/15 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-300">만날 수 있는 지점</span>
                    <div className="flex flex-wrap gap-1.5">
                      {species.recommendedBranches.map((br) => (
                        <Link
                          key={br.id}
                          to={br.path}
                          className="px-3 py-1.5 rounded-full bg-parks-gold/20 hover:bg-parks-gold text-parks-gold hover:text-[#053047] text-xs font-black transition"
                        >
                          {br.nameKo} 투어 →
                        </Link>
                      ))}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {/* Photo Lightbox & Detail Modal */}
      {selectedSpecies && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setSelectedSpecies(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl overflow-hidden bg-[#053047] border border-white/20 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedSpecies(null)}
              aria-label="닫기"
              className="absolute top-3.5 right-3.5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black/90 transition"
            >
              <FaTimes size={16} />
            </button>

            <div className="relative bg-[#021e2e] max-h-[52vh] overflow-hidden flex items-center justify-center">
              <img
                src={selectedEntry && !lightboxShowRef ? selectedEntry.imageUrl : selectedSpecies.image}
                alt={`${selectedSpecies.nameKo} 수중 사진`}
                className="w-full max-h-[52vh] object-contain"
              />
              {selectedEntry && (
                <button
                  type="button"
                  onClick={() => setLightboxShowRef((prev) => !prev)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/75 hover:bg-black text-white text-xs font-bold border border-white/25 transition"
                >
                  <FaExchangeAlt size={11} />
                  {lightboxShowRef ? '내가 올린 사진 보기' : '도감 참고 사진 보기'}
                </button>
              )}
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-black ${
                        RARITY_META[selectedSpecies.rarity].badgeClass
                      }`}
                    >
                      {RARITY_META[selectedSpecies.rarity].label}
                    </span>
                    <span className="text-xs font-bold text-cyan-200/80">
                      {selectedSpecies.category}
                    </span>
                    {selectedEntry && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black ${
                          selectedEntry.verificationTier === 'selfie'
                            ? 'bg-parks-gold text-[#053047]'
                            : 'bg-emerald-400 text-[#053047]'
                        }`}
                      >
                        {selectedEntry.verificationTier === 'selfie' ? (
                          <>
                            <FaCrown size={10} />
                            2단계 본인 인증
                          </>
                        ) : (
                          <>
                            <FaCamera size={10} />
                            1단계 목격 인증
                          </>
                        )}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-2xl font-black text-white">
                    {selectedSpecies.nameKo}
                  </h3>
                  <p className="text-sm text-cyan-100/75">{selectedSpecies.nameEn}</p>
                </div>

                {!selectedEntry ? (
                  <button
                    type="button"
                    onClick={() => openVerifyModal(selectedSpecies, 'sighting')}
                    className="px-5 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] text-sm font-black inline-flex items-center gap-2 transition"
                  >
                    <FaCamera size={13} />
                    사진으로 인증하기
                  </button>
                ) : selectedEntry.verificationTier === 'sighting' ? (
                  <button
                    type="button"
                    onClick={() => openVerifyModal(selectedSpecies, 'selfie')}
                    className="px-5 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] text-sm font-black inline-flex items-center gap-2 transition"
                  >
                    <FaCrown size={13} />
                    본인 인증으로 업그레이드
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => openVerifyModal(selectedSpecies, 'selfie')}
                    className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-sm font-black transition"
                  >
                    인증 사진·기록 수정
                  </button>
                )}
              </div>

              {selectedEntry && (selectedEntry.spotName || selectedEntry.spottedDate || selectedEntry.note) && (
                <div className="rounded-xl bg-[#042436] border border-white/10 p-3.5 space-y-1 text-sm">
                  <div className="flex flex-wrap gap-3 text-cyan-200 font-bold text-xs">
                    {selectedEntry.spotName && (
                      <span className="inline-flex items-center gap-1">
                        <FaMapMarkerAlt className="text-parks-gold" />
                        {selectedEntry.spotName}
                      </span>
                    )}
                    {selectedEntry.spottedDate && (
                      <span className="inline-flex items-center gap-1 text-slate-300">
                        <FaCalendarAlt />
                        {selectedEntry.spottedDate}
                      </span>
                    )}
                  </div>
                  {selectedEntry.note && <p className="text-slate-100">{selectedEntry.note}</p>}
                </div>
              )}

              <p className="text-sm sm:text-base text-cyan-50/95 leading-relaxed">
                {selectedSpecies.tip}
              </p>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-slate-300">
                  이 생물을 만날 수 있는 Parks 지점
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedSpecies.recommendedBranches.map((br) => (
                    <Link
                      key={br.id}
                      to={br.path}
                      onClick={() => setSelectedSpecies(null)}
                      className="px-4 py-2 rounded-full bg-parks-gold hover:bg-white text-[#053047] text-xs sm:text-sm font-black transition"
                    >
                      {br.nameKo} 투어 보기 →
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2-Stage Photo Verification Modal */}
      {verifySpecies && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={closeVerifyModal}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl bg-[#053047] border border-white/20 shadow-2xl max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#053047]/95 backdrop-blur border-b border-white/10">
              <div>
                <p className="text-xs font-bold text-parks-gold">해양생물 도감 사진 인증</p>
                <h3 className="text-xl font-black text-white">{verifySpecies.nameKo}</h3>
              </div>
              <button
                type="button"
                onClick={closeVerifyModal}
                aria-label="닫기"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
              >
                <FaTimes size={15} />
              </button>
            </div>

            <form onSubmit={handleVerifySubmit} className="p-6 space-y-5">
              {/* Step 1: Tier Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-black text-white">
                  1. 인증 단계를 선택해 주세요
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTier('sighting')
                      setFormError('')
                    }}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      tier === 'sighting'
                        ? 'border-emerald-400 bg-emerald-500/20 ring-1 ring-emerald-400'
                        : 'border-white/15 bg-[#042436] hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-emerald-300 font-black text-sm">
                      <FaCamera />
                      1단계 · 목격 사진
                    </div>
                    <p className="mt-1 text-xs text-cyan-100/80 leading-snug">
                      바다에서 직접 찍은 생물 사진
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTier('selfie')
                      setFormError('')
                    }}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      tier === 'selfie'
                        ? 'border-parks-gold bg-parks-gold/20 ring-1 ring-parks-gold'
                        : 'border-white/15 bg-[#042436] hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-parks-gold font-black text-sm">
                      <FaCrown />
                      2단계 · 본인 인증샷
                    </div>
                    <p className="mt-1 text-xs text-cyan-100/80 leading-snug">
                      내 얼굴과 생물이 함께 나온 사진
                    </p>
                  </button>
                </div>
              </div>

              {/* Step 2: Photo Upload */}
              <div className="space-y-2">
                <label className="block text-sm font-black text-white">
                  2. 인증 사진 올리기 <span className="text-parks-gold">(필수)</span>
                </label>
                <p className="text-xs text-cyan-100/75">
                  스마트폰·고프로 원본 그대로 선택하시면 용량을 자동으로 줄여서 올려드립니다.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />

                {photoPreviewUrl ? (
                  <div className="relative rounded-2xl overflow-hidden border border-white/20 bg-[#021e2e]">
                    <img
                      src={photoPreviewUrl}
                      alt="업로드 미리보기"
                      className="w-full max-h-60 object-cover"
                    />
                    <button
                      type="button"
                      disabled={photoResizing}
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-3 right-3 px-3.5 py-2 rounded-full bg-black/75 hover:bg-black text-white text-xs font-black border border-white/25 transition"
                    >
                      다른 사진 선택
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={photoResizing}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full rounded-2xl border-2 border-dashed border-cyan-300/40 hover:border-parks-gold bg-[#042436] hover:bg-[#06324a] p-8 flex flex-col items-center justify-center gap-2 text-center transition"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-parks-gold/20 text-parks-gold">
                      <FaCamera size={20} />
                    </span>
                    <span className="text-sm font-black text-white">
                      {tier === 'selfie'
                        ? '내 얼굴과 생물이 함께 나온 사진 선택'
                        : '직접 찍은 해양생물 사진 선택'}
                    </span>
                    <span className="text-xs text-cyan-100/70">
                      갤러리에서 사진 고르기 · 자동 용량 최적화 지원
                    </span>
                  </button>
                )}

                {photoSizeNote && (
                  <p className="text-xs font-bold text-emerald-300">{photoSizeNote}</p>
                )}
              </div>

              {/* Step 3: Optional Details */}
              <div className="space-y-3 pt-1">
                <p className="text-sm font-black text-white">
                  3. 기록 남기기 <span className="text-xs font-normal text-slate-300">(선택)</span>
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-cyan-100/80 mb-1">
                      만난 바다 / 포인트
                    </label>
                    <input
                      type="text"
                      value={spotName}
                      onChange={(e) => setSpotName(e.target.value)}
                      placeholder="예: 보홀 발리카삭, 세부 모알보알"
                      maxLength={80}
                      className="w-full rounded-xl bg-[#042436] border border-white/15 focus:border-parks-gold px-3.5 py-2.5 text-sm text-white placeholder-slate-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-cyan-100/80 mb-1">
                      만난 날짜
                    </label>
                    <input
                      type="date"
                      value={spottedDate}
                      onChange={(e) => setSpottedDate(e.target.value)}
                      className="w-full rounded-xl bg-[#042436] border border-white/15 focus:border-parks-gold px-3.5 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100/80 mb-1">
                    한 줄 메모
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="예: 수심 15m에서 거북이 3마리랑 같이 헤엄쳤어요!"
                    maxLength={200}
                    className="w-full rounded-xl bg-[#042436] border border-white/15 focus:border-parks-gold px-3.5 py-2.5 text-sm text-white placeholder-slate-400 outline-none"
                  />
                </div>
              </div>

              {formError && (
                <div className="rounded-xl bg-rose-500/20 border border-rose-400/50 px-4 py-3 text-sm font-bold text-rose-200">
                  {formError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={submitting || photoResizing || deleting}
                  className="flex-1 py-3.5 px-5 rounded-full bg-parks-gold hover:bg-white disabled:opacity-50 text-[#053047] font-black text-sm sm:text-base transition shadow-lg"
                >
                  {submitting
                    ? '인증 저장 중...'
                    : tier === 'selfie'
                      ? '👑 2단계 본인 인증 완료하기'
                      : '📷 1단계 목격 인증 완료하기'}
                </button>
                {existingVerifyEntry && (
                  <button
                    type="button"
                    disabled={submitting || deleting}
                    onClick={handleDeleteEntry}
                    className="py-3.5 px-4 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 font-bold text-sm inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <FaTrash size={12} />
                    {deleting ? '삭제 중...' : '삭제'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default MarineDexPage
