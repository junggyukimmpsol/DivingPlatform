import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaAward, FaBookOpen, FaCheckCircle, FaFish, FaGlobeAsia, FaLock } from 'react-icons/fa'
import { useAuth } from '../contexts/AuthContext'
import { MARINE_DEX_SPECIES, MarineSpecies, RARITY_META } from '../data/marineDex'

const MarineDexPage: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [category, setCategory] = useState<'전체' | MarineSpecies['category']>('전체')
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(new Set())
  const [autoMatchedIds, setAutoMatchedIds] = useState<Set<string>>(new Set())
  const [togglingId, setTogglingId] = useState<string | null>(null)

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

  const filtered = useMemo(() => {
    if (category === '전체') return MARINE_DEX_SPECIES
    return MARINE_DEX_SPECIES.filter((s) => s.category === category)
  }, [category])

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
      navigate('/auth')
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
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-3.5 py-1 text-xs font-black text-emerald-200">
              <FaFish />
              MARINE LIFE DEX
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black text-white">
              다이버 해양생물 도감 (24종)
            </h1>
            <p className="mt-2 text-sm text-cyan-100/80">
              바다에서 만난 생물을 체크하거나 로그북·월드맵 사진에 태그하면 내 도감이 자동으로 채워지고 배지가 열립니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/map"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/20 hover:border-parks-gold text-xs sm:text-sm font-bold text-cyan-100 hover:text-parks-gold transition"
            >
              <FaGlobeAsia />월드 다이빙 맵
            </Link>
            <Link
              to="/logbook"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-xs sm:text-sm transition"
            >
              <FaBookOpen />내 로그북 기록
            </Link>
          </div>
        </div>

        {/* Progress & Badges */}
        <section className="rounded-2xl border border-white/15 bg-[#053047] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-parks-gold">
                {user ? `${user.name}님의 도감 수집률` : '로그인하면 내 도감 수집 내역이 저장됩니다'}
              </p>
              <p className="mt-1 text-2xl font-black text-white">
                {discoveredCount} / {MARINE_DEX_SPECIES.length}종 발견 ({progressPct}%)
              </p>
            </div>
            {!user && (
              <Link
                to="/auth"
                className="px-5 py-2.5 rounded-full bg-parks-gold text-[#053047] font-black text-xs self-start sm:self-auto"
              >
                로그인하고 도감 채우기 →
              </Link>
            )}
          </div>
          <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-parks-gold transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {badges.map((badge) => (
              <div
                key={badge.title}
                className={`rounded-xl border p-3.5 flex items-center gap-3 ${
                  badge.unlocked
                    ? 'border-parks-gold/60 bg-parks-gold/10'
                    : 'border-white/10 bg-[#042436] opacity-70'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    badge.unlocked ? 'bg-parks-gold text-[#053047]' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {badge.unlocked ? <FaAward /> : <FaLock size={12} />}
                </div>
                <div>
                  <p className="text-xs font-black text-white">{badge.title}</p>
                  <p className="text-[11px] text-cyan-100/70">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {(['전체', '거북·가오리·상어', '군영·대형어', '산호·마크로'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-black transition ${
                category === cat
                  ? 'bg-parks-gold text-[#053047]'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Species Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((species) => {
            const isDiscovered = discoveredIds.has(species.id)
            const isAuto = autoMatchedIds.has(species.id)
            const rarity = RARITY_META[species.rarity]

            return (
              <article
                key={species.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition ${
                  isDiscovered
                    ? `bg-[#053047] ${rarity.ringClass} shadow-xl`
                    : 'bg-[#042436]/80 border-white/10 opacity-85 hover:opacity-100'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${
                          isDiscovered
                            ? 'bg-white/10 shadow-inner'
                            : 'bg-black/30 grayscale opacity-50'
                        }`}
                      >
                        {species.emoji}
                      </div>
                      <div>
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black ${rarity.badgeClass}`}>
                          {rarity.label}
                        </span>
                        <h2 className="mt-1 text-lg font-black text-white">{species.nameKo}</h2>
                        <p className="text-[11px] text-slate-400">{species.nameEn}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={togglingId === species.id}
                      onClick={() => handleToggleSpecies(species.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-black transition ${
                        isDiscovered
                          ? 'bg-emerald-400 text-[#053047]'
                          : 'bg-white/10 text-slate-200 hover:bg-parks-gold hover:text-[#053047]'
                      }`}
                    >
                      {isDiscovered ? (
                        <span className="inline-flex items-center gap-1">
                          <FaCheckCircle size={11} />발견!
                        </span>
                      ) : (
                        '발견 체크'
                      )}
                    </button>
                  </div>

                  {isAuto && (
                    <p className="mt-2 text-[11px] font-bold text-emerald-300">
                      ✓ 내 로그북·월드맵 사진 기록에서 자동 연동됨
                    </p>
                  )}

                  <p className="mt-3 text-xs text-cyan-50/80 leading-5">{species.tip}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-400">만날 수 있는 Parks 지점</span>
                  <div className="flex flex-wrap gap-1.5">
                    {species.recommendedBranches.map((br) => (
                      <Link
                        key={br.id}
                        to={br.path}
                        className="px-2.5 py-1 rounded-full bg-parks-gold/15 hover:bg-parks-gold text-parks-gold hover:text-[#053047] text-[11px] font-black transition"
                      >
                        {br.nameKo} 예약 →
                      </Link>
                    ))}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </main>
    </div>
  )
}

export default MarineDexPage
