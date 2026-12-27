import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { GOLF_DESTINATIONS } from '../data/expeditions'

const GolfPage: React.FC = () => {
  const { country, city } = useParams<{ country?: string; city?: string }>()
  const activeDestination =
    country && city
      ? GOLF_DESTINATIONS.find((d) => d.countrySlug === country && d.citySlug === city)
      : undefined

  const displayList = activeDestination ? [activeDestination] : GOLF_DESTINATIONS

  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-20">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <span className="inline-flex rounded-full bg-emerald-400/20 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-emerald-300">
            Diving × Golf Combo
          </span>
          <h1 className="mt-3 text-3xl sm:text-5xl font-black text-white leading-tight">
            {activeDestination
              ? `${activeDestination.nameKo} 다이빙+골프 콤보`
              : '동남아 다이빙+골프 콤보 거점'}
          </h1>
          <p className="mt-4 text-cyan-50/85 max-w-2xl text-base sm:text-lg leading-7">
            기존 직계약 다이빙 인프라와 현지 골프장을 한 번에 묶어, 이동 낭비 없이 바다와 필드를 함께 즐기는 맞춤 콤보 상품입니다.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {displayList.map((dest) => (
            <div
              key={dest.id}
              className="rounded-2xl border border-white/15 bg-[#053047] p-6 sm:p-7 flex flex-col justify-between shadow-xl hover:border-emerald-400/50 transition"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="px-3 py-1 rounded-full bg-emerald-400 text-[#053047] font-black">
                    {dest.status === 'pre_registration' ? '1기 사전 접수' : '2027 하반기 예정'}
                  </span>
                  <span className="text-cyan-100/70 font-bold">{dest.nameEn}</span>
                </div>
                <h2 className="mt-4 text-2xl font-black text-white">{dest.nameKo}</h2>
                <p className="mt-2 text-sm text-cyan-50/80 leading-6">{dest.description}</p>
                <div className="mt-4 rounded-xl bg-[#042436] border border-white/10 p-4">
                  <div className="text-xs text-parks-gold font-black mb-1">추천 콤보 구성</div>
                  <div className="text-sm text-white font-semibold">{dest.comboConcept}</div>
                </div>
                <ul className="mt-4 space-y-1.5 text-sm text-cyan-50/85 list-disc list-inside">
                  {dest.courseHighlights.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap gap-3">
                <Link
                  to="/expeditions/cebu-2027-spring"
                  className="px-5 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm transition"
                >
                  1기 원정대 사전신청 →
                </Link>
                {dest.divingPath && (
                  <Link
                    to={dest.divingPath}
                    className="px-5 py-2.5 rounded-full border border-white/25 hover:border-white text-white font-bold text-sm transition"
                  >
                    현지 다이빙 페이지
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

export default GolfPage
