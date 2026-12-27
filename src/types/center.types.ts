/**
 * 센터 및 액티비티(다이빙·골프·원정대) 데이터 타입 정의
 */

export type CenterId = 'cebu' | 'bohol' | 'kota-kinabalu' | 'bali' | 'nha-trang' | 'phu-quoc' | 'phuket'

export type UpcomingCenterId = never

export type AllCenterId = CenterId | UpcomingCenterId

export type ActivityType = 'diving' | 'golf' | 'combo' | 'expedition'

export type ExpeditionStatus = 'pre_registration' | 'open' | 'sold_out' | 'completed'

export interface ExpeditionItineraryDay {
  dayLabel: string
  title: string
  activities: string[]
}

export interface ExpeditionItem {
  id: string
  slug: string
  title: string
  subtitle: string
  country: string
  city: string
  centerId: AllCenterId
  activityType: ActivityType
  durationLabel: string
  targetWindow: string
  maxSeats: number
  status: ExpeditionStatus
  priceNotice: string
  highlights: string[]
  itinerary: ExpeditionItineraryDay[]
  includes: string[]
  excludes: string[]
}

export interface GolfDestination {
  id: string
  countrySlug: string
  citySlug: string
  nameKo: string
  nameEn: string
  divingPath?: string
  description: string
  courseHighlights: string[]
  comboConcept: string
  status: 'pre_registration' | 'coming_soon'
}
