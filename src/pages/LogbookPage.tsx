import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaBookOpen,
  FaCompass,
  FaEdit,
  FaFish,
  FaPlus,
  FaRulerVertical,
  FaStopwatch,
  FaTimes,
  FaTrash,
  FaWater,
} from 'react-icons/fa'
import { useAuth } from '../contexts/AuthContext'
import {
  DiveLog,
  DiveLogInput,
  DiveLogStats,
  LogbookBranchId,
  SCUBA_BRANCH_OPTIONS,
  getBranchLabel,
} from '../types/scuba.types'

const todayDateString = () => {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const EMPTY_FORM: DiveLogInput = {
  diveNumber: null,
  branchId: 'cebu',
  diveSite: '',
  diveDate: todayDateString(),
  maxDepthM: 18,
  diveTimeMin: 42,
  visibilityM: 20,
  waterTempC: 28,
  suitType: '3mm 풀수트',
  weightKg: 4,
  tankType: 'Air (일반 공기)',
  buddyOrGuide: '',
  marineLife: '',
  notes: '',
}

const LogbookPage: React.FC = () => {
  const { user, isLoading: authLoading } = useAuth()
  const [logs, setLogs] = useState<DiveLog[]>([])
  const [stats, setStats] = useState<DiveLogStats>({
    totalDives: 0,
    maxDepthM: 0,
    totalTimeMin: 0,
    visitedBranches: 0,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [branchFilter, setBranchFilter] = useState<'all' | LogbookBranchId>('all')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<DiveLogInput>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const fetchLogs = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/logbook', { credentials: 'include' })
      const data = (await response.json().catch(() => ({}))) as {
        logs?: DiveLog[]
        stats?: DiveLogStats
        error?: string
      }
      if (!response.ok) {
        setError(data.error || '로그북을 불러오지 못했습니다.')
      } else {
        setLogs(data.logs || [])
        if (data.stats) setStats(data.stats)
      }
    } catch {
      setError('네트워크 오류로 로그북을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchLogs()
    }
  }, [user])

  const filteredLogs = useMemo(() => {
    if (branchFilter === 'all') return logs
    return logs.filter((item) => item.branchId === branchFilter)
  }, [logs, branchFilter])

  const openCreateModal = () => {
    const nextDiveNumber =
      logs.reduce((max, item) => Math.max(max, item.diveNumber || 0), logs.length) + 1
    setEditingId(null)
    setForm({
      ...EMPTY_FORM,
      diveNumber: nextDiveNumber,
      diveDate: todayDateString(),
      suitType: user?.profile?.preferredSuitSize
        ? `선호 수트 (${user.profile.preferredSuitSize})`
        : '3mm 풀수트',
    })
    setFormError(null)
    setIsModalOpen(true)
  }

  const openEditModal = (log: DiveLog) => {
    setEditingId(log.id)
    setForm({
      diveNumber: log.diveNumber,
      branchId: log.branchId,
      diveSite: log.diveSite,
      diveDate: log.diveDate,
      maxDepthM: log.maxDepthM,
      diveTimeMin: log.diveTimeMin,
      visibilityM: log.visibilityM,
      waterTempC: log.waterTempC,
      suitType: log.suitType,
      weightKg: log.weightKg,
      tankType: log.tankType,
      buddyOrGuide: log.buddyOrGuide,
      marineLife: log.marineLife,
      notes: log.notes,
    })
    setFormError(null)
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.diveSite.trim() || !form.diveDate) {
      setFormError('다이빙 포인트명과 날짜를 입력해 주세요.')
      return
    }
    setSaving(true)
    setFormError(null)

    try {
      const endpoint = editingId ? `/api/logbook/${editingId}` : '/api/logbook'
      const method = editingId ? 'PUT' : 'POST'
      const response = await fetch(endpoint, {
        method,
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = (await response.json().catch(() => ({}))) as {
        logs?: DiveLog[]
        stats?: DiveLogStats
        error?: string
      }
      if (!response.ok) {
        setFormError(data.error || '로그 저장 중 오류가 발생했습니다.')
      } else {
        if (data.logs) setLogs(data.logs)
        if (data.stats) setStats(data.stats)
        setIsModalOpen(false)
      }
    } catch {
      setFormError('네트워크 오류가 발생했습니다. 다시 시도해 주세요.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('이 다이빙 로그를 삭제하시겠습니까?')) return
    try {
      const response = await fetch(`/api/logbook/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      const data = (await response.json().catch(() => ({}))) as {
        logs?: DiveLog[]
        stats?: DiveLogStats
      }
      if (response.ok) {
        if (data.logs) setLogs(data.logs)
        if (data.stats) setStats(data.stats)
      }
    } catch {
      setError('로그 삭제 중 오류가 발생했습니다.')
    }
  }

  const formatHoursAndMins = (totalMinutes: number) => {
    if (!totalMinutes) return '0분'
    const hours = Math.floor(totalMinutes / 60)
    const mins = totalMinutes % 60
    if (hours === 0) return `${mins}분`
    return `${hours}시간 ${mins}분`
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#022c43] text-white pt-28 pb-20 flex items-center justify-center">
        <p className="text-cyan-100/80 font-bold">회원 정보를 확인하는 중...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#022c43] text-slate-100 pt-28 pb-20">
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="rounded-3xl border border-parks-gold/40 bg-[#053047] p-8 sm:p-10 shadow-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-parks-gold/20 px-4 py-1.5 text-xs font-black text-parks-gold">
              <FaBookOpen />
              PARKS DIGITAL DIVE LOGBOOK
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl font-black text-white">
              나만의 스쿠버다이빙 디지털 로그북
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-cyan-50/85 leading-7">
              세부·보홀·코타키나발루·발리·나트랑·푸꾸옥·푸켓에서 경험한 모든 바다를 회원 계정으로 간편하게 기록하고, 최대 수심과 누적 다이빙 시간을 자동으로 관리하세요.
            </p>
            <div className="mt-8 grid sm:grid-cols-3 gap-4 text-left">
              <div className="rounded-2xl bg-[#042436] border border-white/10 p-5">
                <p className="text-xs font-black text-parks-gold">01 · 간편 기록</p>
                <h2 className="mt-1.5 font-black text-white">30초 원터치 로그 입력</h2>
                <p className="mt-2 text-xs text-cyan-100/75 leading-5">
                  지점, 포인트, 최대 수심, 수온, 시야, 웨이트, 만난 해양생물까지 한 화면에 정리됩니다.
                </p>
              </div>
              <div className="rounded-2xl bg-[#042436] border border-white/10 p-5">
                <p className="text-xs font-black text-parks-gold">02 · 자동 통계</p>
                <h2 className="mt-1.5 font-black text-white">누적 로그·수심 대시보드</h2>
                <p className="mt-2 text-xs text-cyan-100/75 leading-5">
                  총 다이빙 횟수, 최대 수심, 누적 수중 시간, 방문한 Parks 지점 수를 자동 집계합니다.
                </p>
              </div>
              <div className="rounded-2xl bg-[#042436] border border-white/10 p-5">
                <p className="text-xs font-black text-parks-gold">03 · 프로필 연동</p>
                <h2 className="mt-1.5 font-black text-white">자격증·장비 사이즈 연동</h2>
                <p className="mt-2 text-xs text-cyan-100/75 leading-5">
                  내 정보에 저장한 자격증·수트 사이즈와 함께 다음 투어 예약 시 바로 활용할 수 있습니다.
                </p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/auth?next=/logbook"
                className="px-7 py-3.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm shadow-lg transition"
              >
                로그인하고 내 로그북 시작하기 →
              </Link>
              <Link
                to="/community"
                className="px-6 py-3.5 rounded-full border border-white/25 hover:border-parks-gold text-white hover:text-parks-gold font-bold text-sm transition"
              >
                지역별 다이버 커뮤니티 둘러보기
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-20">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-parks-gold/20 px-3.5 py-1 text-xs font-black text-parks-gold">
              <FaBookOpen />
              MY DIVE LOGBOOK
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black text-white">
              {user.name}님의 다이빙 로그북
            </h1>
            <p className="mt-2 text-sm text-cyan-100/80">
              {user.profile?.certificationAgency || user.profile?.certificationLevel
                ? `보유 자격: ${[user.profile.certificationAgency, user.profile.certificationLevel].filter(Boolean).join(' ')}`
                : '내 정보에서 다이빙 자격증과 수트 사이즈를 등록하면 더 편하게 관리할 수 있습니다.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/community"
              className="px-4 py-2.5 rounded-full border border-white/20 hover:border-parks-gold text-sm font-bold text-cyan-100 hover:text-parks-gold transition"
            >
              지역 커뮤니티 →
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm shadow-lg transition"
            >
              <FaPlus size={13} />
              새 로그 기록하기
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#053047] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-200">
              <FaBookOpen className="text-parks-gold" />총 기록 로그
            </div>
            <p className="mt-2 text-3xl font-black text-white">{stats.totalDives}회</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#053047] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-200">
              <FaRulerVertical className="text-parks-gold" />최대 수심
            </div>
            <p className="mt-2 text-3xl font-black text-parks-gold">
              {stats.maxDepthM > 0 ? `${stats.maxDepthM}m` : '-'}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#053047] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-200">
              <FaStopwatch className="text-parks-gold" />누적 수중 시간
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-black text-white">
              {formatHoursAndMins(stats.totalTimeMin)}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#053047] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-200">
              <FaCompass className="text-parks-gold" />방문 지점
            </div>
            <p className="mt-2 text-3xl font-black text-cyan-300">{stats.visitedBranches}곳</p>
          </div>
        </section>

        {/* Branch Filter */}
        <section className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setBranchFilter('all')}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-black transition ${
              branchFilter === 'all'
                ? 'bg-parks-gold text-[#053047]'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            전체 ({logs.length})
          </button>
          {SCUBA_BRANCH_OPTIONS.map((branch) => {
            const count = logs.filter((l) => l.branchId === branch.id).length
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => setBranchFilter(branch.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition ${
                  branchFilter === branch.id
                    ? 'bg-parks-gold text-[#053047]'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {branch.nameKo} {count > 0 ? `(${count})` : ''}
              </button>
            )
          })}
          <button
            type="button"
            onClick={() => setBranchFilter('other')}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition ${
              branchFilter === 'other'
                ? 'bg-parks-gold text-[#053047]'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            기타 지역
          </button>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Log List */}
        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-[#053047] p-12 text-center text-cyan-100/75">
            다이빙 로그를 불러오는 중...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/20 bg-[#053047]/60 p-12 text-center">
            <FaWater className="mx-auto text-3xl text-parks-gold/80" />
            <h2 className="mt-4 text-xl font-black text-white">
              {branchFilter === 'all'
                ? '아직 기록된 다이빙 로그가 없습니다'
                : `${getBranchLabel(branchFilter)}에 기록된 로그가 없습니다`}
            </h2>
            <p className="mt-2 text-sm text-cyan-100/75">
              첫 다이빙 로그를 남기면 수심·수온·장비 세팅과 해양생물 기록을 언제든 다시 꺼내볼 수 있습니다.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm shadow-lg transition"
            >
              <FaPlus size={12} />첫 로그 기록하기
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {filteredLogs.map((log) => (
              <article
                key={log.id}
                className="rounded-2xl border border-white/10 bg-[#053047] p-6 shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {log.diveNumber != null && (
                        <span className="px-2.5 py-0.5 rounded-full bg-parks-gold text-[#053047] text-xs font-black">
                          #{log.diveNumber}
                        </span>
                      )}
                      <span className="px-3 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 text-xs font-bold">
                        {getBranchLabel(log.branchId)}
                      </span>
                      <span className="text-xs font-bold text-slate-300">{log.diveDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(log)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-parks-gold transition"
                        aria-label="로그 수정"
                      >
                        <FaEdit size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(log.id)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 transition"
                        aria-label="로그 삭제"
                      >
                        <FaTrash size={13} />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-3 text-xl font-black text-white">{log.diveSite}</h3>

                  <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                    <div className="rounded-xl bg-[#042436] p-2.5">
                      <p className="text-[11px] text-cyan-200/70">최대수심</p>
                      <p className="mt-0.5 text-sm font-black text-white">
                        {log.maxDepthM != null ? `${log.maxDepthM}m` : '-'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#042436] p-2.5">
                      <p className="text-[11px] text-cyan-200/70">다이빙시간</p>
                      <p className="mt-0.5 text-sm font-black text-white">
                        {log.diveTimeMin != null ? `${log.diveTimeMin}분` : '-'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#042436] p-2.5">
                      <p className="text-[11px] text-cyan-200/70">시야</p>
                      <p className="mt-0.5 text-sm font-black text-white">
                        {log.visibilityM != null ? `${log.visibilityM}m` : '-'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#042436] p-2.5">
                      <p className="text-[11px] text-cyan-200/70">수온</p>
                      <p className="mt-0.5 text-sm font-black text-white">
                        {log.waterTempC != null ? `${log.waterTempC}°C` : '-'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-cyan-100/80">
                    {log.suitType && (
                      <span className="rounded-lg bg-white/5 px-2.5 py-1">수트: {log.suitType}</span>
                    )}
                    {log.weightKg != null && (
                      <span className="rounded-lg bg-white/5 px-2.5 py-1">웨이트: {log.weightKg}kg</span>
                    )}
                    {log.tankType && (
                      <span className="rounded-lg bg-white/5 px-2.5 py-1">탱크: {log.tankType}</span>
                    )}
                    {log.buddyOrGuide && (
                      <span className="rounded-lg bg-white/5 px-2.5 py-1">버디/가이드: {log.buddyOrGuide}</span>
                    )}
                  </div>

                  {log.marineLife && (
                    <div className="mt-3 flex items-center gap-2 text-xs font-bold text-emerald-300">
                      <FaFish />
                      <span>{log.marineLife}</span>
                    </div>
                  )}

                  {log.notes && (
                    <p className="mt-3 text-sm text-cyan-50/85 leading-6 whitespace-pre-line">
                      {log.notes}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-parks-gold/40 bg-[#042436] p-6 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="text-xl font-black text-white">
                {editingId ? '다이빙 로그 수정' : '새 다이빙 로그 기록'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-white"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">로그 번호</label>
                  <input
                    type="number"
                    min={1}
                    value={form.diveNumber ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, diveNumber: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">
                    다이빙 지점 <span className="text-parks-gold">*</span>
                  </label>
                  <select
                    value={form.branchId}
                    onChange={(e) => setForm({ ...form, branchId: e.target.value as LogbookBranchId })}
                    className="w-full rounded-xl border border-white/15 bg-[#053047] px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  >
                    {SCUBA_BRANCH_OPTIONS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nameKo} ({b.countryKo})
                      </option>
                    ))}
                    <option value="other">기타 지역</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">
                    다이빙 날짜 <span className="text-parks-gold">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.diveDate}
                    onChange={(e) => setForm({ ...form, diveDate: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1">
                  다이빙 포인트명 <span className="text-parks-gold">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.diveSite}
                  onChange={(e) => setForm({ ...form, diveSite: e.target.value })}
                  placeholder="예: 막탄 힐루뚱안 / 발리카삭 블랙포레스트 / 툴람벤 USAT 리버티"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">최대 수심 (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    value={form.maxDepthM ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, maxDepthM: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">다이빙 시간 (분)</label>
                  <input
                    type="number"
                    min={1}
                    max={300}
                    value={form.diveTimeMin ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, diveTimeMin: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">시야 (m)</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={60}
                    value={form.visibilityM ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, visibilityM: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">수온 (°C)</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={40}
                    value={form.waterTempC ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, waterTempC: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">수트</label>
                  <input
                    type="text"
                    value={form.suitType || ''}
                    onChange={(e) => setForm({ ...form, suitType: e.target.value })}
                    placeholder="3mm 풀수트 / 숏수트"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">웨이트 (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={30}
                    value={form.weightKg ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, weightKg: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">탱크 / 기체</label>
                  <input
                    type="text"
                    value={form.tankType || ''}
                    onChange={(e) => setForm({ ...form, tankType: e.target.value })}
                    placeholder="Air / Nitrox 32%"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">버디 / 가이드</label>
                  <input
                    type="text"
                    value={form.buddyOrGuide || ''}
                    onChange={(e) => setForm({ ...form, buddyOrGuide: e.target.value })}
                    placeholder="함께 입수한 버디나 현지 가이드"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">만난 해양생물</label>
                  <input
                    type="text"
                    value={form.marineLife || ''}
                    onChange={(e) => setForm({ ...form, marineLife: e.target.value })}
                    placeholder="예: 바다거북, 잭피쉬 스쿨링, 니모"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1">메모 / 컨디션 기록</label>
                <textarea
                  rows={3}
                  value={form.notes || ''}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="조류 방향, 중성부력 느낌, 다음 방문 때 참고할 팁 등을 자유롭게 남겨 보세요."
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                />
              </div>

              {formError && (
                <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-200">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-white/20 text-sm font-bold text-slate-300 hover:text-white"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full bg-parks-gold hover:bg-white disabled:opacity-60 text-[#053047] font-black text-sm shadow-lg transition"
                >
                  {saving ? '저장 중...' : editingId ? '수정 완료' : '로그 저장하기'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default LogbookPage
