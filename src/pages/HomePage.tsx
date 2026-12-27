import { useLanguage } from '../contexts/LanguageContext'
import { useNavigate } from 'react-router-dom'
import { DIVING_LOCATIONS } from '../data/diving-locations'
import {
  FaBookOpen,
  FaCalendarCheck,
  FaCertificate,
  FaCheckCircle,
  FaClock,
  FaComments,
  FaFileSignature,
  FaMagic,
  FaStar,
  FaShieldAlt,
  FaUsers,
} from 'react-icons/fa'

const HomePage: React.FC = () => {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const trustStats = [
    { value: '2,000+', label: '누적 다이빙 투어', sub: '현지 투어 진행 경험', icon: FaCalendarCheck },
    { value: 'PADI · SSI', label: '공식 다이빙샵', sub: '인증 샵 중심 구성', icon: FaCertificate },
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
      <section className="relative min-h-[92vh] overflow-hidden">
        <img
          src="/assets/ai/kota-kinabalu-ai-reef.jpg"
          alt="Tropical diving ocean"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ocean-dark/35 via-ocean-dark/15 to-[#022c43]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#022c43] to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[92vh] max-w-7xl flex-col justify-end px-4 pb-12 pt-28 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-3xl">
            <p className="mb-4 inline-flex rounded-full border border-white/30 bg-white/20 px-4 py-2 text-sm font-bold text-white shadow-lg backdrop-blur-md">
              Scuba Diving Dedicated Platform
            </p>
            <h1 className="font-display text-5xl font-black leading-tight text-white drop-shadow-2xl md:text-7xl">
              Parks Local Diving
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/90 drop-shadow md:text-xl">
              세부, 보홀, 코타키나발루, 발리, 나트랑, 푸꾸옥, 푸켓의 검증된 현지 다이빙 투어 예약부터 회원 로그북, 지역별 다이버 커뮤니티까지 한곳에서 이용하세요.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-parks-gold/60 bg-[#03283b]/80 px-4 py-2 text-xs font-black text-white shadow-lg backdrop-blur-md sm:text-sm">
                <FaFileSignature className="text-parks-gold" />
                화성시 관광사업등록 업체
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-parks-gold/60 bg-[#03283b]/80 px-4 py-2 text-xs font-black text-white shadow-lg backdrop-blur-md sm:text-sm">
                <FaShieldAlt className="text-parks-gold" />
                SGI서울보증 여행업 보증보험 가입
              </span>
              <button
                type="button"
                onClick={() => navigate('/logbook')}
                className="inline-flex items-center gap-2 rounded-full bg-parks-gold px-5 py-2 text-xs font-black text-[#053047] shadow-lg transition hover:bg-white sm:text-sm"
              >
                <FaBookOpen />
                내 다이빙 로그북
              </button>
              <button
                type="button"
                onClick={() => navigate('/community')}
                className="inline-flex items-center gap-2 rounded-full border border-cyan-300/60 bg-cyan-500/20 px-5 py-2 text-xs font-black text-white shadow-lg backdrop-blur-md transition hover:bg-cyan-400 hover:text-[#053047] sm:text-sm"
              >
                <FaUsers />
                7개 지역 다이버 커뮤니티 →
              </button>
            </div>
          </div>

          <div className="grid max-w-7xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {DIVING_LOCATIONS.map((location, index) => {
              const locT = t.locations.locations[index]
              return (
                <button
                  key={location.id}
                  type="button"
                  onClick={() => navigate(location.path)}
                  className="group flex min-h-[152px] flex-col rounded-xl border border-white/35 bg-white/20 p-4 text-left shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-white/30 hover:shadow-2xl md:rounded-2xl"
                >
                  <div>
                    <div className="mb-3 flex items-center gap-3">
                      <img
                        src={`https://flagcdn.com/w80/${location.icon}.png`}
                        alt={`${location.name} flag`}
                        className="h-10 w-10 rounded-full border-2 border-white/70 object-cover shadow"
                      />
                      <div>
                        <p className="text-xs font-bold text-white/70">{locT.number}</p>
                        <h2 className="font-display text-lg font-black text-white">{locT.name}</h2>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-parks-gold-light">{locT.nameKo}</p>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-white/80">{locT.description}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4 text-xs font-black text-white">
                    <span>상세 보기</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#06334a] transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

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
                  공식 등록 여행업체
                  <span className="block text-parks-gold">보증보험 가입 완료</span>
                </h2>
                <p className="mt-4 max-w-xl text-sm font-semibold leading-7 text-cyan-50/85 md:text-base">
                  Parks Local Diving은 관광사업등록과 여행업 보증보험 가입 내역을 기준으로 예약을 관리합니다.
                  고객님이 더 안심하고 투어를 선택할 수 있도록 주요 증빙 정보를 공개합니다.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="mt-6 rounded-full bg-white px-5 py-3 text-sm font-black text-[#053047] transition hover:bg-parks-gold"
                >
                  증빙 정보 자세히 보기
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

      <section className="bg-[#022c43] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <span className="inline-flex rounded-full bg-parks-gold px-4 py-1.5 text-xs font-black text-[#053047]">
                SCUBA DIVING PLATFORM
              </span>
              <h2 className="mt-3 font-display text-3xl font-black leading-tight md:text-4xl">
                예약부터 로그북·커뮤니티까지,
                <span className="block text-parks-gold">다이버를 위한 전용 플랫폼</span>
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

          <div className="grid md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-parks-gold/35 bg-[#053047] p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-parks-gold text-[#053047]">
                  <FaBookOpen size={18} />
                </div>
                <h3 className="mt-4 text-xl font-black text-white">회원별 디지털 로그북</h3>
                <p className="mt-2 text-sm leading-6 text-cyan-50/80">
                  지점·포인트·최대 수심·수온·시야·웨이트·만난 해양생물을 30초 만에 기록하고 누적 다이빙 통계를 자동 관리하세요.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/logbook')}
                className="mt-6 self-start rounded-full bg-parks-gold px-5 py-2.5 text-xs font-black text-[#053047] transition hover:bg-white"
              >
                내 로그북 열기 →
              </button>
            </div>

            <div className="rounded-2xl border border-cyan-400/35 bg-[#053047] p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400 text-[#053047]">
                  <FaUsers size={18} />
                </div>
                <h3 className="mt-4 text-xl font-black text-white">7개 지점별 다이버 커뮤니티</h3>
                <p className="mt-2 text-sm leading-6 text-cyan-50/80">
                  세부·보홀·코타키나발루·발리·나트랑·푸꾸옥·푸켓별 동행 버디 모집, 시야·수온 리포트, 포인트 후기를 나눌 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/community')}
                className="mt-6 self-start rounded-full bg-cyan-400 px-5 py-2.5 text-xs font-black text-[#053047] transition hover:bg-white"
              >
                지역 커뮤니티 보기 →
              </button>
            </div>

            <div className="rounded-2xl border border-white/15 bg-[#053047] p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-parks-gold">
                  <FaMagic size={18} />
                </div>
                <h3 className="mt-4 text-xl font-black text-white">AI 수중 사진 보정</h3>
                <p className="mt-2 text-sm leading-6 text-cyan-50/80">
                  물속에서 푸르게 찍힌 다이빙 사진을 자연스러운 색감과 선명한 시야로 무료 보정해 드립니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/photo-enhance')}
                className="mt-6 self-start rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white transition hover:border-parks-gold hover:text-parks-gold"
              >
                무료 보정 체험 →
              </button>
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
