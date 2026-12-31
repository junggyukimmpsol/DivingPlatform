import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FaAward,
  FaBookOpen,
  FaCheckCircle,
  FaExpand,
  FaFish,
  FaLock,
  FaPassport,
  FaTimes,
} from 'react-icons/fa'
import { useAuth } from '../contexts/AuthContext'
import { MARINE_DEX_SPECIES, MarineSpecies, RARITY_META } from '../data/marineDex'

const MarineDexPage: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [category, setCategory] = useState<'전체' | MarineSpecies['category']>('전체')
  const [statusFilter, setStatusFilter] = useState<'all' | 'discovered' | 'undiscovered'>('all')
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(new Set())
  const [autoMatchedIds, setAutoMatchedIds] = useState<Set<string>>(new Set())
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [selectedSpecies, setSelectedSpecies] = useState<MarineSpecies | null>(null)

  useEffect(() => {
    if (!user) {
      setDiscoveredIds(new Set())
      setAutoMatchedIds(new Set())
      return
    }
    fetch('/api/marine-dex', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { manualIds?: string[]; autoIds?: string[] } | null) => {
        if (!data) return
        setDiscoveredIds(new Set([...(data.manualIds || []), ...(data.autoIds || [])]))
        setAutoMatchedIds(new Set(data.autoIds || []))
      })
      .catch(() => {})
  }, [user])

  useEffect(() => {
    if (!selectedSpecies) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSpecies(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedSpecies])

  const filtered = useMemo(() => {
    return MARINE_DEX_SPECIES.filter((s) => {
      if (category !== '전체' && s.category !== category) return false
      if (statusFilter === 'discovered' && !discoveredIds.has(s.id)) return false
      if (statusFilter === 'undiscovered' && discoveredIds.has(s.id)) return false
      return true
    })
  }, [category, statusFilter, discoveredIds])

  const discoveredCount = MARINE_DEX_SPECIES.filter((s) => discoveredIds.has(s.id)).length
  const progressPct = Math.round((discoveredCount / MARINE_DEX_SPECIES.length) * 100)

  const badges = useMemo(() => {
    const list: Array<{ title: string; unlocked: boolean; desc: string }> = [
      {
        title: '거북이 헌터',
        unlocked: discoveredIds.has('green-turtle') || discoveredIds.has('hawksbill-turtle'),
        desc: '바다거북 1종 이상 발견',
      },
      {
        title: '전설 대물 콜렉터',
        unlocked:
          discoveredIds.has('whale-shark') ||
          discoveredIds.has('manta-ray') ||
          discoveredIds.has('mola-mola') ||
          discoveredIds.has('thresher-shark'),
        desc: '고래상어·만타·몰라몰라·환도상어 중 1종 발견',
      },
      {
        title: '마크로 매니아',
        unlocked:
          [
            'clownfish',
            'nudibranch',
            'pygmy-seahorse',
            'mandarinfish',
            'frogfish',
            'ribbon-eel',
          ].filter((id) => discoveredIds.has(id)).length >= 3,
        desc: '산호·마크로 생물 3종 이상 수집',
      },
      {
        title: '오션 마스터',
        unlocked: discoveredCount >= 10,
        desc: '해양생물 10종 이상 도감 등록',
      },
    ]
    return list
  }, [discoveredIds, discoveredCount])

  const handleToggleSpecies = async (speciesId: string) => {
    if (!user) {
      navigate('/auth?next=/dex')
      return
    }
    setTogglingId(speciesId)
    try {
      const res = await fetch('/api/marine-dex/toggle', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ speciesId }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        manualIds?: string[]
        autoIds?: string[]
      }
      if (res.ok) {
        setDiscoveredIds(new Set([...(data.manualIds || []), ...(data.autoIds || [])]))
        setAutoMatchedIds(new Set(data.autoIds || []))
      }
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-20">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-3.5 py-1 text-xs font-black text-emerald-200">
              <FaFish />
              REAL PHOTO MARINE DEX
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black text-white tracking-tight">
              다이버 해양생물 도감 (24종)
            </h1>
            <p className="mt-2 text-sm sm:text-base text-cyan-100/85 leading-relaxed">
              실제 수중 사진으로 만나는 바다 생물 도감입니다. 만난 생물을 눌러 체크하면 흑백 사진이 선명한 컬러로 열리고 배지가 채워집니다.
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

        {/* Progress & Badges */}
        <section className="rounded-2xl border border-white/15 bg-[#053047] p-6 space-y-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-parks-gold">
                {user ? `${user.name}님의 도감 수집률` : '로그인하면 내 도감 수집 내역이 저장됩니다'}
              </p>
              <p className="mt-1 text-2xl sm:text-3xl font-black text-white">
                {discoveredCount} / {MARINE_DEX_SPECIES.length}종 발견{' '}
                <span className="text-parks-gold">({progressPct}%)</span>
              </p>
            </div>
            {!user && (
              <Link
                to="/auth?next=/dex"
                className="px-5 py-3 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm self-start sm:self-auto transition"
              >
                로그인하고 도감 채우기 →
              </Link>
            )}
          </div>
          <div className="h-3.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-parks-gold transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {badges.map((badge) => (
              <div
                key={badge.title}
                className={`rounded-xl border p-4 flex items-center gap-3.5 ${
                  badge.unlocked
                    ? 'border-parks-gold/70 bg-parks-gold/12'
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
                    : 'bg-white/8 text-slate-200 hover:bg-white/15'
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
                { key: 'discovered', label: `발견 (${discoveredCount})` },
                {
                  key: 'undiscovered',
                  label: `미발견 (${MARINE_DEX_SPECIES.length - discoveredCount})`,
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
              const isDiscovered = discoveredIds.has(species.id)
              const isAuto = autoMatchedIds.has(species.id)
              const rarity = RARITY_META[species.rarity]

              return (
                <article
                  key={species.id}
                  className={`group rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                    isDiscovered
                      ? `bg-[#053047] ${rarity.ringClass} shadow-xl shadow-black/30`
                      : 'bg-[#042436] border-white/12 hover:border-white/25'
                  }`}
                >
                  <div>
                    {/* Real Underwater Photo Header */}
                    <div
                      onClick={() => setSelectedSpecies(species)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedSpecies(species)
                        }
                      }}
                      className="relative h-52 w-full overflow-hidden bg-[#021e2e] cursor-pointer"
                    >
                      <img
                        src={species.image}
                        alt={`${species.nameKo} (${species.nameEn}) 실제 수중 사진`}
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
                          isDiscovered
                            ? 'grayscale-0 brightness-100 saturate-110'
                            : 'grayscale-[60%] brightness-[0.78] group-hover:grayscale-[25%] group-hover:brightness-95'
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#042436] via-transparent to-black/35 pointer-events-none" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-black ${rarity.badgeClass}`}
                        >
                          {rarity.label}
                        </span>
                        {isDiscovered ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-400 text-[#053047] text-xs font-black shadow-md">
                            <FaCheckCircle size={12} />
                            발견 완료
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 text-slate-200 border border-white/20 text-xs font-bold backdrop-blur-sm">
                            미발견
                          </span>
                        )}
                      </div>

                      {/* Expand hint */}
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 text-white/90 text-[11px] font-bold backdrop-blur-sm opacity-90 group-hover:bg-black/75 transition">
                        <FaExpand size={10} />
                        크게 보기
                      </span>

                      {/* Title overlay on bottom-left */}
                      <div className="absolute bottom-3 left-3.5 right-24">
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
                        <button
                          type="button"
                          disabled={togglingId === species.id}
                          onClick={() => handleToggleSpecies(species.id)}
                          className={`px-4 py-2 rounded-full text-sm font-black transition shadow-sm ${
                            isDiscovered
                              ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/50 hover:bg-emerald-400/30'
                              : 'bg-parks-gold text-[#053047] hover:bg-white'
                          }`}
                        >
                          {togglingId === species.id
                            ? '저장 중...'
                            : isDiscovered
                              ? '✓ 발견 해제'
                              : '+ 발견 체크'}
                        </button>
                      </div>

                      {isAuto && (
                        <p className="text-xs font-bold text-emerald-300">
                          ✓ 내 로그북·도장깨기 기록에서 자동 연동됨
                        </p>
                      )}

                      <p className="text-sm text-cyan-50/90 leading-relaxed">{species.tip}</p>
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
                          className="px-3 py-1.5 rounded-full bg-parks-gold/18 hover:bg-parks-gold text-parks-gold hover:text-[#053047] text-xs font-black transition"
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
            className="relative w-full max-w-2xl rounded-3xl overflow-hidden bg-[#053047] border border-white/20 shadow-2xl"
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

            <div className="relative bg-[#021e2e] max-h-[55vh] overflow-hidden flex items-center justify-center">
              <img
                src={selectedSpecies.image}
                alt={`${selectedSpecies.nameKo} 실제 수중 사진`}
                className="w-full max-h-[55vh] object-contain"
              />
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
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
                  </div>
                  <h3 className="mt-2 text-2xl font-black text-white">
                    {selectedSpecies.nameKo}
                  </h3>
                  <p className="text-sm text-cyan-100/75">{selectedSpecies.nameEn}</p>
                </div>

                <button
                  type="button"
                  disabled={togglingId === selectedSpecies.id}
                  onClick={() => handleToggleSpecies(selectedSpecies.id)}
                  className={`px-5 py-2.5 rounded-full text-sm font-black transition ${
                    discoveredIds.has(selectedSpecies.id)
                      ? 'bg-emerald-400 text-[#053047]'
                      : 'bg-parks-gold text-[#053047] hover:bg-white'
                  }`}
                >
                  {discoveredIds.has(selectedSpecies.id) ? '✓ 발견 완료됨' : '+ 내 도감에 발견 체크'}
                </button>
              </div>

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
    </div>
  )
}

export default MarineDexPage
