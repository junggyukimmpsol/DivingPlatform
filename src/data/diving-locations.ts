/**
 * 다이빙 지점 데이터
 *
 * 이 파일을 수정하여 지도에 표시되는 위치를 변경할 수 있습니다.
 *
 * 수정 방법:
 * 1. coordinates.lat, lng: 실제 위도/경도 (Google Maps에서 확인 가능)
 * 2. coordinates.x, y: SVG 지도상의 위치 (0-1200, 0-800 범위)
 * 3. color: Tailwind gradient 클래스명
 * 4. detailsRef: LocationsSection의 locations 배열 인덱스 (0부터 시작)
 */

import { DivingLocation, MapConfig } from '../types/map.types'

// 지도 설정 (전체적인 뷰 조정)
export const MAP_CONFIG: MapConfig = {
  viewBox: {
    width: 1200,
    height: 800,
    centerX: 600,
    centerY: 400,
  },
  geoBounds: {
    north: 20, // 북위 20도
    south: -10, // 남위 10도
    east: 125, // 동경 125도
    west: 108, // 동경 108도
  },
  perspective: {
    value: 1500, // perspective 값 (px)
    rotateX: 25, // X축 회전 (도)
    rotateZ: -2, // Z축 회전 (도)
  },
}

// 다이빙 지점 데이터
export const DIVING_LOCATIONS: DivingLocation[] = [
  // 필리핀 - 세부 (Cebu)
  {
    id: 'cebu',
    name: 'Cebu',
    nameKo: '세부',
    coordinates: {
      lat: 10.3157,
      lng: 123.8854,
      x: 820, // SVG X 좌표 (동쪽)
      y: 380, // SVG Y 좌표
    },
    color: 'from-blue-500 to-blue-700',
    icon: 'ph',
    description: '막탄 내 픽드랍 무료 & 한식 점심 제공 프리미엄 보트 다이빙',
    path: '/philippines/cebu',
  },

  // 필리핀 - 보홀 (Bohol)
  {
    id: 'bohol',
    name: 'Bohol',
    nameKo: '보홀',
    coordinates: {
      lat: 9.8500,
      lng: 124.1435,
      x: 860, // SVG X 좌표
      y: 430, // SVG Y 좌표
    },
    color: 'from-purple-500 to-purple-700',
    icon: 'ph',
    description: '알로나 비치 연안 다이빙 및 발리카삭/파밀라칸 아일랜드 보트 다이빙',
    path: '/philippines/bohol',
  },

  // 말레이시아 - 코타키나발루 (Kota Kinabalu)
  {
    id: 'kota-kinabalu',
    name: 'Kota Kinabalu',
    nameKo: '코타키나발루',
    coordinates: {
      lat: 5.9804,
      lng: 116.0735,
      x: 550, // SVG X 좌표 (서남쪽)
      y: 580, // SVG Y 좌표
    },
    color: 'from-emerald-500 to-emerald-700',
    icon: 'my',
    description: '툰쿠 압둘 라만 해상국립공원 다이빙 & 가야섬 레스토랑 중식',
    path: '/malaysia/kota-kinabalu',
  },

  // 인도네시아 - 발리 (Bali)
  {
    id: 'bali',
    name: 'Bali',
    nameKo: '발리',
    coordinates: {
      lat: -8.3405,
      lng: 115.092,
      x: 520, // SVG X 좌표 (최남단)
      y: 750, // SVG Y 좌표
    },
    color: 'from-orange-500 to-orange-700',
    icon: 'id',
    description: '만타 가오리 & 개복치 포인트(Nusa Penida) 포함 발리 전역 다이빙',
    path: '/indonesia/bali',
  },

  // 베트남 - 나트랑 (Nha Trang)
  {
    id: 'nha-trang',
    name: 'Nha Trang',
    nameKo: '나트랑',
    coordinates: {
      lat: 12.2388,
      lng: 109.1967,
      x: 300,
      y: 330,
    },
    color: 'from-red-500 to-red-700',
    icon: 'vn',
    description: '나트랑 시내 무료 픽업과 Dam Bay 또는 Madonna Rock 2회 보트 다이빙',
    path: '/vietnam/nha-trang',
  },

  // 베트남 - 푸꾸옥 (Phu Quoc)
  {
    id: 'phu-quoc',
    name: 'Phu Quoc',
    nameKo: '푸꾸옥',
    coordinates: {
      lat: 10.2899,
      lng: 103.9840,
      x: 230,
      y: 420,
    },
    color: 'from-teal-500 to-cyan-700',
    icon: 'vn',
    description: '안토이 군도 혼똔·혼몽타이·혼감기 섬 보트 다이빙 (오픈 준비 중)',
    path: '/vietnam/phu-quoc',
  },

  // 태국 - 푸켓 (Phuket)
  {
    id: 'phuket',
    name: 'Phuket',
    nameKo: '푸켓',
    coordinates: {
      lat: 7.8804,
      lng: 98.3923,
      x: 120,
      y: 500,
    },
    color: 'from-amber-500 to-orange-700',
    icon: 'th',
    description: '안다만해 라차섬·피피섬 보트 다이빙 & 골프 콤보 연계 (오픈 준비 중)',
    path: '/thailand/phuket',
  },
]
