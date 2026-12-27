import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EXPEDITIONS } from '../data/expeditions'
import { useAuth } from '../contexts/AuthContext'

type SummaryCounts = Record<string, { inquiries: number; guests: number }>

const ExpeditionsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>()
  const { user } = useAuth()
  const selected = slug ? EXPEDITIONS.find((item) => item.slug === slug) : undefined

  const [counts, setCounts] = useState<SummaryCounts>({})
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [guests, setGuests] = useState(1)
  const [divingLevel, setDivingLevel] = useState('none')
  const [golfLevel, setGolfLevel] = useState('beginner')
  const [preferredWindow, setPreferredWindow] = useState('2027년 4~5월 연휴 / 주말 포함 3박 5일')
  const [memo, setMemo] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || '')
      setCustomerEmail((prev) => prev || user.email || '')
      setCustomerPhone((prev) => prev || user.profile?.phone || '')
    }
  }, [user])

  useEffect(() => {
    fetch('/api/expeditions/summary')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { counts?: SummaryCounts } | null) => {
        if (data?.counts) setCounts(data.counts)
      })
      .catch(() => {})
  }, [])

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selected) return
    setSubmitting(true)
    setSubmitMessage(null)
    setSubmitError(null)

    try {
      const response = await fetch('/api/expeditions/inquiries', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          expeditionId: selected.id,
          expeditionTitle: selected.title,
          customerName,
          customerPhone,
          customerEmail,
          guests,
          divingLevel,
          golfLevel,
          preferredWindow,
          memo,
        }),
      })

      const data = (await response.json().catch(() => ({}))) as { message?: string; error?: string }
      if (!response.ok) {
        setSubmitError(data.error || '신청 접수 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
      } else {
        setSubmitMessage(data.message || '사전 신청이 완료되었습니다!')
        setCounts((prev) => {
          const current = prev[selected.id] || { inquiries: 0, guests: 0 }
          return {
            ...prev,
            [selected.id]: {
              inquiries: current.inquiries + 1,
              guests: current.guests + guests,
            },
          }
        })
        setMemo('')
      }
    } catch {
      setSubmitError('네트워크 오류가 발생했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  if (slug && !selected) {
    return (
      <div className="min-h-screen bg-[#022c43] text-white flex flex-col items-center justify-center px-6 pt-28 pb-20">
        <h1 className="text-2xl font-black mb-3">요청하신 원정대 정보를 찾을 수 없습니다</h1>
        <p className="text-cyan-100/75 mb-6">진행 중인 2027 다이빙+골프 원정대 목록을 확인해 주세요.</p>
        <Link
          to="/expeditions"
          className="px-6 py-3 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black transition"
        >
          원정대 전체 보기
        </Link>
      </div>
    )
  }

  const activeCount = selected ? counts[selected.id] : undefined

  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-20">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {selected ? (
          <article className="space-y-8">
            <div>
              <Link to="/expeditions" className="text-sm font-bold text-parks-gold hover:underline">
                ← 전체 원정대 목록으로
              </Link>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="px-3.5 py-1 text-xs font-black rounded-full bg-parks-gold text-[#053047]">
                  {selected.status === 'pre_registration' ? '사전 수요조사 · 얼리버드' : '모집 중'}
                </span>
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-white/10 text-cyan-100">
                  {selected.country} · {selected.city}
                </span>
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-white/10 text-cyan-100">
                  소수정예 정원 {selected.maxSeats}명
                </span>
                {activeCount && activeCount.guests > 0 && (
                  <span className="px-3 py-1 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    현재 사전 관심 {activeCount.guests}명 접수
                  </span>
                )}
              </div>
              <h1 className="mt-3 text-3xl sm:text-4xl font-black text-white leading-tight">
                {selected.title}
              </h1>
              <p className="mt-3 text-cyan-50/85 text-base sm:text-lg">{selected.subtitle}</p>
            </div>

            <section className="grid sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#053047] p-5">
                <div className="text-xs font-bold text-parks-gold">기간</div>
                <div className="mt-1.5 font-black text-white">{selected.durationLabel}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#053047] p-5">
                <div className="text-xs font-bold text-parks-gold">예정 시기</div>
                <div className="mt-1.5 font-black text-white">{selected.targetWindow}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#053047] p-5">
                <div className="text-xs font-bold text-parks-gold">비용 안내</div>
                <div className="mt-1.5 text-sm font-bold text-cyan-100">{selected.priceNotice}</div>
              </div>
            </section>

            <section className="rounded-2xl border border-parks-gold/30 bg-[#053047] p-6 sm:p-7">
              <h2 className="text-xl font-black text-white mb-4">핵심 차별 포인트</h2>
              <ul className="space-y-3 text-cyan-50/90">
                {selected.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-parks-gold text-xs font-black text-[#053047]">
                      ✓
                    </span>
                    <span className="font-medium leading-6">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-black text-white">표준 일정표 (초안)</h2>
              <div className="grid gap-4">
                {selected.itinerary.map((day, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/10 bg-[#053047]/80 p-5"
                  >
                    <div className="text-xs font-black text-parks-gold">{day.dayLabel}</div>
                    <h3 className="mt-1 text-lg font-black text-white">{day.title}</h3>
                    <ul className="mt-3 space-y-1.5 text-sm text-cyan-50/85 list-disc list-inside">
                      {day.activities.map((act, aIdx) => (
                        <li key={aIdx}>{act}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#053047]/80 p-5">
                <h3 className="font-black text-parks-gold mb-3">포함 사항</h3>
                <ul className="space-y-1.5 text-sm text-cyan-50/85 list-disc list-inside">
                  {selected.includes.map((inc, idx) => (
                    <li key={idx}>{inc}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#053047]/80 p-5">
                <h3 className="font-black text-cyan-300 mb-3">불포함 사항</h3>
                <ul className="space-y-1.5 text-sm text-cyan-50/85 list-disc list-inside">
                  {selected.excludes.map((exc, idx) => (
                    <li key={idx}>{exc}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Pre-Registration Inquiry Form */}
            <section
              id="pre-register"
              className="rounded-2xl border-2 border-parks-gold/60 bg-[#042436] p-6 sm:p-8 shadow-2xl"
            >
              <div className="mb-6">
                <span className="inline-flex rounded-full bg-parks-gold/20 px-3 py-1 text-xs font-black text-parks-gold">
                  EARLY BIRD · 사전 알림 신청
                </span>
                <h2 className="mt-2 text-2xl font-black text-white">
                  1기 원정대 사전 신청 및 일정 알림 받기
                </h2>
                <p className="mt-1.5 text-sm text-cyan-100/80">
                  결제 부담 없이 먼저 신청해 두시면, 확정 일정과 실견적(얼리버드 혜택)을 선착순으로 가장 먼저 안내해 드립니다.
                </p>
              </div>

              {submitMessage ? (
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-5 text-emerald-100">
                  <p className="font-black text-emerald-300 text-base">접수가 완료되었습니다!</p>
                  <p className="mt-1 text-sm">{submitMessage}</p>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-cyan-100 mb-1.5">
                        이름 <span className="text-parks-gold">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="홍길동"
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-cyan-100 mb-1.5">
                        연락처 (카카오톡/문자 안내용) <span className="text-parks-gold">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="010-1234-5678"
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-cyan-100 mb-1.5">이메일 (선택)</label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-cyan-100 mb-1.5">참여 희망 인원</label>
                      <select
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full rounded-xl border border-white/15 bg-[#053047] px-4 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n}명
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-cyan-100 mb-1.5">다이빙 자격 수준</label>
                      <select
                        value={divingLevel}
                        onChange={(e) => setDivingLevel(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#053047] px-4 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                      >
                        <option value="none">자격증 없음 (체험다이빙 동승 희망)</option>
                        <option value="ow">오픈워터 (OW)</option>
                        <option value="aow">어드밴스드 (AOW)</option>
                        <option value="rescue_plus">레스큐 / 마스터 이상</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-cyan-100 mb-1.5">골프 경험</label>
                      <select
                        value={golfLevel}
                        onChange={(e) => setGolfLevel(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#053047] px-4 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                      >
                        <option value="none">골프 입문 / 동반 휴양</option>
                        <option value="beginner">초급 (100타 이상)</option>
                        <option value="intermediate">중급 (85~99타)</option>
                        <option value="single">상급 (85타 미만)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-cyan-100 mb-1.5">선호 시기 / 일정</label>
                      <input
                        type="text"
                        value={preferredWindow}
                        onChange={(e) => setPreferredWindow(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-cyan-100 mb-1.5">
                      궁금한 점이나 요청 사항 (선택)
                    </label>
                    <textarea
                      rows={3}
                      value={memo}
                      onChange={(e) => setMemo(e.target.value)}
                      placeholder="예: 1인실 희망, 골프 클럽 렌탈 문의, 지인 2명 함께 신청 등"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                    />
                  </div>

                  {submitError && (
                    <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
                      {submitError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <Link
                      to="/philippines/cebu"
                      className="text-sm font-bold text-cyan-300 hover:text-white transition"
                    >
                      세부 기존 다이빙 상품 먼저 보기 →
                    </Link>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-7 py-3.5 rounded-full bg-parks-gold hover:bg-white disabled:opacity-60 text-[#053047] font-black text-sm shadow-lg transition"
                    >
                      {submitting ? '접수 중...' : '무료 사전 알림 · 얼리버드 신청하기'}
                    </button>
                  </div>
                </form>
              )}
            </section>
          </article>
        ) : (
          <div className="space-y-10">
            <div>
              <span className="inline-flex rounded-full bg-parks-gold/20 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-parks-gold">
                Parks Local Diving × Golf Expeditions
              </span>
              <h1 className="mt-3 text-3xl sm:text-5xl font-black text-white leading-tight">
                2027 다이빙+골프 직접 인솔 원정대
              </h1>
              <p className="mt-4 text-cyan-50/85 max-w-2xl text-base sm:text-lg leading-7">
                펀다이버와 비자격증 초보가 같은 배에서 바다를 즐기고, 다음 날엔 필드 라운딩과 저녁 네트워킹까지 한 번에 경험하는 소수정예 원정대입니다.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {EXPEDITIONS.map((exp) => {
                const stat = counts[exp.id]
                return (
                  <div
                    key={exp.id}
                    className="rounded-2xl border border-white/15 bg-[#053047] p-6 sm:p-7 flex flex-col justify-between shadow-xl hover:border-parks-gold/60 transition"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="px-3 py-1 rounded-full bg-parks-gold text-[#053047] font-black">
                          사전 모집 중
                        </span>
                        <span className="text-cyan-100/75 font-bold">
                          {exp.durationLabel} · 정원 {exp.maxSeats}명
                        </span>
                      </div>
                      <h2 className="mt-4 text-2xl font-black text-white">{exp.title}</h2>
                      <p className="mt-2 text-sm text-cyan-50/80 leading-6">{exp.subtitle}</p>
                      <p className="mt-3 text-xs font-bold text-parks-gold">예정 시기: {exp.targetWindow}</p>
                      {stat && stat.guests > 0 && (
                        <p className="mt-2 text-xs font-bold text-emerald-300">
                          현재 사전 관심 {stat.guests}명 접수
                        </p>
                      )}
                    </div>

                    <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between">
                      <span className="text-xs font-bold text-cyan-200">
                        {exp.country} · {exp.city}
                      </span>
                      <Link
                        to={`/expeditions/${exp.slug}`}
                        className="px-5 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm transition"
                      >
                        일정 · 사전신청 →
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default ExpeditionsPage
