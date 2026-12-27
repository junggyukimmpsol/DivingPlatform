import React from 'react'
import { Link } from 'react-router-dom'
import { FaBookOpen, FaCompass, FaFlag, FaUsers } from 'react-icons/fa'
import { DIVING_LOCATIONS } from '../data/diving-locations'

const GolfPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-20">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <section className="rounded-3xl border-2 border-parks-gold/50 bg-gradient-to-br from-[#053047] via-[#042436] to-[#022c43] p-8 sm:p-12 text-center shadow-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-parks-gold px-4 py-1.5 text-xs font-black tracking-widest text-[#053047]">
            <FaFlag size={11} />
            OPEN SOON
          </span>
          <h1 className="mt-5 text-3xl sm:text-5xl font-black text-white leading-tight">
            다이빙 × 골프 콤보 서비스
            <span className="block text-parks-gold mt-1">OPEN SOON</span>
          </h1>
          <p className="mt-5 max-w-2xl mx-auto text-sm sm:text-base text-cyan-50/85 leading-7">
            현재 동남아 현지 골프장 파트너사와 직계약 제휴를 협의 중입니다.
            검증된 현지 파트너가 확정되는 대로 다이빙과 라운딩을 한 번에 즐길 수 있는 공식 상품으로 오픈할 예정입니다.
          </p>

          <div className="mt-8 grid sm:grid-cols-3 gap-4 text-left">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-black text-parks-gold">현재 운영 중</p>
              <h2 className="mt-1.5 text-base font-black text-white">7개 지역 스쿠버다이빙</h2>
              <p className="mt-1.5 text-xs text-cyan-100/75 leading-5">
                세부·보홀·코타키나발루·발리·나트랑·푸꾸옥·푸켓 직계약 투어를 먼저 이용하실 수 있습니다.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-black text-parks-gold">회원 전용 기능</p>
              <h2 className="mt-1.5 text-base font-black text-white">디지털 다이빙 로그북</h2>
              <p className="mt-1.5 text-xs text-cyan-100/75 leading-5">
                다이빙 수심·수온·시야·해양생물을 회원 계정으로 간편하게 기록하고 누적 통계를 관리하세요.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-black text-parks-gold">지역별 소통</p>
              <h2 className="mt-1.5 text-base font-black text-white">다이버 커뮤니티</h2>
              <p className="mt-1.5 text-xs text-cyan-100/75 leading-5">
                7개 지점별 동행 버디 모집, 현지 시야·수온 리포트, 포인트 후기를 공유할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              to="/logbook"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm shadow-lg transition"
            >
              <FaBookOpen size={13} />내 다이빙 로그북 보기
            </Link>
            <Link
              to="/community"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/25 hover:border-parks-gold text-white hover:text-parks-gold font-bold text-sm transition"
            >
              <FaUsers size={13} />지역별 커뮤니티 가기
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#053047] p-6 sm:p-7">
          <div className="flex items-center gap-2 text-xs font-black text-parks-gold">
            <FaCompass />
            NOW OPEN · 7 SCUBA DIVING BRANCHES
          </div>
          <h2 className="mt-2 text-xl font-black text-white">지금 바로 예약 가능한 스쿠버다이빙 지점</h2>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DIVING_LOCATIONS.map((loc) => (
              <Link
                key={loc.id}
                to={loc.path}
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#042436] px-3.5 py-3 text-sm font-bold text-white hover:border-parks-gold hover:text-parks-gold transition"
              >
                <img
                  src={`https://flagcdn.com/w40/${loc.icon}.png`}
                  alt={loc.name}
                  className="h-5 w-5 rounded-full object-cover"
                />
                <span>{loc.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default GolfPage
