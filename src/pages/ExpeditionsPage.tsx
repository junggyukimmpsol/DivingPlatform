import React from 'react'
import { Link } from 'react-router-dom'
import { FaBookOpen, FaFlag, FaUsers } from 'react-icons/fa'

const ExpeditionsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-20">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <section className="rounded-3xl border-2 border-parks-gold/50 bg-[#053047] p-8 sm:p-12 text-center shadow-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-parks-gold px-4 py-1.5 text-xs font-black tracking-widest text-[#053047]">
            <FaFlag size={11} />
            OPEN SOON
          </span>
          <h1 className="mt-5 text-3xl sm:text-4xl font-black text-white">
            다이빙 × 골프 원정대
            <span className="block text-parks-gold mt-1">OPEN SOON</span>
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-cyan-50/85 leading-7">
            현지 골프장 제휴 협의가 마무리되는 대로 공식 원정대 일정을 공개할 예정입니다.
            지금은 스쿠버다이빙 7개 지점 투어와 회원 로그북, 지역별 다이버 커뮤니티를 먼저 이용하실 수 있습니다.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/community"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm shadow-lg transition"
            >
              <FaUsers size={13} />지점별 동행·커뮤니티 보기
            </Link>
            <Link
              to="/logbook"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/25 hover:border-parks-gold text-white hover:text-parks-gold font-bold text-sm transition"
            >
              <FaBookOpen size={13} />내 다이빙 로그북
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/15 text-slate-300 hover:text-white font-bold text-sm transition"
            >
              홈으로 돌아가기
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}

export default ExpeditionsPage
