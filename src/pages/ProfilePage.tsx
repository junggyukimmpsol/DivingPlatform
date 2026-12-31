import React, { FormEvent, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { FaCertificate, FaCheckCircle, FaClipboardList, FaClock, FaRulerVertical, FaSave, FaSignOutAlt, FaWeight } from 'react-icons/fa'
import FormField from '../components/auth/FormField'
import { useAuth } from '../contexts/AuthContext'
import { compressImageForUpload } from '../utils/imageResize'

type ReservationItem = {
  locationName: string
  program: string
  tourDate: string
  guests: number
  lineTotalKrw: number
}

type Reservation = {
  paymentId: string
  status: string
  totalAmountKrw: number
  cancelledAmountKrw: number
  cancelledAt: string | null
  createdAt: string
  paidAt: string | null
  items: ReservationItem[]
}

const formatKrw = (amount: number) => `${Math.round(amount).toLocaleString('ko-KR')}원`

const reservationStatus = (status: string) => {
  if (status === 'paid') return { label: '결제 완료', className: 'text-emerald-300', icon: FaCheckCircle }
  if (status === 'cancel_pending') return { label: '환불 처리 중', className: 'text-amber-300', icon: FaClock }
  if (status === 'partially_cancelled') return { label: '부분 환불 완료', className: 'text-sky-300', icon: FaCheckCircle }
  if (status === 'cancelled') return { label: '환불 완료', className: 'text-violet-300', icon: FaCheckCircle }
  if (status === 'pending') return { label: '결제 확인 대기', className: 'text-amber-300', icon: FaClock }
  return { label: status, className: 'text-slate-300', icon: FaClock }
}

const ProfilePage: React.FC = () => {
  const { user, isLoading, updateProfile, logout } = useAuth()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [reservationsLoading, setReservationsLoading] = useState(true)
  const [reservationsError, setReservationsError] = useState('')

  React.useEffect(() => {
    let active = true
    if (!user) {
      setReservations([])
      setReservationsLoading(false)
      return () => {
        active = false
      }
    }

    setReservationsLoading(true)
    setReservationsError('')
    fetch('/api/orders/history', { credentials: 'include' })
      .then(async (response) => {
        const data = await response.json() as { orders?: Reservation[]; error?: string }
        if (!response.ok) throw new Error(data.error || '예약 내역을 불러오지 못했습니다.')
        if (active) setReservations(data.orders || [])
      })
      .catch((caught) => {
        if (active) setReservationsError(caught instanceof Error ? caught.message : '예약 내역을 불러오지 못했습니다.')
      })
      .finally(() => {
        if (active) setReservationsLoading(false)
      })

    return () => {
      active = false
    }
  }, [user])

  if (isLoading) {
    return <div className="min-h-screen px-4 pt-32 text-center text-slate-300">불러오는 중...</div>
  }

  if (!user) return <Navigate to="/auth" replace />

  const profile = user.profile

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsSubmitting(true)

    try {
      const formData = new FormData(event.currentTarget)
      const image = formData.get('certificationImage')
      if (image instanceof File && image.size > 0) {
        const compressed = await compressImageForUpload(image, {
          maxEdge: 1600,
          maxBytes: 1.5 * 1024 * 1024,
          fallbackMaxBytes: 5 * 1024 * 1024,
        })
        formData.set('certificationImage', compressed.file)
      }

      await updateProfile(formData)
      setSuccess('다이빙 정보가 저장되었습니다.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '저장 중 오류가 발생했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen px-4 pt-28 pb-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-parks-gold">Diver profile</p>
            <h1 className="mt-3 text-4xl font-black text-white md:text-5xl">내 다이빙 정보</h1>
            <p className="mt-3 text-slate-300">
              {user.name}님 환영합니다! 자격증과 장비 사이즈는 투어 예약 전에 천천히 입력해 두셔도 됩니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/map"
              className="inline-flex items-center justify-center rounded-lg bg-cyan-400 px-4 py-3 text-sm font-black text-[#053047] transition hover:bg-white"
            >
              다이빙 도장깨기 가기 →
            </Link>
            <Link
              to="/dex"
              className="inline-flex items-center justify-center rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-sm font-black text-emerald-200 transition hover:bg-emerald-400 hover:text-[#053047]"
            >
              해양생물 도감
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-slate-200 transition hover:border-parks-gold/50 hover:text-parks-gold"
            >
              <FaSignOutAlt />
              로그아웃
            </button>
          </div>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-white/5 p-5">
            <FaCertificate className="mb-3 text-2xl text-parks-gold" />
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Certification</p>
            <p className="mt-2 text-lg font-black text-white">{profile.certificationLevel || '미입력'}</p>
            <p className="text-sm text-slate-400">{profile.certificationAgency || '발급 단체 미입력'}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-5">
            <FaRulerVertical className="mb-3 text-2xl text-ocean-teal" />
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Body</p>
            <p className="mt-2 text-lg font-black text-white">{profile.heightCm || '-'} cm</p>
            <p className="text-sm text-slate-400">렌탈 수트 참고</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-5">
            <FaWeight className="mb-3 text-2xl text-ocean-cyan" />
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Gear</p>
            <p className="mt-2 text-lg font-black text-white">{profile.footSizeMm || '-'} mm</p>
            <p className="text-sm text-slate-400">부츠/핀 사이즈 참고</p>
          </div>
        </div>

        <section className="mb-8 rounded-lg border border-white/10 bg-slate-900/80 p-5 md:p-8">
          <div className="flex items-center gap-3">
            <FaClipboardList className="text-2xl text-parks-gold" />
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Reservations</p>
              <h2 className="mt-1 text-2xl font-black text-white">예약 내역</h2>
            </div>
          </div>

          {reservationsLoading && <p className="mt-5 text-sm text-slate-400">예약 내역을 불러오는 중...</p>}
          {!reservationsLoading && reservationsError && (
            <p className="mt-5 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{reservationsError}</p>
          )}
          {!reservationsLoading && !reservationsError && reservations.length === 0 && (
            <p className="mt-5 rounded-lg border border-dashed border-white/10 px-4 py-5 text-sm text-slate-400">
              아직 로그인 계정으로 결제한 예약이 없습니다. 비회원 결제는 결제번호와 이메일로 예약을 확인할 수 있습니다.
            </p>
          )}
          <div className="mt-5 space-y-4">
            {reservations.map((reservation) => {
              const status = reservationStatus(reservation.status)
              const StatusIcon = status.icon
              return (
                <article key={reservation.paymentId} className="rounded-lg border border-white/10 bg-white/5 p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-sm font-black text-white">{reservation.items[0]?.program || 'Parks Local Diving 투어'}</p>
                      <p className="mt-1 text-xs text-slate-400">결제번호: {reservation.paymentId}</p>
                    </div>
                    <p className={`inline-flex items-center gap-2 text-sm font-black ${status.className}`}>
                      <StatusIcon />
                      {status.label}
                    </p>
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-slate-300">
                    {reservation.items.map((item) => (
                      <div key={`${reservation.paymentId}-${item.tourDate}-${item.program}`} className="flex flex-col justify-between gap-1 border-t border-white/10 pt-2 sm:flex-row">
                        <span>{item.locationName} · {item.tourDate} · {item.guests}명</span>
                        <span className="font-bold text-white">{formatKrw(item.lineTotalKrw)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-between border-t border-white/10 pt-3 text-sm">
                    <span className="text-slate-400">총 결제금액</span>
                    <span className="font-black text-parks-gold">{formatKrw(reservation.totalAmountKrw)}</span>
                  </div>
                  {reservation.cancelledAmountKrw > 0 && (
                    <div className="mt-2 flex justify-between text-sm">
                      <span className="text-slate-400">누적 환불금액</span>
                      <span className="font-black text-violet-300">{formatKrw(reservation.cancelledAmountKrw)}</span>
                    </div>
                  )}
                  {reservation.cancelledAt && (
                    <p className="mt-2 text-xs text-slate-500">환불 반영 시각: {reservation.cancelledAt}</p>
                  )}
                </article>
              )
            })}
          </div>
        </section>

        <form className="rounded-lg border border-white/10 bg-slate-900/80 p-5 md:p-8" onSubmit={handleSubmit}>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="연락처" name="phone" defaultValue={profile.phone} />
            <FormField label="자격증 발급 단체" name="certificationAgency" defaultValue={profile.certificationAgency} />
            <FormField label="자격증 레벨" name="certificationLevel" defaultValue={profile.certificationLevel} />
            <FormField label="선호 수트 사이즈" name="preferredSuitSize" defaultValue={profile.preferredSuitSize} />
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <FormField label="키(cm)" name="heightCm" type="number" min="100" max="230" step="0.1" defaultValue={profile.heightCm} />
            <FormField label="몸무게(kg)" name="weightKg" type="number" min="30" max="200" step="0.1" defaultValue={profile.weightKg} />
            <FormField label="발 사이즈(mm)" name="footSizeMm" type="number" min="180" max="330" step="1" defaultValue={profile.footSizeMm} />
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-[1fr_0.8fr]">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-200">자격증 사진 교체</span>
              <input
                name="certificationImage"
                type="file"
                accept="image/*"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-md file:border-0 file:bg-parks-gold file:px-3 file:py-2 file:text-sm file:font-bold file:text-ocean-dark"
              />
              <span className="mt-2 block text-xs text-slate-400">고화질 스마트폰 사진도 업로드 전 자동으로 용량이 최적화됩니다.</span>
            </label>
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-bold text-slate-200">현재 자격증</p>
              {profile.hasCertificationImage ? (
                <Link
                  to="/api/profile/certificate"
                  target="_blank"
                  className="mt-2 inline-flex text-sm font-bold text-parks-gold hover:text-parks-gold-light"
                >
                  등록된 이미지 보기
                </Link>
              ) : (
                <p className="mt-2 text-sm text-slate-400">아직 등록된 이미지가 없습니다.</p>
              )}
            </div>
          </div>

          <label className="mt-5 block">
            <span className="mb-2 block text-sm font-bold text-slate-200">메모</span>
            <textarea
              name="memo"
              rows={4}
              defaultValue={profile.memo}
              className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-parks-gold/70 focus:bg-white/10"
            />
          </label>

          {error && <div className="mt-5 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>}
          {success && <div className="mt-5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{success}</div>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-parks-gold px-5 py-4 text-sm font-black text-ocean-dark transition hover:bg-parks-gold-light disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
          >
            <FaSave />
            {isSubmitting ? '저장 중...' : '정보 저장'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ProfilePage
