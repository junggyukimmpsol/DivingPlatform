export type ScubaBranchId =
  | 'cebu'
  | 'bohol'
  | 'kota-kinabalu'
  | 'bali'
  | 'nha-trang'
  | 'phu-quoc'
  | 'phuket'

export type LogbookBranchId = ScubaBranchId | 'other'
export type CommunityBranchFilter = 'all' | ScubaBranchId
export type CommunityCategory = 'buddy' | 'condition' | 'review' | 'qna'

export interface DiveLog {
  id: string
  diveNumber: number | null
  branchId: LogbookBranchId
  diveSite: string
  diveDate: string
  maxDepthM: number | null
  diveTimeMin: number | null
  visibilityM: number | null
  waterTempC: number | null
  suitType: string
  weightKg: number | null
  tankType: string
  buddyOrGuide: string
  marineLife: string
  notes: string
  createdAt: string
  updatedAt: string
}

export interface DiveLogStats {
  totalDives: number
  maxDepthM: number
  totalTimeMin: number
  visitedBranches: number
}

export interface DiveLogInput {
  diveNumber?: number | null
  branchId: LogbookBranchId
  diveSite: string
  diveDate: string
  maxDepthM?: number | null
  diveTimeMin?: number | null
  visibilityM?: number | null
  waterTempC?: number | null
  suitType?: string
  weightKg?: number | null
  tankType?: string
  buddyOrGuide?: string
  marineLife?: string
  notes?: string
}

export interface CommunityPost {
  id: string
  userId: string
  authorName: string
  authorCert: string
  branchId: CommunityBranchFilter
  category: CommunityCategory
  title: string
  content: string
  travelDate: string
  visibilityM: number | null
  waterTempC: number | null
  likeCount: number
  commentCount: number
  likedByMe: boolean
  isMine: boolean
  createdAt: string
}

export interface CommunityComment {
  id: string
  postId: string
  userId: string
  authorName: string
  authorCert: string
  content: string
  isMine: boolean
  createdAt: string
}

export const SCUBA_BRANCH_OPTIONS: Array<{
  id: ScubaBranchId
  nameKo: string
  countryKo: string
  flag: string
  path: string
}> = [
  { id: 'cebu', nameKo: '세부', countryKo: '필리핀', flag: 'ph', path: '/philippines/cebu' },
  { id: 'bohol', nameKo: '보홀', countryKo: '필리핀', flag: 'ph', path: '/philippines/bohol' },
  { id: 'kota-kinabalu', nameKo: '코타키나발루', countryKo: '말레이시아', flag: 'my', path: '/malaysia/kota-kinabalu' },
  { id: 'bali', nameKo: '발리', countryKo: '인도네시아', flag: 'id', path: '/indonesia/bali' },
  { id: 'nha-trang', nameKo: '나트랑', countryKo: '베트남', flag: 'vn', path: '/vietnam/nha-trang' },
  { id: 'phu-quoc', nameKo: '푸꾸옥', countryKo: '베트남', flag: 'vn', path: '/vietnam/phu-quoc' },
  { id: 'phuket', nameKo: '푸켓', countryKo: '태국', flag: 'th', path: '/thailand/phuket' },
]

export const COMMUNITY_CATEGORY_META: Record<
  CommunityCategory,
  { label: string; badgeClass: string; description: string }
> = {
  buddy: {
    label: '동행 모집',
    badgeClass: 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35',
    description: '일정이 맞는 다이버 버디와 함께 펀다이빙·교육을 신청해 보세요.',
  },
  condition: {
    label: '시야·컨디션',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35',
    description: '최근 현지 수온, 시야, 조류 등 생생한 바다 컨디션을 공유합니다.',
  },
  review: {
    label: '포인트 후기',
    badgeClass: 'bg-parks-gold/20 text-parks-gold border border-parks-gold/40',
    description: '다녀온 포인트의 수중 생물, 가이드 팁, 추천 포인트를 남겨 보세요.',
  },
  qna: {
    label: '장비·자격증 Q&A',
    badgeClass: 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/35',
    description: '오픈워터·어드밴스드 교육, 수트·장비, 현지 준비물을 물어보세요.',
  },
}

export const getBranchLabel = (branchId: string): string => {
  if (branchId === 'all') return '전체 지역'
  if (branchId === 'other') return '기타 지역'
  const found = SCUBA_BRANCH_OPTIONS.find((b) => b.id === branchId)
  return found ? found.nameKo : branchId
}
