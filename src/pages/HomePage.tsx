import React, { useState } from 'react'
import { useLanguage } from '../contexts/LanguageContext'
import { useNavigate } from 'react-router-dom'
import { DIVING_LOCATIONS } from '../data/diving-locations'
import {
  FaArrowRight,
  FaBookOpen,
  FaCalendarCheck,
  FaCertificate,
  FaCheckCircle,
  FaClock,
  FaComments,
  FaFileSignature,
  FaFish,
  FaGlobeAsia,
  FaMagic,
  FaSearch,
  FaStar,
  FaShieldAlt,
  FaUsers,
} from 'react-icons/fa'

const HomePage: React.FC = () => {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [quickBranchPath, setQuickBranchPath] = useState(DIVING_LOCATIONS[0].path)
  const [quickExperience, setQuickExperience] = useState<'trial' | 'fun' | 'license'>('fun')

  const handleQuickFind = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(`${quickBranchPath}?tab=tours&level=${quickExperience}`)
  }

  const trustStats = [
    { value: '2,000+', label: '누적 다이빙 투어', sub: '현지 투어 진행 경험', icon: FaCalendarCheck },
    { value: 'PADI · SSI', label: '공식 다이빙샵', sub: '인증 샵 직계약 구성', icon: FaCertificate },
    { value: '1,000+', label: '실제 고객 후기', sub: '네이버/현지 후기 기반', icon: FaComments },
    { value: '4.9', label: '고객 만족 별점', sub: '친절한 현지 케어', icon: FaStar },
  ]
  const whyItems = [
    {
      icon: FaCheckCircle,
      title: '올 인클루시브 투어',
      description: '장비 렌탈, 픽드랍, 다이빙, 점심 식사, 환경세, 입장료, 수중 사진/영상 촬영까지 투어에 필요한 항목을 한 번에 준비합니다.',
    },
    {
      icon: FaClock,
      title: '1회 다이빙 최소 35분 이상',
      description: '사진만 찍고 끝나는 체험이 아니라 교육부터 입수, 수중 적응, 포인트 이동까지 실제 다이빙 투어 흐름으로 진행합니다.',
    },
    {
      icon: FaUsers,
      title: '경험 많은 현지 가이드',
      description: '현지 바다 컨디션과 포인트를 잘 아는 가이드가 당일 기상과 안전 상황에 맞춰 투어를 운영합니다.',
    },
    {
      icon: FaCertificate,
      title: 'PADI · SSI 공식 다이빙샵 구성',
      description: 'PADI와 SSI 공식 다이빙샵을 중심으로 투어를 구성해 초보 체험다이빙부터 펀다이빙까지 더 안전하게 맡길 수 있습니다.',
    },
  ]
  const includedItems = [
    { number: '01', label: '한국어 메뉴얼/영상 제공', text: '처음이어도 호흡법, 수신호, 입수 흐름을 한국어 안내 자료로 먼저 확인할 수 있습니다.' },
    { number: '02', label: '장비 사이즈·자격증 원클릭 예약', text: '키, 몸무게, 발사이즈, 자격증 정보를 한 번만 등록하면 다음 예약부터 반복 제출 없이 사용할 수 있습니다.' },
    { number: '03', label: 'PADI · SSI 공식 다이빙샵 구성', text: '공식 등록된 다이빙샵과 강사, 가이드 중심으로 투어를 구성해 더 안전하게 믿고 맡길 수 있습니다.' },
    { number: '04', label: 'Parks 통합 포인트', text: '투어 후 적립되는 포인트를 다른 Parks 지점 예약에도 사용할 수 있도록 준비 중입니다.' },
  ]
  const assuranceItems = [
    {
      icon: FaFileSignature,
      title: '관광사업등록 완료',
      value: '제2026-000002호',
      text: '화성시 등록 국내외여행업 업체',
    },
    {
      icon: FaShieldAlt,
      title: '여행업 보증보험 가입',
      value: 'SGI서울보증',
      text: '다이렉트인허가보증보험 가입',
    },
    {
      icon: FaCheckCircle,
      title: '영업보증금 3천만원',
      value: '30,000,000원',
      text: '여행업자 영업보증금 보증',
    },
  ]

  return (
    <div className="pb-20">
      <section className="relative min-h-[94vh] overflow-hidden">
        <img
          src="/assets/ai/kota-kinabalu-ai-reef.jpg"
          alt="Tropical diving ocean"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ocean-dark/55 via-ocean-dark/30 to-[#022c43]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#022c43] to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[94vh] max-w-7xl flex-col justify-end px-4 pb-12 pt-28 sm:px-6 lg:px-8">
          <div className="mb-7 max-w-4xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-parks-gold/60 bg-[#03283b]/85 px-3.5 py-1.5 text-xs font-black text-white shadow-lg backdrop-blur-md">
                <FaFileSignature className="text-parks-gold" />
                화성시 관광사업등록 제2026-000002호
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-parks-gold/60 bg-[#03283b]/85 px-3.5 py-1.5 text-xs font-black text-white shadow-lg backdrop-blur-md">
                <FaShieldAlt className="text-parks-gold" />
                SGI서울보증 3천만원 보증보험
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/50 bg-[#03283b]/80 px-3.5 py-1.5 text-xs font-black text-cyan-200 shadow-lg backdrop-blur-md">
                <FaCertificate className="text-cyan-300" />
                PADI · SSI 공식 샵 직계약
              </span>
            </div>

            <h1 className="font-display text-4xl font-black leading-tight text-white drop-shadow-2xl sm:text-5xl md:text-7xl">
              매일 들르는 바다,
              <span className="block text-parks-gold">Parks Local Diving</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/95 drop-shadow md:text-xl md:leading-8">
              스탬프 여권으로 다녀온 바다를 10초 만에 기록하고, 실제 수중사진 해양생물 도감을 채우며, 검증된 동남아 7개 직계약 지점을 30초 만에 예약하세요.
            </p>
          </div>

          {/* 30-Second Quick Dive Booking Finder */}
          <form
            onSubmit={handleQuickFind}
            className="mb-8 rounded-2xl border border-parks-gold/50 bg-[#042436]/95 p-4 shadow-2xl backdrop-blur-xl sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-parks-gold">
                <FaSearch />
                30초 빠른 다이빙 투어 찾기
              </p>
              <span className="text-[11px] font-bold text-cyan-100/80">
                현지 공식 샵 직계약 · 장비/픽업/중식 올인클루시브
              </span>
            </div>
            <div className="grid gap-3 md:grid-cols-[1.2fr_1.2fr_auto]">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-cyan-200">
                  어느 바다로 떠나시나요? (7개 직계약 지점)
                </label>
                <select
                  value={quickBranchPath}
                  onChange={(e) => setQuickBranchPath(e.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-3 text-sm font-bold text-white focus:border-parks-gold focus:outline-none"
                >
                  {DIVING_LOCATIONS.map((loc, index) => (
                    <option key={loc.id} value={loc.path} className="bg-[#042436] text-white">
                      {t.locations.locations[index]?.nameKo || loc.name} ({loc.name})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-cyan-200">
                  다이빙 경험 / 희망 프로그램
                </label>
                <select
                  value={quickExperience}
                  onChange={(e) => setQuickExperience(e.target.value as 'trial' | 'fun' | 'license')}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-3 text-sm font-bold text-white focus:border-parks-gold focus:outline-none"
                >
                  <option value="trial" className="bg-[#042436] text-white">
                    처음이에요 · 체험다이빙 (자격증 불필요)
                  </option>
                  <option value="fun" className="bg-[#042436] text-white">
                    자격증 보유 · 펀다이빙 투어
                  </option>
                  <option value="license" className="bg-[#042436] text-white">
                    자격증 취득 · 오픈워터 / 어드밴스드 교육
                  </option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-parks-gold px-6 py-3 text-sm font-black text-[#053047] shadow-lg transition hover:bg-white md:w-auto"
                >
                  <span>투어 &amp; 가격 보기</span>
                  <FaArrowRight size={13} />
                </button>
              </div>
            </div>
          </form>

          {/* Quick Platform Entry Pills */}
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/map')}
              className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-xs font-black text-[#053047] shadow-lg transition hover:bg-white sm:text-sm"
            >
              <FaGlobeAsia />
              스탬프 여권 · 내 바다 도장깨기
            </button>
            <button
              type="button"
              onClick={() => navigate('/dex')}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/60 bg-emerald-500/20 px-4 py-2 text-xs font-black text-emerald-100 shadow-lg backdrop-blur-md transition hover:bg-emerald-400 hover:text-[#053047] sm:text-sm"
            >
              <FaFish />
              해양생물 도감 24종
            </button>
            <button
              type="button"
              onClick={() => navigate('/logbook')}
              className="inline-flex items-center gap-2 rounded-full border border-parks-gold/60 bg-[#042436]/80 px-4 py-2 text-xs font-black text-parks-gold shadow-lg backdrop-blur-md transition hover:bg-parks-gold hover:text-[#053047] sm:text-sm"
            >
              <FaBookOpen />
              내 다이빙 로그북
            </button>
            <button
              type="button"
              onClick={() => navigate('/community')}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-black text-white shadow-lg backdrop-blur-md transition hover:bg-white hover:text-[#053047] sm:text-sm"
            >
              <FaUsers />
              7개 지점 동행 커뮤니티
            </button>
          </div>

          {/* 7 Official Branch Cards */}
          <div className="grid max-w-7xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {DIVING_LOCATIONS.map((location, index) => {
              const locT = t.locations.locations[index]
              return (
                <button
                  key={location.id}
                  type="button"
                  onClick={() => navigate(location.path)}
                  className="group flex min-h-[148px] flex-col rounded-xl border border-white/30 bg-white/15 p-4 text-left shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-parks-gold/70 hover:bg-white/25 hover:shadow-2xl md:rounded-2xl"
                >
                  <div>
                    <div className="mb-3 flex items-center gap-3">
                      <img
                        src={`https://flagcdn.com/w80/${location.icon}.png`}
                        alt={`${location.name} flag`}
                        className="h-9 w-9 rounded-full border-2 border-white/70 object-cover shadow"
                      />
                      <div>
                        <p className="text-[11px] font-bold text-white/70">{locT.number}</p>
                        <h2 className="font-display text-base font-black text-white sm:text-lg">{locT.name}</h2>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-parks-gold-light">{locT.nameKo}</p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-white/80">{locT.description}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3 text-xs font-black text-white">
                    <span>투어 예약</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#06334a] transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Engagement & Playground Section */}
      <section className="bg-[#022c43] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <span className="inline-flex rounded-full bg-parks-gold px-4 py-1.5 text-xs font-black text-[#053047]">
                DIVER PLAYGROUND · 매일 들르는 다이빙 플랫폼
              </span>
              <h2 className="mt-3 font-display text-3xl font-black leading-tight md:text-4xl">
                예약할 때만 오는 곳이 아닙니다.
                <span className="block text-parks-gold">바다를 기록하고 소통하는 공간</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/golf')}
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-300 hover:border-parks-gold hover:text-white transition"
            >
              <span>다이빙 × 골프 콤보</span>
              <span className="rounded-full bg-parks-gold/20 px-2 py-0.5 text-[10px] font-black text-parks-gold">
                OPEN SOON
              </span>
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-cyan-400/40 bg-[#053047] p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400 text-[#053047]">
                  <FaGlobeAsia size={19} />
                </div>
                <h3 className="mt-4 text-lg font-black text-white">바다 스탬프 여권</h3>
                <p className="mt-2 text-xs leading-6 text-cyan-50/80">
                  세부·보홀·발리 등 12개 바다 포인트에 10초 만에 도장을 찍고, 다음 정기 투어 가고 싶은 바다에 투표하세요.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/map')}
                className="mt-5 self-start rounded-full bg-cyan-400 px-4 py-2 text-xs font-black text-[#053047] transition hover:bg-white"
              >
                스탬프 여권 열기 →
              </button>
            </div>

            <div className="rounded-2xl border border-emerald-400/40 bg-[#053047] p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-[#053047]">
                  <FaFish size={19} />
                </div>
                <h3 className="mt-4 text-lg font-black text-white">해양생물 도감 24종</h3>
                <p className="mt-2 text-xs leading-6 text-cyan-50/80">
                  고래상어·만타·거북이·마크로 24종을 수집하고 다이버 배지를 열어보세요. 로그북·월드맵 사진과 자동 연동됩니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/dex')}
                className="mt-5 self-start rounded-full bg-emerald-400 px-4 py-2 text-xs font-black text-[#053047] transition hover:bg-white"
              >
                도감 채우기 →
              </button>
            </div>

            <div className="rounded-2xl border border-parks-gold/40 bg-[#053047] p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-parks-gold text-[#053047]">
                  <FaBookOpen size={18} />
                </div>
                <h3 className="mt-4 text-lg font-black text-white">회원별 디지털 로그북</h3>
                <p className="mt-2 text-xs leading-6 text-cyan-50/80">
                  포인트·최대 수심·수온·시야·웨이트·만난 생물을 30초 만에 기록하고 누적 다이빙 통계를 자동 관리합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/logbook')}
                className="mt-5 self-start rounded-full bg-parks-gold px-4 py-2 text-xs font-black text-[#053047] transition hover:bg-white"
              >
                로그북 열기 →
              </button>
            </div>

            <div className="rounded-2xl border border-white/20 bg-[#053047] p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-parks-gold">
                  <FaUsers size={18} />
                </div>
                <h3 className="mt-4 text-lg font-black text-white">7개 지점 커뮤니티</h3>
                <p className="mt-2 text-xs leading-6 text-cyan-50/80">
                  지점별 동행 버디 모집, 현지 컨디션 공유, 솔직한 투어 후기, AI 무료 수중사진 보정까지 한 번에 누리세요.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/community')}
                  className="rounded-full bg-white px-4 py-2 text-xs font-black text-[#053047] transition hover:bg-parks-gold"
                >
                  커뮤니티 →
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/photo-enhance')}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 px-3 py-2 text-xs font-bold text-white transition hover:border-parks-gold hover:text-parks-gold"
                >
                  <FaMagic size={11} />
                  AI 보정
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Official Trust & Credentials Section */}
      <section className="bg-white py-10 text-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-[0_24px_80px_rgba(14,165,233,0.16)] md:grid-cols-4">
            {trustStats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <div
                  key={stat.label}
                  className={`flex items-center gap-4 p-6 ${index > 0 ? 'border-t border-sky-100 md:border-l md:border-t-0' : ''}`}
                >
                  <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-cyan-500 text-white shadow-lg">
                    <Icon size={22} />
                  </div>
                  <div>
                    <p className="text-3xl font-black text-cyan-500">{stat.value}</p>
                    <p className="mt-1 font-bold text-slate-700">{stat.label}</p>
                    <p className="text-sm text-slate-500">{stat.sub}</p>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-6 overflow-hidden rounded-2xl border-2 border-parks-gold bg-[#053047] shadow-[0_26px_90px_rgba(3,51,74,0.28)]">
            <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
              <div className="relative p-6 text-white sm:p-8">
                <p className="inline-flex rounded-full bg-parks-gold px-4 py-2 text-xs font-black text-[#053047]">
                  공식 확인 완료
                </p>
                <h2 className="mt-5 text-3xl font-black leading-tight md:text-4xl">
                  믿고 결제할 수 있는
                  <span className="block text-parks-gold">공식 등록 · 보증보험 여행사</span>
                </h2>
                <p className="mt-4 max-w-xl text-sm font-semibold leading-7 text-cyan-50/85 md:text-base">
                  Parks Local Diving은 화성시 정식 관광사업등록과 SGI서울보증 여행업 보증보험 가입 내역을 투명하게 공개하며 모든 예약을 안전하게 관리합니다.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="mt-6 rounded-full bg-white px-5 py-3 text-sm font-black text-[#053047] transition hover:bg-parks-gold"
                >
                  증빙 정보 및 환불 규정 보기
                </button>
              </div>
              <div className="grid border-t border-parks-gold/35 bg-white text-slate-900 md:grid-cols-3 lg:border-l lg:border-t-0">
                {assuranceItems.map((item, index) => {
                  const Icon = item.icon
                  return (
                    <article
                      key={item.title}
                      className={`p-5 sm:p-6 ${index > 0 ? 'border-t border-sky-100 md:border-l md:border-t-0' : ''}`}
                    >
                      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#053047] text-parks-gold">
                        <Icon size={19} />
                      </div>
                      <p className="text-xs font-black text-cyan-600">공식 확인</p>
                      <h3 className="mt-2 text-xl font-black text-[#053047]">{item.title}</h3>
                      <p className="mt-3 text-2xl font-black text-parks-gold-dark">{item.value}</p>
                      <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">{item.text}</p>
                    </article>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#e8fbff] px-4 pb-6 pt-10 text-slate-900 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-2xl bg-gradient-to-br from-[#00b4d8] via-[#00d4a8] to-[#ffe66d] p-[1px] shadow-[0_28px_90px_rgba(0,180,216,0.24)] md:grid-cols-[1.08fr_0.92fr]">
          <div className="relative overflow-hidden rounded-[15px] bg-[#053047] p-7 text-white md:rounded-r-none md:p-10">
            <p className="mb-3 text-sm font-black uppercase tracking-[0.22em] text-parks-gold">
              Parks Local Advantage
            </p>
            <h2 className="max-w-2xl text-3xl font-black leading-tight tracking-normal md:text-5xl">
              투어 포함 핵심
              <span className="block text-[#ffe66d]">Parks만의 예약 경험</span>
            </h2>
            <p className="mt-4 max-w-2xl text-sm font-semibold leading-7 text-cyan-50/85 md:text-base">
              처음 다이빙하는 고객도, 자격증을 가진 다이버도 반복 입력 없이 더 편하게 예약할 수 있도록 필요한 정보를 한 번에 정리합니다.
            </p>
            <div className="mt-6 grid gap-4">
              {includedItems.map((item) => {
                return (
                  <div key={item.label} className="flex gap-4 rounded-xl bg-white p-4 text-[#053047] shadow-[0_16px_42px_rgba(0,0,0,0.18)]">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-[#ffe66d] text-lg font-black text-[#053047]">
                      {item.number}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-[#03283b]">{item.label}</h3>
                      <p className="mt-1 text-sm font-semibold leading-6 text-slate-700">{item.text}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="relative min-h-[260px] overflow-hidden rounded-[15px] md:rounded-l-none">
            <video
              src="/assets/cebu/cebu-intro-video-1.mp4"
              className="absolute inset-0 h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#06334a] via-[#06334a]/25 to-transparent md:from-transparent md:via-transparent" />
          </div>
        </div>
      </section>

      <section className="bg-[#e8fbff] py-16 text-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-3 text-sm font-black uppercase tracking-[0.25em] text-ocean-accent">Why Parks</p>
            <h2 className="font-display text-4xl font-black leading-tight text-[#06334a] md:text-5xl">
              처음이어도 편하게,
              <span className="block text-cyan-600">경험자는 제대로.</span>
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Parks Local Diving은 여행자가 현지에서 가장 많이 헷갈리는 가격, 픽업, 장비, 촬영, 안전 안내를
              한 번에 정리해주는 다이빙 투어 플랫폼입니다.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item) => {
              const Icon = item.icon
              return (
                <article key={item.title} className="rounded-2xl border border-sky-100 bg-white p-6 shadow-[0_18px_50px_rgba(14,165,233,0.12)]">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-cyan-100 text-cyan-700">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-xl font-black text-[#06334a]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#dff9ff] py-16 text-slate-900">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
          <div className="rounded-2xl bg-white p-7 shadow-[0_24px_70px_rgba(14,165,233,0.16)] md:p-9">
            <p className="mb-3 text-sm font-black uppercase tracking-[0.25em] text-ocean-accent">Real Reviews</p>
            <h2 className="font-display text-4xl font-black text-[#06334a]">
              고객이 먼저 말해주는 만족도
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                '처음이라 긴장했는데 교육부터 입수까지 차근차근 알려줘서 금방 적응했어요.',
                '장비가 깔끔했고 사진과 영상까지 남겨줘서 여행 중 가장 기억에 남았습니다.',
                '여러 업체 비교하다 선택했는데 픽업, 식사, 다이빙 진행이 편했습니다.',
                '자격증 있는 친구와 체험다이빙인 제가 같이 즐길 수 있어서 좋았어요.',
              ].map((review) => (
                <div key={review} className="rounded-xl border border-sky-100 bg-cyan-50/70 p-5">
                  <div className="mb-3 text-parks-gold">★★★★★</div>
                  <p className="text-sm leading-7 text-slate-700">{review}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#06334a] p-7 text-white shadow-[0_24px_70px_rgba(3,51,74,0.22)] md:p-9">
            <p className="mb-3 text-sm font-black uppercase tracking-[0.25em] text-parks-gold">Special Benefit</p>
            <h2 className="font-display text-4xl font-black">
              투어 전후 혜택까지 챙겨요.
            </h2>
            <div className="mt-6 space-y-4">
              {[
                ['무료 사진보정 5장', '다이빙 사진을 업로드하면 AI 보정 결과를 받을 수 있습니다.'],
                ['후기 이벤트', '사진 후기 참여 시 지점별 이벤트 혜택을 받을 수 있습니다.'],
                ['동행자 투어', '자격증 보유자와 미보유자가 함께 즐길 수 있는 상품을 운영합니다.'],
              ].map(([title, text]) => (
                <div key={title} className="rounded-xl bg-white/10 p-5">
                  <h3 className="font-black text-parks-gold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75">{text}</p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate('/photo-enhance')}
              className="mt-7 rounded-full bg-parks-gold px-6 py-3 text-sm font-black text-[#06334a] transition hover:bg-white"
            >
              무료 사진보정 체험
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
