import React, { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'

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
  customerName: string
  items: ReservationItem[]
}

const formatKrw = (amount: number) => `${Math.round(amount).toLocaleString('ko-KR')}원`
const cancellationStatuses = ['cancel_pending', 'partially_cancelled', 'cancelled']

const reservationStatus = (status: string) => {
  if (status === 'paid') return { label: '결제 완료', className: 'text-emerald-700' }
  if (status === 'cancel_pending') return { label: '환불 처리 중', className: 'text-amber-700' }
  if (status === 'partially_cancelled') return { label: '부분 환불 완료', className: 'text-sky-700' }
  if (status === 'cancelled') return { label: '환불 완료', className: 'text-violet-700' }
  return { label: '결제 확인 대기', className: 'text-amber-700' }
}

const ReservationsPage: React.FC = () => {
  const [paymentId, setPaymentId] = useState('')
  const [email, setEmail] = useState('')
  const [reservation, setReservation] = useState<Reservation | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [isResendingCancellation, setIsResendingCancellation] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setReservation(null)
    setIsLoading(true)

    try {
      const response = await fetch('/api/orders/lookup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ paymentId: paymentId.trim(), email: email.trim() }),
      })
      const data = await response.json() as { order?: Reservation; error?: string }
      if (!response.ok || !data.order) throw new Error(data.error || '예약 내역을 찾을 수 없습니다.')
      setReservation(data.order)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '예약 내역을 조회하지 못했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const resendConfirmationEmail = async () => {
    if (!reservation) return
    setError('')
    setMessage('')
    setIsResending(true)
    try {
      const response = await fetch('/api/orders/confirmation-email', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ paymentId: reservation.paymentId, email: email.trim() }),
      })
      const data = await response.json() as { message?: string; error?: string }
      if (!response.ok) throw new Error(data.error || '확인 메일 발송에 실패했습니다.')
      setMessage(data.message || '예약 확인 메일을 다시 발송했습니다.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '확인 메일 발송에 실패했습니다.')
    } finally {
      setIsResending(false)
    }
  }

  const resendCancellationEmail = async () => {
    if (!reservation) return
    setError('')
    setMessage('')
    setIsResendingCancellation(true)
    try {
      const response = await fetch('/api/orders/cancellation-email', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ paymentId: reservation.paymentId, email: email.trim() }),
      })
      const data = await response.json() as { message?: string; error?: string }
      if (!response.ok) throw new Error(data.error || '환불 안내 메일 발송에 실패했습니다.')
      setMessage(data.message || '환불 안내 메일을 다시 발송했습니다.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '환불 안내 메일 발송에 실패했습니다.')
    } finally {
      setIsResendingCancellation(false)
    }
  }

  return (
    <div className="min-h-screen px-4 pt-28 pb-20 text-slate-900">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl bg-white p-6 shadow-[0_24px_80px_rgba(14,165,233,0.16)] md:p-10">
          <p className="text-sm font-black uppercase tracking-[0.25em] text-cyan-600">Reservation lookup</p>
          <h1 className="mt-3 text-3xl font-black text-[#06334a] md:text-4xl">예약 내역 조회</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            결제 후 화면에 표시된 결제번호와 구매자 이메일을 입력해주세요. 비회원도 조회할 수 있습니다.
          </p>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-600">결제번호</span>
              <input
                required
                value={paymentId}
                onChange={(event) => setPaymentId(event.currentTarget.value)}
                className="w-full rounded-lg border border-sky-100 px-4 py-3 text-sm outline-none focus:border-cyan-500"
                placeholder="parks-..."
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-600">구매자 이메일</span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.currentTarget.value)}
                className="w-full rounded-lg border border-sky-100 px-4 py-3 text-sm outline-none focus:border-cyan-500"
                placeholder="diver@example.com"
              />
            </label>
            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-full bg-[#06334a] px-5 py-3 text-sm font-black text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? '조회 중...' : '예약 내역 조회'}
            </button>
          </form>

          {reservation && (
            <section className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50 p-5">
              {(() => {
                const status = reservationStatus(reservation.status)
                return (
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-lg font-black text-[#06334a]">{reservation.customerName}님의 예약</p>
                      <p className="mt-1 text-xs text-slate-500">결제번호: {reservation.paymentId}</p>
                    </div>
                    <p className={`text-sm font-black ${status.className}`}>{status.label}</p>
                  </div>
                )
              })()}
              <div className="mt-4 space-y-2 text-sm text-slate-700">
                {reservation.items.map((item) => (
                  <div key={`${item.tourDate}-${item.program}`} className="flex flex-col justify-between gap-1 border-t border-emerald-100 pt-2 sm:flex-row">
                    <span>{item.locationName} · {item.program} · {item.tourDate} · {item.guests}명</span>
                    <span className="font-bold">{formatKrw(item.lineTotalKrw)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-t border-emerald-100 pt-3 text-sm font-black text-[#06334a]">
                <span>총 결제금액</span>
                <span>{formatKrw(reservation.totalAmountKrw)}</span>
              </div>
              {reservation.cancelledAmountKrw > 0 && (
                <div className="mt-2 flex justify-between text-sm font-black text-violet-700">
                  <span>누적 환불금액</span>
                  <span>{formatKrw(reservation.cancelledAmountKrw)}</span>
                </div>
              )}
              {reservation.cancelledAt && (
                <p className="mt-2 text-xs text-slate-500">환불 반영 시각: {reservation.cancelledAt}</p>
              )}
              {reservation.status === 'paid' && (
                <button
                  type="button"
                  onClick={resendConfirmationEmail}
                  disabled={isResending}
                  className="mt-4 w-full rounded-full border border-emerald-200 bg-white px-4 py-3 text-sm font-black text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isResending ? '메일 발송 중...' : '예약 확인 메일 다시 받기'}
                </button>
              )}
              {cancellationStatuses.includes(reservation.status) && (
                <button
                  type="button"
                  onClick={resendCancellationEmail}
                  disabled={isResendingCancellation}
                  className="mt-4 w-full rounded-full border border-violet-200 bg-white px-4 py-3 text-sm font-black text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isResendingCancellation ? '메일 발송 중...' : '환불 안내 메일 다시 받기'}
                </button>
              )}
              {message && <p className="mt-3 text-sm font-bold text-emerald-700">{message}</p>}
            </section>
          )}

          <p className="mt-6 text-center text-sm text-slate-500">
            다음 예약부터 자동으로 확인하려면{' '}
            <Link to="/auth" className="font-black text-cyan-700 underline underline-offset-4">로그인 / 회원가입</Link>
            을 이용해주세요.
          </p>
        </div>
      </div>
    </div>
  )
}

export default ReservationsPage
