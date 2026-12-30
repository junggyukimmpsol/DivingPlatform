import React, { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { FaArrowRight, FaCheckCircle, FaLock, FaUserPlus } from 'react-icons/fa'
import FormField from '../components/auth/FormField'
import { useAuth } from '../contexts/AuthContext'

const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const mode = searchParams.get('mode') === 'register' ? 'register' : 'login'
  const isRegister = mode === 'register'
  const { user, login, register, resendVerification } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [verificationEmail, setVerificationEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  if (user) return <Navigate to="/profile" replace />

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsSubmitting(true)

    try {
      const formData = new FormData(event.currentTarget)
      const name = String(formData.get('name') || '').trim()
      const email = String(formData.get('email') || '').trim()
      const password = String(formData.get('password') || '')

      if (isRegister && !name) throw new Error('이름(또는 닉네임)을 입력해주세요.')
      if (!email) throw new Error('이메일을 입력해주세요.')
      if (!password) throw new Error('비밀번호를 입력해주세요.')
      if (password.length < 8) throw new Error('비밀번호는 8자 이상이어야 합니다.')

      if (isRegister) {
        const result = await register(formData)
        setVerificationEmail(email)
        setSuccess(result.message || '인증 메일을 보냈습니다. 이메일 인증 후 로그인해주세요.')
      } else {
        await login(email, password)
        navigate('/profile')
      }
    } catch (caught) {
      const emailInput = event.currentTarget.elements.namedItem('email')
      if (emailInput instanceof HTMLInputElement) setVerificationEmail(emailInput.value)
      setError(caught instanceof Error ? caught.message : '처리 중 오류가 발생했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResendVerification = async () => {
    if (!verificationEmail) {
      setError('인증 메일을 받을 이메일을 입력해주세요.')
      return
    }

    setError('')
    setSuccess('')
    setIsResending(true)
    try {
      const message = await resendVerification(verificationEmail)
      setSuccess(message)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '인증 메일 재발송에 실패했습니다.')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="min-h-screen px-4 pt-28 pb-20">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <section className="pt-2 lg:pt-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-parks-gold/40 bg-parks-gold/15 px-4 py-2 text-sm font-black text-parks-gold">
            {isRegister ? <FaUserPlus /> : <FaLock />}
            {isRegister ? '10초 초간단 회원가입' : '다이버 로그인'}
          </div>
          <h1 className="mt-5 text-3xl font-black leading-tight text-white sm:text-4xl md:text-5xl">
            {isRegister
              ? '이름·이메일·비밀번호 3가지만 입력하면 끝!'
              : '로그인하고 내 바다 여권을 열어보세요'}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-200">
            {isRegister
              ? '복잡한 입력 없이 바로 가입해서 스탬프 여권, 해양생물 도감, 다이버 커뮤니티를 이용하실 수 있습니다.'
              : '내 스탬프 여권, 해양생물 도감, 디지털 로그북과 투어 예약 내역을 한 곳에서 확인하세요.'}
          </p>

          <div className="mt-6 grid gap-3 text-sm text-cyan-50/90">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-4">
              <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-300" />
              <span>
                <strong>자격증 사진·수트·핀 사이즈는 나중에!</strong> 투어 예약 전 `내 정보` 메뉴에서 천천히 등록하셔도 됩니다.
              </span>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <FaCheckCircle className="mt-0.5 shrink-0 text-parks-gold" />
              <span>
                비밀번호는 원문 저장 없이 안전하게 암호화되어 보관됩니다.
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/15 bg-slate-900/90 p-6 shadow-2xl shadow-black/40 md:p-8">
          <div className="mb-6 flex rounded-xl border border-white/10 bg-white/5 p-1">
            <Link
              to="/auth"
              className={`flex-1 rounded-lg px-4 py-3 text-center text-sm sm:text-base font-black transition ${
                !isRegister ? 'bg-parks-gold text-ocean-dark shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              로그인
            </Link>
            <Link
              to="/auth?mode=register"
              className={`flex-1 rounded-lg px-4 py-3 text-center text-sm sm:text-base font-black transition ${
                isRegister ? 'bg-parks-gold text-ocean-dark shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              초간단 회원가입
            </Link>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <FormField
                label="이름 (또는 모임 닉네임)"
                name="name"
                required
                placeholder="예: 홍길동 또는 바다사랑"
              />
            )}
            <FormField
              label="이메일"
              name="email"
              type="email"
              required
              placeholder="diver@example.com"
            />
            <FormField
              label="비밀번호"
              name="password"
              type="password"
              required
              placeholder="8자 이상 입력해주세요"
            />

            {isRegister && (
              <p className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-3 text-xs sm:text-sm leading-relaxed text-cyan-100">
                연락처, 다이빙 자격증, 키·몸무게·발 사이즈는 지금 입력하지 않으셔도 됩니다. 가입 후 <strong>내 정보</strong>에서 필요할 때 언제든 추가할 수 있어요.
              </p>
            )}

            {error && (
              <div
                className="rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-3 text-sm leading-6 text-red-100"
                role="alert"
              >
                {error}
              </div>
            )}
            {success && (
              <div
                className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-sm leading-6 text-emerald-100"
                role="status"
              >
                {success}
              </div>
            )}
            {isSubmitting && (
              <div
                className="rounded-xl border border-parks-gold/35 bg-parks-gold/10 px-4 py-3 text-sm font-bold text-parks-gold"
                role="status"
              >
                서버에 요청 중입니다. 잠시만 기다려주세요.
              </div>
            )}
            {(success || error.includes('이메일 인증')) && (
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={isResending}
                className="w-full rounded-xl border border-parks-gold/50 bg-parks-gold/10 px-5 py-3.5 text-sm font-black text-parks-gold transition hover:bg-parks-gold hover:text-ocean-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isResending ? '다시 보내는 중...' : '인증 메일 다시 보내기'}
              </button>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-parks-gold px-5 py-4 text-base font-black text-ocean-dark shadow-lg transition hover:bg-parks-gold-light disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? '처리 중...' : isRegister ? '3가지 입력으로 가입하기' : '로그인'}
              <FaArrowRight />
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}

export default AuthPage
