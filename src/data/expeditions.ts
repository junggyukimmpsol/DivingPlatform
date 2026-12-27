import { ExpeditionItem, GolfDestination } from '../types/center.types'

export const EXPEDITIONS: ExpeditionItem[] = [
  {
    id: 'exp-cebu-2027-spring',
    slug: 'cebu-2027-spring',
    title: '2027 상반기 1기 세부 다이빙+골프 원정대',
    subtitle: '오전엔 에메랄드빛 바다, 다음 날엔 필드 라운딩 — 대표 직접 인솔 소수정예 8명',
    country: '필리핀',
    city: '세부 (막탄)',
    centerId: 'cebu',
    activityType: 'expedition',
    durationLabel: '3박 5일 (연차 1~2일 활용)',
    targetWindow: '2027년 4~5월 (사전 수요조사 중)',
    maxSeats: 8,
    status: 'pre_registration',
    priceNotice: '현지 실견적 확정 후 최종 지상비 공개 (사전 신청자 얼리버드 우선 배정)',
    highlights: [
      '펀다이버(자격증 보유) + 체험다이버(비자격증 초보) 같은 배 동승 가능',
      '직계약 현지 보트 다이빙 + 18홀 골프 라운딩 + 저녁 네트워킹 올인원 동선',
      '주식회사 마린앤그린 대표 직접 인솔 및 AI 수중·필드 스냅 보정본 전원 제공',
    ],
    itinerary: [
      {
        dayLabel: 'Day 0 (목 밤)',
        title: '인천 출발 및 세부 막탄 도착',
        activities: ['막탄 공항 전용 차량 픽업', '리조트 체크인 및 휴식'],
      },
      {
        dayLabel: 'Day 1 (금 · 다이빙 데이)',
        title: '막탄·올랑고 아일랜드 보트 다이빙',
        activities: [
          '08:30~14:30 보트 다이빙 2~3회 (펀다이버/체험다이버 동승, 선상 중식)',
          '16:00~18:00 리조트 휴식 및 마사지',
          '19:00~21:30 웰컴 디너 & 멤버 네트워킹',
        ],
      },
      {
        dayLabel: 'Day 2 (토 · 골프 데이)',
        title: '세부 18홀 라운딩 & 선셋 디너',
        activities: [
          '07:30~13:00 현지 18홀 라운딩 (실력별 조 편성, 카트·캐디 포함)',
          '14:30~17:30 리조트 풀사이드 자유시간',
          '19:00~21:30 선셋 바비큐 & 수중·필드 사진 공유회',
        ],
      },
      {
        dayLabel: 'Day 3 (일 · 하이브리드)',
        title: '선택 액티비티 (다이빙 or 추가 라운딩) 후 귀국',
        activities: [
          '오전 선택 A: 2탱크 추가 다이빙 / 선택 B: 휴양 또는 추가 라운딩',
          '17:00~20:00 페어웰 디너 & 마사지 후 공항 이동 (월 새벽 인천 도착)',
        ],
      },
    ],
    includes: [
      '현지 직계약 보트 다이빙 프로그램 및 선상 중식',
      '18홀 골프 라운딩 (그린피·카트·캐디 기본 구성)',
      '막탄 리조트 3박 (2인 1실 기준, 싱글룸 선택 가능)',
      '전용 차량 공항 픽드랍 및 웰컴·페어웰 디너 2회',
      'AI 수중·필드 사진 보정본 제공',
    ],
    excludes: [
      '왕복 항공권 (개별 발권 또는 추천 항공편 안내)',
      '개인 여행자 보험, 캐디 팁 및 개인 경비',
    ],
  },
  {
    id: 'exp-phuket-2027-autumn',
    slug: 'phuket-2027-autumn',
    title: '2027 하반기 2기 푸켓 다이빙+골프 원정대 (예고)',
    subtitle: '안다만해 시야 최상 시즌 다이빙 + 푸켓 명문 코스 라운딩',
    country: '태국',
    city: '푸켓',
    centerId: 'phuket',
    activityType: 'expedition',
    durationLabel: '4박 6일',
    targetWindow: '2027년 10~11월 (오픈 알림 접수 중)',
    maxSeats: 10,
    status: 'pre_registration',
    priceNotice: '1기 종료 후 상세 일정 및 지상비 공개 예정',
    highlights: [
      '라차섬·피피섬 보트 다이빙과 푸켓 대표 18홀 코스 연계',
      '1기 참가자 우선 신청 혜택 및 커뮤니티 재참여 할인 예정',
    ],
    itinerary: [
      {
        dayLabel: 'Day 1~2',
        title: '안다만해 보트 다이빙 데이',
        activities: ['라차섬/피피섬 보트 다이빙', '웰컴 디너 네트워킹'],
      },
      {
        dayLabel: 'Day 3~4',
        title: '푸켓 골프 라운딩 & 리조트 휴양',
        activities: ['푸켓 18홀 라운딩', '선셋 디너 및 페어웰 일정'],
      },
    ],
    includes: ['다이빙 프로그램', '18홀 라운딩', '리조트 숙박 및 전용 차량'],
    excludes: ['왕복 항공권', '개인 경비 및 여행자 보험'],
  },
]

export const GOLF_DESTINATIONS: GolfDestination[] = [
  {
    id: 'golf-cebu',
    countrySlug: 'philippines',
    citySlug: 'cebu',
    nameKo: '필리핀 세부 (막탄)',
    nameEn: 'Cebu, Philippines',
    divingPath: '/philippines/cebu',
    description:
      '인천에서 4.5시간 직항으로 접근성이 뛰어나며, 막탄 다이빙 거점과 골프장 이동 동선이 짧아 3박 5일 다이빙+골프 콤보에 가장 적합합니다.',
    courseHighlights: [
      '막탄 공항·리조트에서 30~60분 내 접근 가능한 코스 연계',
      '오전 다이빙 후 다음 날 오전 티오프 구성으로 체력 부담 최소화',
      '직계약 다이빙 샵 + 전용 차량 일괄 배차',
    ],
    comboConcept: '보트 다이빙 1~2일 + 18홀 라운딩 1~2회 (단독 팀/원정대 모두 가능)',
    status: 'pre_registration',
  },
  {
    id: 'golf-phuket',
    countrySlug: 'thailand',
    citySlug: 'phuket',
    nameKo: '태국 푸켓',
    nameEn: 'Phuket, Thailand',
    divingPath: '/thailand/phuket',
    description:
      '동남아 최상급 리조트·골프 인프라와 안다만해 다이빙을 함께 즐길 수 있는 프리미엄 콤보 거점입니다.',
    courseHighlights: [
      '푸켓 대표 18홀 명문 코스 연계 가능',
      '4박 6일 이상 휴양·다이빙·골프 복합 일정에 최적화',
    ],
    comboConcept: '안다만해 보트 다이빙 + 푸켓 18홀 라운딩 콤보 (2027 하반기 오픈 예정)',
    status: 'coming_soon',
  },
]
