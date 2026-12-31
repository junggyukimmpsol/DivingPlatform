type D1Result<T> = {
  results?: T[]
  success: boolean
  meta: unknown
}

type D1PreparedStatement = {
  bind: (...values: unknown[]) => D1PreparedStatement
  first: <T = unknown>() => Promise<T | null>
  run: () => Promise<D1Result<unknown>>
  all: <T = unknown>() => Promise<D1Result<T>>
}

type D1Database = {
  prepare: (query: string) => D1PreparedStatement
}

type R2Bucket = {
  put: (key: string, value: ReadableStream | ArrayBuffer | string, options?: { httpMetadata?: { contentType?: string } }) => Promise<unknown>
  get: (key: string) => Promise<{ body: ReadableStream | null; httpMetadata?: { contentType?: string } } | null>
}

type WorkerExecutionContext = {
  waitUntil: (promise: Promise<unknown>) => void
}

type ScheduledController = {
  cron: string
  scheduledTime: number
}

type Env = {
  DB?: D1Database
  CERT_BUCKET?: R2Bucket
  AUTH_SECRET?: string
  RESEND_API_KEY?: string
  EMAIL_FROM?: string
  ORDER_NOTIFICATION_EMAIL?: string
  PORTONE_STORE_ID?: string
  PORTONE_CHANNEL_KEY?: string
  PORTONE_API_SECRET?: string
  OPENAI_API_KEY?: string
  OPENAI_IMAGE_MODEL?: string
  OPENAI_IMAGE_PROXY_URL?: string
  OPENAI_IMAGE_PROXY_TOKEN?: string
}

type UserRow = {
  id: string
  email: string
  name: string
  password_hash: string
  password_salt: string
  email_verified_at: string | null
  email_verification_token_hash: string | null
  email_verification_expires_at: string | null
}

type ProfileRow = {
  user_id: string
  phone: string | null
  certification_agency: string | null
  certification_level: string | null
  certification_image_key: string | null
  height_cm: number | null
  weight_kg: number | null
  foot_size_mm: number | null
  preferred_suit_size: string | null
  memo: string | null
}

type OrderCartItem = {
  locationId?: string
  locationName?: string
  program?: string
  tourDate?: string
  guests?: number
  unitPriceKrw?: number
}

type OrderCustomer = {
  name?: string
  email?: string
  phone?: string
  certificationAgency?: string
  certificationLevel?: string
  heightCm?: string | number
  weightKg?: string | number
  footSizeMm?: string | number
  preferredSuitSize?: string
  memo?: string
}

type PhotoCouponSubmissionRow = {
  id: string
  coupon_code_id: string | null
  reservation_number: string | null
  buyer_name: string
  phone: string
  email: string
  status: string
}

type PhotoCouponCodeRow = {
  id: string
  code_hash: string
  label: string | null
  max_uses: number
  used_count: number
  used_at: string | null
  used_by_email: string | null
  used_by_phone: string | null
  submission_id: string | null
  expires_at: string | null
}

type PhotoCouponJobRow = {
  id: string
  submission_id: string
  original_image_key: string
  original_file_name: string
  original_mime_type: string
  enhanced_image_key: string | null
  enhanced_mime_type: string | null
  download_token: string
  status: string
  error_message: string | null
}

type PaidOrderCustomer = {
  name: string
  email: string
  phone: string
  certificationAgency?: string
  certificationLevel?: string
  hasCertificationImage?: boolean
  heightCm?: string | number
  weightKg?: string | number
  footSizeMm?: string | number
  preferredSuitSize?: string
  memo?: string
}

type PaidOrderRow = {
  id: string
  payment_id: string
  provider: string
  status: string
  total_amount_krw: number
  customer_name: string
  customer_email: string
  customer_phone: string
  certification_agency: string | null
  certification_level: string | null
  has_certification_image: number
  height_cm: string | null
  weight_kg: string | null
  foot_size_mm: string | null
  preferred_suit_size: string | null
  memo: string | null
  user_id: string | null
  paid_at: string | null
  cancelled_amount_krw: number
  cancelled_at: string | null
  created_at: string
  updated_at: string
}

type PaidOrderItemRow = {
  id: string
  order_id: string
  location_id: string | null
  location_name: string
  program: string
  tour_date: string
  guests: number
  unit_price_krw: number
  line_total_krw: number
}

type EmailDeliveryResult = {
  sent: boolean
  customerSent: boolean
  adminSent: boolean
  error?: string
}

type OrderEmailCopy = {
  subject: string
  title: string
  notice: string
  amountLabel: string
  amount: number
}

type PortOnePaymentCancellation = {
  status?: string
  id?: string
  totalAmount?: number
  reason?: string
  cancelledAt?: string
  requestedAt?: string
}

type PortOnePayment = {
  id?: string
  status?: string
  amount?: { total?: number }
  cancellations?: PortOnePaymentCancellation[]
  cancelledAt?: string
}

const SESSION_COOKIE = 'diving_session'
const SESSION_MAX_AGE = 60 * 60 * 24 * 30
const MAX_CERTIFICATE_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_CERTIFICATE_IMAGE_MB = MAX_CERTIFICATE_IMAGE_BYTES / 1024 / 1024
const EMAIL_VERIFICATION_MAX_AGE_MS = 1000 * 60 * 60 * 24
const PASSWORD_HASH_ITERATIONS = 100000
const FREE_PHOTO_CREDITS = 5
const MAX_ENHANCE_IMAGE_BYTES = 2 * 1024 * 1024
const MAX_ENHANCE_UPLOADS = 5
const DEFAULT_OPENAI_IMAGE_MODEL = 'gpt-image-1'
const DEFAULT_ORDER_NOTIFICATION_EMAIL = 'parkdivers@gmail.com'

const selectOpenAIImageModel = (configuredModel?: string) => {
  const model = configuredModel?.trim()
  if (!model || model.includes('mini')) return DEFAULT_OPENAI_IMAGE_MODEL
  return model
}

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), {
    ...init,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...init.headers,
    },
  })

const extractErrorMessage = (value: unknown, fallback: string) => {
  if (!value) return fallback
  if (typeof value === 'string') return value
  if (typeof value === 'object') {
    const record = value as {
      error?: unknown
      message?: unknown
      detail?: unknown
    }
    if (typeof record.message === 'string') return record.message
    if (typeof record.error === 'string') return record.error
    if (record.error) return extractErrorMessage(record.error, fallback)
    if (record.detail) return extractErrorMessage(record.detail, fallback)
  }
  return fallback
}

const requireBindings = (env: Env) => {
  if (!env.DB || !env.CERT_BUCKET || !env.AUTH_SECRET) {
    return json(
      {
        error:
          'Cloudflare D1/R2/AUTH_SECRET 설정이 필요합니다. README_LOGIN_SETUP.md 안내대로 리소스를 연결해주세요.',
      },
      { status: 503 },
    )
  }

  return null
}

const requireEmailBindings = (env: Env) => {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    return json(
      {
        error:
          '이메일 인증 발송을 위해 RESEND_API_KEY와 EMAIL_FROM 설정이 필요합니다.',
      },
      { status: 503 },
    )
  }

  return null
}

const textEncoder = new TextEncoder()

const toBase64Url = (bytes: ArrayBuffer | Uint8Array) => {
  const source = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let binary = ''
  source.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })

  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const fromBase64Url = (value: string) => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
}

const randomToken = (bytes = 32) => {
  const array = new Uint8Array(bytes)
  crypto.getRandomValues(array)
  return toBase64Url(array)
}

const hashPassword = async (password: string, salt = randomToken(16)) => {
  const key = await crypto.subtle.importKey('raw', textEncoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: textEncoder.encode(salt),
      iterations: PASSWORD_HASH_ITERATIONS,
    },
    key,
    256,
  )

  return { hash: toBase64Url(bits), salt }
}

const verifyPassword = async (password: string, hash: string, salt: string) => {
  const next = await hashPassword(password, salt)
  return next.hash === hash
}

const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(value))
  return toBase64Url(digest)
}

const signSession = async (userId: string, secret: string) => {
  const payload = {
    sub: userId,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  }
  const encodedPayload = toBase64Url(textEncoder.encode(JSON.stringify(payload)))
  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', key, textEncoder.encode(encodedPayload))
  return `${encodedPayload}.${toBase64Url(signature)}`
}

const verifySession = async (token: string | null, secret: string) => {
  if (!token) return null
  const [encodedPayload, encodedSignature] = token.split('.')
  if (!encodedPayload || !encodedSignature) return null

  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', key, textEncoder.encode(encodedPayload))
  if (toBase64Url(signature) !== encodedSignature) return null

  const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(encodedPayload))) as {
    sub?: string
    exp?: number
  }

  if (!payload.sub || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null
  return payload.sub
}

const getCookie = (request: Request, name: string) => {
  const cookie = request.headers.get('cookie') || ''
  return cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.split('=')
    .slice(1)
    .join('=')
}

const sessionCookie = (token: string) =>
  `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${SESSION_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`

const clearSessionCookie = () =>
  `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`

const getCurrentUserId = async (request: Request, env: Env) =>
  verifySession(getCookie(request, SESSION_COOKIE) || null, env.AUTH_SECRET || '')

const sanitizeNumber = (value: FormDataEntryValue | null) => {
  if (!value || typeof value !== 'string') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const sanitizeText = (value: FormDataEntryValue | null) => {
  if (!value || typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed || null
}

const normalizePhone = (value: string | null | undefined) => (value || '').replace(/\D/g, '')

const normalizeCouponCode = (value: string | null | undefined) => (value || '').toUpperCase().replace(/[^A-Z0-9]/g, '')

const formatCouponCode = (value: string) => {
  const normalized = normalizeCouponCode(value)
  if (normalized.startsWith('PARKS') && normalized.length === 13) {
    return `${normalized.slice(0, 5)}-${normalized.slice(5, 9)}-${normalized.slice(9)}`
  }
  return normalized.match(/.{1,4}/g)?.join('-') || ''
}

const getD1Changes = (result: D1Result<unknown>) => {
  const meta = result.meta as { changes?: number } | undefined
  return typeof meta?.changes === 'number' ? meta.changes : 0
}

const escapeHtml = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

const formatKrw = (amount: number) => `${Math.round(amount).toLocaleString('ko-KR')}원`

const dateToInputValue = (date: Date) => {
  const year = date.getUTCFullYear()
  const month = `${date.getUTCMonth() + 1}`.padStart(2, '0')
  const day = `${date.getUTCDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

const koreaToday = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return new Date(Date.UTC(Number(value.year), Number(value.month) - 1, Number(value.day)))
}

const addDays = (date: Date, days: number) => {
  const nextDate = new Date(date)
  nextDate.setUTCDate(nextDate.getUTCDate() + days)
  return nextDate
}

const minimumInstantPaymentDate = () => dateToInputValue(addDays(koreaToday(), 2))

const base64ToArrayBuffer = (value: string) => {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes.buffer
}

const getAuthenticatedUserId = async (request: Request, env: Env) => {
  const userId = await getCurrentUserId(request, env)
  if (!userId) return null
  return userId
}

const publicUser = (user: UserRow, profile: ProfileRow | null) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  emailVerified: Boolean(user.email_verified_at),
  profile: {
    phone: profile?.phone || '',
    certificationAgency: profile?.certification_agency || '',
    certificationLevel: profile?.certification_level || '',
    hasCertificationImage: Boolean(profile?.certification_image_key),
    heightCm: profile?.height_cm || '',
    weightKg: profile?.weight_kg || '',
    footSizeMm: profile?.foot_size_mm || '',
    preferredSuitSize: profile?.preferred_suit_size || '',
    memo: profile?.memo || '',
  },
})

const sendVerificationEmail = async (request: Request, env: Env, email: string, name: string, token: string) => {
  const origin = new URL(request.url).origin
  const verifyUrl = `${origin}/verify-email?token=${encodeURIComponent(token)}`

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [email],
      subject: 'Parks Local Diving 이메일 인증',
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
          <h2>이메일 인증을 완료해주세요</h2>
          <p>${name}님, Parks Local Diving 회원가입을 계속하려면 아래 버튼을 눌러 이메일을 인증해주세요.</p>
          <p>
            <a href="${verifyUrl}" style="display:inline-block;background:#fbbf24;color:#020617;padding:12px 18px;border-radius:8px;font-weight:700;text-decoration:none">
              이메일 인증하기
            </a>
          </p>
          <p style="font-size:13px;color:#64748b">이 링크는 24시간 동안 유효합니다.</p>
        </div>
      `,
    }),
  })

  if (!response.ok) {
    const detail = await response.text()
    return json({ error: '인증 메일 발송에 실패했습니다.', detail }, { status: 502 })
  }

  return null
}

const createVerificationToken = async (env: Env, userId: string) => {
  const token = randomToken(32)
  const tokenHash = await sha256(token)
  const expiresAt = new Date(Date.now() + EMAIL_VERIFICATION_MAX_AGE_MS).toISOString()

  await env
    .DB!.prepare(
      `UPDATE users
       SET email_verification_token_hash = ?,
           email_verification_expires_at = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
    )
    .bind(tokenHash, expiresAt, userId)
    .run()

  return token
}

const getUserWithProfile = async (env: Env, userId: string) => {
  const user = await env.DB!.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first<UserRow>()
  if (!user) return null
  const profile = await env
    .DB!.prepare('SELECT * FROM diver_profiles WHERE user_id = ?')
    .bind(userId)
    .first<ProfileRow>()

  return publicUser(user, profile)
}

const saveProfile = async (env: Env, userId: string, form: FormData) => {
  let certificateKey = sanitizeText(form.get('existingCertificationImageKey'))
  const image = form.get('certificationImage')

  if (image instanceof File && image.size > 0) {
    if (!image.type.startsWith('image/')) {
      return json({ error: '자격증 파일은 이미지 형식만 업로드할 수 있습니다.' }, { status: 400 })
    }
    if (image.size > MAX_CERTIFICATE_IMAGE_BYTES) {
      return json({ error: `자격증 이미지는 ${MAX_CERTIFICATE_IMAGE_MB}MB 이하로 업로드해주세요.` }, { status: 400 })
    }

    const extension = image.type.split('/')[1] || 'jpg'
    certificateKey = `certificates/${userId}/${crypto.randomUUID()}.${extension}`
    await env.CERT_BUCKET!.put(certificateKey, image.stream(), {
      httpMetadata: { contentType: image.type },
    })
  }

  await env
    .DB!.prepare(
      `INSERT INTO diver_profiles (
        user_id,
        phone,
        certification_agency,
        certification_level,
        certification_image_key,
        height_cm,
        weight_kg,
        foot_size_mm,
        preferred_suit_size,
        memo,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id) DO UPDATE SET
        phone = excluded.phone,
        certification_agency = excluded.certification_agency,
        certification_level = excluded.certification_level,
        certification_image_key = COALESCE(excluded.certification_image_key, diver_profiles.certification_image_key),
        height_cm = excluded.height_cm,
        weight_kg = excluded.weight_kg,
        foot_size_mm = excluded.foot_size_mm,
        preferred_suit_size = excluded.preferred_suit_size,
        memo = excluded.memo,
        updated_at = CURRENT_TIMESTAMP`,
    )
    .bind(
      userId,
      sanitizeText(form.get('phone')),
      sanitizeText(form.get('certificationAgency')),
      sanitizeText(form.get('certificationLevel')),
      certificateKey,
      sanitizeNumber(form.get('heightCm')),
      sanitizeNumber(form.get('weightKg')),
      sanitizeNumber(form.get('footSizeMm')),
      sanitizeText(form.get('preferredSuitSize')),
      sanitizeText(form.get('memo')),
    )
    .run()

  return null
}

const deletePendingUser = async (env: Env, userId: string) => {
  await env.DB!.prepare('DELETE FROM diver_profiles WHERE user_id = ?').bind(userId).run()
  await env.DB!.prepare('DELETE FROM users WHERE id = ? AND email_verified_at IS NULL').bind(userId).run()
}

const SITE_PUBLIC_URL = 'https://divingplatform.parkslocaldiving.workers.dev'

const parseUtcTimestamp = (value?: string | Date | null): Date | null => {
  if (!value) return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  const trimmed = String(value).trim()
  if (!trimmed) return null
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(trimmed)
    ? `${trimmed.replace(' ', 'T')}Z`
    : trimmed
  const parsed = new Date(normalized)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const formatKstDateTime = (value?: string | Date | null) => {
  const date = parseUtcTimestamp(value) || new Date()
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${map.year}-${map.month}-${map.day} ${map.hour}:${map.minute} KST`
}

const formatKstDateLabel = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${map.year}-${map.month}-${map.day}`
}

const sendNewSignupAdminNotification = async (env: Env, info: { name: string; email: string }) => {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) return

  let totalUsers: number | null = null
  if (env.DB) {
    try {
      const row = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM users').first<{ cnt: number }>()
      if (row) totalUsers = Number(row.cnt || 0)
    } catch (caught) {
      console.error('Failed to count users for signup notification', caught)
    }
  }

  const adminEmail = env.ORDER_NOTIFICATION_EMAIL || DEFAULT_ORDER_NOTIFICATION_EMAIL
  const signupTimeKst = formatKstDateTime(new Date())
  const subject = totalUsers !== null
    ? `[Parks Local Diving] 신규 회원가입: ${info.name}님 (누적 ${totalUsers}명)`
    : `[Parks Local Diving] 신규 회원가입: ${info.name}님`

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [adminEmail],
      subject,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.65;color:#0f172a;max-width:560px">
          <h2 style="margin:0 0 12px;color:#0f172a">새로운 회원이 가입했습니다</h2>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px 20px;margin-bottom:16px">
            <ul style="margin:0;padding-left:18px">
              <li><strong>이름:</strong> ${escapeHtml(info.name)}</li>
              <li><strong>이메일:</strong> ${escapeHtml(info.email)}</li>
              <li><strong>가입 시각:</strong> ${escapeHtml(signupTimeKst)}</li>
              ${totalUsers !== null ? `<li><strong>누적 회원 수:</strong> ${totalUsers.toLocaleString('ko-KR')}명</li>` : ''}
            </ul>
          </div>
          <p style="font-size:13px;color:#64748b;margin:0">
            <a href="${SITE_PUBLIC_URL}" style="color:#0284c7;text-decoration:none">Parks Local Diving 바로가기 &rarr;</a>
          </p>
        </div>
      `,
    }),
  })

  if (!response.ok) {
    const detail = await response.text()
    console.error('Signup admin notification email failed', { status: response.status, detail: detail.slice(0, 500) })
  }
}

const sendDailyTrackingDigest = async (env: Env) => {
  if (!env.DB || !env.RESEND_API_KEY || !env.EMAIL_FROM) return

  for (const ensureFn of [ensureScubaPlatformTables, ensureWorldMapAndDexTables, ensureExpeditionInquiriesTable]) {
    try {
      await ensureFn(env)
    } catch (caught) {
      console.error('Daily digest table ensure failed', caught)
    }
  }

  const safeCount = async (sql: string) => {
    try {
      const row = await env.DB!.prepare(sql).first<{ cnt: number }>()
      return Number(row?.cnt || 0)
    } catch {
      return 0
    }
  }

  const [newUsersRes, signups7d, totalUsers, stamps24h, stampsTotal, dex24h, dexTotal, logs24h, logsTotal, posts24h, postsTotal, comments24h, commentsTotal, orders24hRow, ordersTotal, inquiries24h, inquiriesTotal] = await Promise.all([
    env.DB.prepare(
      `SELECT name, email, created_at
       FROM users
       WHERE created_at >= datetime('now', '-24 hours')
       ORDER BY created_at DESC`,
    ).all<{ name: string; email: string; created_at: string }>().catch(() => ({ results: [] as { name: string; email: string; created_at: string }[] })),
    safeCount("SELECT COUNT(*) AS cnt FROM users WHERE created_at >= datetime('now', '-7 days')"),
    safeCount('SELECT COUNT(*) AS cnt FROM users'),
    safeCount("SELECT COUNT(*) AS cnt FROM dive_point_stamps WHERE created_at >= datetime('now', '-24 hours')"),
    safeCount('SELECT COUNT(*) AS cnt FROM dive_point_stamps'),
    safeCount("SELECT COUNT(*) AS cnt FROM user_marine_dex WHERE image_key IS NOT NULL AND COALESCE(updated_at, spotted_at) >= datetime('now', '-24 hours')"),
    safeCount('SELECT COUNT(*) AS cnt FROM user_marine_dex WHERE image_key IS NOT NULL'),
    safeCount("SELECT COUNT(*) AS cnt FROM dive_logs WHERE created_at >= datetime('now', '-24 hours')"),
    safeCount('SELECT COUNT(*) AS cnt FROM dive_logs'),
    safeCount("SELECT COUNT(*) AS cnt FROM community_posts WHERE created_at >= datetime('now', '-24 hours')"),
    safeCount('SELECT COUNT(*) AS cnt FROM community_posts'),
    safeCount("SELECT COUNT(*) AS cnt FROM community_comments WHERE created_at >= datetime('now', '-24 hours')"),
    safeCount('SELECT COUNT(*) AS cnt FROM community_comments'),
    env.DB.prepare(
      `SELECT COUNT(*) AS cnt, COALESCE(SUM(total_amount_krw), 0) AS revenue
       FROM paid_orders
       WHERE status = 'paid' AND COALESCE(paid_at, created_at) >= datetime('now', '-24 hours')`,
    ).first<{ cnt: number; revenue: number }>().catch(() => null),
    safeCount("SELECT COUNT(*) AS cnt FROM paid_orders WHERE status = 'paid'"),
    safeCount("SELECT COUNT(*) AS cnt FROM expedition_inquiries WHERE status != 'cancelled' AND created_at >= datetime('now', '-24 hours')"),
    safeCount("SELECT COUNT(*) AS cnt FROM expedition_inquiries WHERE status != 'cancelled'"),
  ])

  const newUsers = newUsersRes.results || []
  const orders24hCount = Number(orders24hRow?.cnt || 0)
  const orders24hRevenue = Number(orders24hRow?.revenue || 0)
  const kstDateLabel = formatKstDateLabel()
  const reportTimeKst = formatKstDateTime(new Date())
  const adminEmail = env.ORDER_NOTIFICATION_EMAIL || DEFAULT_ORDER_NOTIFICATION_EMAIL

  const newUserRowsHtml = newUsers.length > 0
    ? `
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px">
        <thead>
          <tr style="background:#f1f5f9">
            <th style="padding:8px 10px;text-align:left;border-bottom:1px solid #cbd5e1">이름</th>
            <th style="padding:8px 10px;text-align:left;border-bottom:1px solid #cbd5e1">이메일</th>
            <th style="padding:8px 10px;text-align:left;border-bottom:1px solid #cbd5e1">가입 시각</th>
          </tr>
        </thead>
        <tbody>
          ${newUsers
            .map(
              (u) => `
                <tr>
                  <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-weight:600">${escapeHtml(u.name)}</td>
                  <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0">${escapeHtml(u.email)}</td>
                  <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;color:#475569">${escapeHtml(formatKstDateTime(u.created_at))}</td>
                </tr>
              `,
            )
            .join('')}
        </tbody>
      </table>
    `
    : '<p style="margin:0 0 20px;padding:12px 14px;background:#f8fafc;border-radius:8px;color:#64748b;font-size:13px">최근 24시간 동안 신규 가입자가 없었습니다.</p>'

  const activityRows: Array<{ label: string; recent: string; total: string }> = [
    { label: '다이빙 도장깨기 (스탬프)', recent: `${stamps24h.toLocaleString('ko-KR')}건`, total: `${stampsTotal.toLocaleString('ko-KR')}건` },
    { label: '해양생물 도감 (사진 인증)', recent: `${dex24h.toLocaleString('ko-KR')}건`, total: `${dexTotal.toLocaleString('ko-KR')}건` },
    { label: '다이빙 로그북', recent: `${logs24h.toLocaleString('ko-KR')}건`, total: `${logsTotal.toLocaleString('ko-KR')}건` },
    { label: '커뮤니티 새 글', recent: `${posts24h.toLocaleString('ko-KR')}건`, total: `${postsTotal.toLocaleString('ko-KR')}건` },
    { label: '커뮤니티 댓글', recent: `${comments24h.toLocaleString('ko-KR')}건`, total: `${commentsTotal.toLocaleString('ko-KR')}건` },
    {
      label: '예약 결제 완료',
      recent: orders24hCount > 0 ? `${orders24hCount.toLocaleString('ko-KR')}건 (${formatKrw(orders24hRevenue)})` : '0건',
      total: `${ordersTotal.toLocaleString('ko-KR')}건`,
    },
    { label: '원정대 사전신청', recent: `${inquiries24h.toLocaleString('ko-KR')}건`, total: `${inquiriesTotal.toLocaleString('ko-KR')}건` },
  ]

  const activityRowsHtml = activityRows
    .map(
      (row) => `
        <tr>
          <td style="padding:9px 10px;border-bottom:1px solid #e2e8f0">${escapeHtml(row.label)}</td>
          <td style="padding:9px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0f172a">${escapeHtml(row.recent)}</td>
          <td style="padding:9px 10px;border-bottom:1px solid #e2e8f0;text-align:right;color:#475569">${escapeHtml(row.total)}</td>
        </tr>
      `,
    )
    .join('')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [adminEmail],
      subject: `[Parks 일일 리포트 ${kstDateLabel}] 신규 가입 ${newUsers.length}명 (누적 ${totalUsers}명)`,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a;max-width:640px">
          <h2 style="margin:0 0 6px">Parks Local Diving 일일 리포트 (${escapeHtml(kstDateLabel)})</h2>
          <p style="margin:0 0 18px;font-size:13px;color:#64748b">집계 기준: ${escapeHtml(reportTimeKst)} · 최근 24시간 요약</p>

          <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:0 -8px 20px">
            <tr>
              <td style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:12px 14px;width:33%">
                <div style="font-size:12px;color:#0369a1">최근 24시간 가입</div>
                <div style="font-size:22px;font-weight:700;color:#0c4a6e">${newUsers.length.toLocaleString('ko-KR')}명</div>
              </td>
              <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;width:33%">
                <div style="font-size:12px;color:#475569">최근 7일 가입</div>
                <div style="font-size:22px;font-weight:700;color:#0f172a">${signups7d.toLocaleString('ko-KR')}명</div>
              </td>
              <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;width:33%">
                <div style="font-size:12px;color:#475569">누적 전체 회원</div>
                <div style="font-size:22px;font-weight:700;color:#0f172a">${totalUsers.toLocaleString('ko-KR')}명</div>
              </td>
            </tr>
          </table>

          <h3 style="margin:0 0 8px;font-size:15px">최근 24시간 신규 가입자</h3>
          ${newUserRowsHtml}

          <h3 style="margin:0 0 8px;font-size:15px">플랫폼 활동 현황</h3>
          <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px">
            <thead>
              <tr style="background:#f1f5f9">
                <th style="padding:9px 10px;text-align:left;border-bottom:1px solid #cbd5e1">항목</th>
                <th style="padding:9px 10px;text-align:right;border-bottom:1px solid #cbd5e1">최근 24시간</th>
                <th style="padding:9px 10px;text-align:right;border-bottom:1px solid #cbd5e1">누적</th>
              </tr>
            </thead>
            <tbody>${activityRowsHtml}</tbody>
          </table>

          <p style="font-size:13px;color:#64748b;margin:0">
            <a href="${SITE_PUBLIC_URL}" style="color:#0284c7;text-decoration:none">Parks Local Diving 사이트 열기 &rarr;</a>
          </p>
        </div>
      `,
    }),
  })

  if (!response.ok) {
    const detail = await response.text()
    console.error('Daily tracking digest email failed', { status: response.status, detail: detail.slice(0, 500) })
  }
}

const handleRegister = async (request: Request, env: Env, ctx: WorkerExecutionContext) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const form = await request.formData()
  const email = sanitizeText(form.get('email'))?.toLowerCase()
  const password = sanitizeText(form.get('password'))
  const name = sanitizeText(form.get('name'))

  if (!email || !password || !name) {
    return json({ error: '이름, 이메일, 비밀번호를 입력해주세요.' }, { status: 400 })
  }
  if (password.length < 8) {
    return json({ error: '비밀번호는 8자 이상이어야 합니다.' }, { status: 400 })
  }

  const existing = await env.DB!.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<UserRow>()
  if (existing) {
    if (existing.email_verified_at) {
      return json({ error: '이미 가입된 이메일입니다. 로그인해주세요.' }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)
    await env
      .DB!.prepare(
        `UPDATE users
         SET name = ?,
             password_hash = ?,
             password_salt = ?,
             email_verified_at = CURRENT_TIMESTAMP,
             email_verification_token_hash = NULL,
             email_verification_expires_at = NULL,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(name, passwordHash.hash, passwordHash.salt, existing.id)
      .run()

    const profileError = await saveProfile(env, existing.id, form)
    if (profileError) return profileError

    const session = await signSession(existing.id, env.AUTH_SECRET!)
    const userWithProfile = await getUserWithProfile(env, existing.id)
    ctx.waitUntil(
      sendNewSignupAdminNotification(env, { name, email }).catch((caught) =>
        console.error('Signup admin notification failed', caught),
      ),
    )
    return json(
      {
        user: userWithProfile,
        message: '가입이 완료되어 바로 로그인되었습니다.',
      },
      {
        status: 201,
        headers: { 'set-cookie': sessionCookie(session) },
      },
    )
  }

  const userId = crypto.randomUUID()
  const passwordHash = await hashPassword(password)

  await env
    .DB!.prepare(
      'INSERT INTO users (id, email, name, password_hash, password_salt, email_verified_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)',
    )
    .bind(userId, email, name, passwordHash.hash, passwordHash.salt)
    .run()

  const profileError = await saveProfile(env, userId, form)
  if (profileError) {
    await env.DB!.prepare('DELETE FROM diver_profiles WHERE user_id = ?').bind(userId).run()
    await env.DB!.prepare('DELETE FROM users WHERE id = ?').bind(userId).run()
    return profileError
  }

  const session = await signSession(userId, env.AUTH_SECRET!)
  const userWithProfile = await getUserWithProfile(env, userId)
  ctx.waitUntil(
    sendNewSignupAdminNotification(env, { name, email }).catch((caught) =>
      console.error('Signup admin notification failed', caught),
    ),
  )

  return json(
    {
      user: userWithProfile,
      message: '가입이 완료되어 바로 로그인되었습니다.',
    },
    {
      status: 201,
      headers: { 'set-cookie': sessionCookie(session) },
    },
  )
}

const handleVerifyEmail = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const body = (await request.json()) as { token?: string }
  const token = body.token?.trim()
  if (!token) return json({ error: '인증 토큰이 없습니다.' }, { status: 400 })

  const tokenHash = await sha256(token)
  const user = await env
    .DB!.prepare('SELECT * FROM users WHERE email_verification_token_hash = ?')
    .bind(tokenHash)
    .first<UserRow>()

  if (!user || !user.email_verification_expires_at) {
    return json({ error: '유효하지 않은 인증 링크입니다.' }, { status: 400 })
  }
  if (new Date(user.email_verification_expires_at).getTime() < Date.now()) {
    return json({ error: '인증 링크가 만료되었습니다. 다시 인증 메일을 요청해주세요.' }, { status: 400 })
  }

  await env
    .DB!.prepare(
      `UPDATE users
       SET email_verified_at = CURRENT_TIMESTAMP,
           email_verification_token_hash = NULL,
           email_verification_expires_at = NULL,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
    )
    .bind(user.id)
    .run()

  const session = await signSession(user.id, env.AUTH_SECRET!)
  const verifiedUser = await getUserWithProfile(env, user.id)

  return json({ user: verifiedUser }, { headers: { 'set-cookie': sessionCookie(session) } })
}

const handleResendVerification = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const emailSetupError = requireEmailBindings(env)
  if (emailSetupError) return emailSetupError

  const body = (await request.json()) as { email?: string }
  const email = body.email?.trim().toLowerCase()
  if (!email) return json({ error: '이메일을 입력해주세요.' }, { status: 400 })

  const user = await env.DB!.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<UserRow>()
  if (!user) return json({ ok: true })
  if (user.email_verified_at) return json({ ok: true, message: '이미 인증된 이메일입니다.' })

  const verificationToken = await createVerificationToken(env, user.id)
  const emailError = await sendVerificationEmail(request, env, user.email, user.name, verificationToken)
  if (emailError) return emailError

  return json({ ok: true, message: '인증 메일을 다시 보냈습니다.' })
}

const handleLogin = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const body = (await request.json()) as { email?: string; password?: string }
  const email = body.email?.trim().toLowerCase()
  const password = body.password || ''
  if (!email || !password) {
    return json({ error: '이메일과 비밀번호를 입력해주세요.' }, { status: 400 })
  }

  const user = await env.DB!.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<UserRow>()
  if (!user || !(await verifyPassword(password, user.password_hash, user.password_salt))) {
    return json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' }, { status: 401 })
  }
  if (!user.email_verified_at) {
    await env
      .DB!.prepare(
        `UPDATE users
         SET email_verified_at = CURRENT_TIMESTAMP,
             email_verification_token_hash = NULL,
             email_verification_expires_at = NULL,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(user.id)
      .run()
  }

  const token = await signSession(user.id, env.AUTH_SECRET!)
  const userWithProfile = await getUserWithProfile(env, user.id)

  return json({ user: userWithProfile }, { headers: { 'set-cookie': sessionCookie(token) } })
}

const handleMe = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const userId = await getCurrentUserId(request, env)
  if (!userId) return json({ user: null }, { status: 401 })

  const user = await getUserWithProfile(env, userId)
  return json({ user })
}

const handleProfileUpdate = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const userId = await getCurrentUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const form = await request.formData()
  const profileError = await saveProfile(env, userId, form)
  if (profileError) return profileError

  const user = await getUserWithProfile(env, userId)
  return json({ user })
}

const handleCertificate = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const userId = await getCurrentUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const profile = await env
    .DB!.prepare('SELECT certification_image_key FROM diver_profiles WHERE user_id = ?')
    .bind(userId)
    .first<{ certification_image_key: string | null }>()

  if (!profile?.certification_image_key) return json({ error: '등록된 자격증 이미지가 없습니다.' }, { status: 404 })

  const object = await env.CERT_BUCKET!.get(profile.certification_image_key)
  if (!object?.body) return json({ error: '자격증 이미지를 찾을 수 없습니다.' }, { status: 404 })

  return new Response(object.body, {
    headers: {
      'content-type': object.httpMetadata?.contentType || 'image/jpeg',
      'cache-control': 'private, max-age=60',
    },
  })
}

const handleOrderNotification = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const emailSetupError = requireEmailBindings(env)
  if (emailSetupError) return emailSetupError

  const userId = await getCurrentUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const body = (await request.json()) as { items?: OrderCartItem[] }
  const items = Array.isArray(body.items) ? body.items : []
  if (items.length === 0) return json({ error: '장바구니에 담긴 상품이 없습니다.' }, { status: 400 })
  if (items.length > 20) return json({ error: '한 번에 요청 가능한 상품 수는 20개까지입니다.' }, { status: 400 })

  const normalizedItems = items.map((item) => ({
    locationName: String(item.locationName || '').trim(),
    program: String(item.program || '').trim(),
    tourDate: String(item.tourDate || '').trim(),
    guests: Number(item.guests || 0),
    unitPriceKrw: Number(item.unitPriceKrw || 0),
  }))

  if (
    normalizedItems.some(
      (item) =>
        !item.locationName ||
        !item.program ||
        !item.tourDate ||
        !Number.isInteger(item.guests) ||
        item.guests < 1 ||
        item.guests > 20 ||
        !Number.isFinite(item.unitPriceKrw) ||
        item.unitPriceKrw < 0,
    )
  ) {
    return json({ error: '예약 상품 정보가 올바르지 않습니다.' }, { status: 400 })
  }

  const user = await env.DB!.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first<UserRow>()
  if (!user) return json({ error: '회원 정보를 찾을 수 없습니다.' }, { status: 404 })

  const profile = await env
    .DB!.prepare('SELECT * FROM diver_profiles WHERE user_id = ?')
    .bind(userId)
    .first<ProfileRow>()

  const totalAmount = normalizedItems.reduce((sum, item) => sum + item.unitPriceKrw * item.guests, 0)
  const totalGuests = normalizedItems.reduce((sum, item) => sum + item.guests, 0)
  const rows = normalizedItems
    .map(
      (item) => `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0">${escapeHtml(item.locationName)}</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0">${escapeHtml(item.program)}</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0">${escapeHtml(item.tourDate)}</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right">${item.guests}명</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right">${formatKrw(item.unitPriceKrw * item.guests)}</td>
        </tr>
      `,
    )
    .join('')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [env.ORDER_NOTIFICATION_EMAIL || DEFAULT_ORDER_NOTIFICATION_EMAIL],
      subject: `[Parks Local Diving] ${user.name}님 예약 요청`,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
          <h2>예약 요청이 도착했습니다</h2>
          <h3>회원 정보</h3>
          <ul>
            <li>이름: ${escapeHtml(user.name)}</li>
            <li>이메일: ${escapeHtml(user.email)}</li>
            <li>연락처: ${escapeHtml(profile?.phone || '미입력')}</li>
            <li>자격증: ${escapeHtml(profile?.certification_agency || '미입력')} / ${escapeHtml(profile?.certification_level || '미입력')}</li>
            <li>자격증 사진: ${profile?.certification_image_key ? '등록됨' : '미등록'}</li>
            <li>키: ${escapeHtml(profile?.height_cm || '미입력')} cm</li>
            <li>몸무게: ${escapeHtml(profile?.weight_kg || '미입력')} kg</li>
            <li>발 사이즈: ${escapeHtml(profile?.foot_size_mm || '미입력')} mm</li>
            <li>선호 수트 사이즈: ${escapeHtml(profile?.preferred_suit_size || '미입력')}</li>
            <li>메모: ${escapeHtml(profile?.memo || '미입력')}</li>
          </ul>
          <h3>구매 옵션</h3>
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <thead>
              <tr style="background:#f1f5f9">
                <th style="padding:10px;text-align:left">지역</th>
                <th style="padding:10px;text-align:left">상품</th>
                <th style="padding:10px;text-align:left">날짜</th>
                <th style="padding:10px;text-align:right">인원</th>
                <th style="padding:10px;text-align:right">금액</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <p style="font-size:16px;font-weight:700">총 ${totalGuests}명 / ${formatKrw(totalAmount)}</p>
        </div>
      `,
    }),
  })

  if (!response.ok) {
    const detail = await response.text()
    return json({ error: '예약 요청 이메일 발송에 실패했습니다.', detail }, { status: 502 })
  }

  return json({ ok: true, message: '대표 이메일로 예약 요청을 보냈습니다.' })
}

const normalizeOrderItems = (items: OrderCartItem[]) => {
  const normalizedItems = items.map((item) => ({
    locationId: String(item.locationId || '').trim(),
    locationName: String(item.locationName || '').trim(),
    program: String(item.program || '').trim(),
    tourDate: String(item.tourDate || '').trim(),
    guests: Number(item.guests || 0),
    unitPriceKrw: Number(item.unitPriceKrw || 0),
  }))

  const invalid = normalizedItems.some(
    (item) =>
      !item.locationName ||
      !item.program ||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.tourDate) ||
      !Number.isInteger(item.guests) ||
      item.guests < 1 ||
      item.guests > 20 ||
      !Number.isInteger(item.unitPriceKrw) ||
      !Number.isFinite(item.unitPriceKrw) ||
      item.unitPriceKrw <= 0,
  )

  return invalid ? null : normalizedItems
}

const getLeadTimeBlockedItems = (items: ReturnType<typeof normalizeOrderItems>) => {
  if (!items) return []
  const minDate = minimumInstantPaymentDate()
  return items.filter((item) => item.tourDate < minDate)
}

const orderNameForItems = (items: ReturnType<typeof normalizeOrderItems>) => {
  if (!items || items.length === 0) return 'Parks Local Diving 투어'
  return items.length === 1 ? items[0].program : `${items[0].program} 외 ${items.length - 1}건`
}

const sendPaidOrderEmail = async (
  env: Env,
  customer: PaidOrderCustomer,
  items: ReturnType<typeof normalizeOrderItems>,
  paymentId: string,
  totalAmount: number,
  copy: OrderEmailCopy = {
    subject: `[Parks Local Diving] ${customer.name}님 결제 완료`,
    title: '장바구니 결제가 완료되었습니다',
    notice: '결제 및 예약 정보가 접수되었습니다.',
    amountLabel: '총 결제금액',
    amount: totalAmount,
  },
): Promise<EmailDeliveryResult> => {
  if (!items) return { sent: false, customerSent: false, adminSent: false, error: '예약 상품 정보가 올바르지 않습니다.' }
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    return { sent: false, customerSent: false, adminSent: false, error: '이메일 발송 설정이 필요합니다.' }
  }

  const totalGuests = items.reduce((sum, item) => sum + item.guests, 0)
  const rows = items
    .map(
      (item) => `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0">${escapeHtml(item.locationName)}</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0">${escapeHtml(item.program)}</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0">${escapeHtml(item.tourDate)}</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right">${item.guests}명</td>
          <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right">${formatKrw(item.unitPriceKrw * item.guests)}</td>
        </tr>
      `,
    )
    .join('')

  const recipientRoles = new Map<string, Set<'customer' | 'admin'>>()
  const addRecipient = (email: string, role: 'customer' | 'admin') => {
    const normalizedEmail = email.trim()
    if (!normalizedEmail) return
    const roles = recipientRoles.get(normalizedEmail) || new Set<'customer' | 'admin'>()
    roles.add(role)
    recipientRoles.set(normalizedEmail, roles)
  }
  addRecipient(customer.email, 'customer')
  addRecipient(env.ORDER_NOTIFICATION_EMAIL || DEFAULT_ORDER_NOTIFICATION_EMAIL, 'admin')

  const emailPayload = {
    from: env.EMAIL_FROM,
    subject: copy.subject,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
        <h2>${escapeHtml(copy.title)}</h2>
        <p>${escapeHtml(copy.notice)}</p>
        <p>결제번호: ${escapeHtml(paymentId)}</p>
        <h3>예약자 정보</h3>
        <ul>
          <li>이름: ${escapeHtml(customer.name)}</li>
          <li>이메일: ${escapeHtml(customer.email)}</li>
          <li>연락처: ${escapeHtml(customer.phone)}</li>
          <li>자격증: ${escapeHtml(customer.certificationAgency || '미입력')} / ${escapeHtml(customer.certificationLevel || '미입력')}</li>
          <li>자격증 사진: ${customer.hasCertificationImage ? '등록됨' : '비회원 결제 또는 미등록'}</li>
          <li>키: ${escapeHtml(customer.heightCm || '미입력')} cm</li>
          <li>몸무게: ${escapeHtml(customer.weightKg || '미입력')} kg</li>
          <li>발 사이즈: ${escapeHtml(customer.footSizeMm || '미입력')} mm</li>
          <li>선호 수트 사이즈: ${escapeHtml(customer.preferredSuitSize || '미입력')}</li>
          <li>메모: ${escapeHtml(customer.memo || '미입력')}</li>
        </ul>
        <h3>구매 옵션</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <thead>
            <tr style="background:#f1f5f9">
              <th style="padding:10px;text-align:left">지역</th>
              <th style="padding:10px;text-align:left">상품</th>
              <th style="padding:10px;text-align:left">날짜</th>
              <th style="padding:10px;text-align:right">인원</th>
              <th style="padding:10px;text-align:right">금액</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <p style="font-size:16px;font-weight:700">총 ${totalGuests}명 / ${escapeHtml(copy.amountLabel)} ${formatKrw(copy.amount)}</p>
      </div>
    `,
  }

  let customerSent = false
  let adminSent = false
  const errors: string[] = []
  for (const [recipient, roles] of recipientRoles) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ ...emailPayload, to: [recipient] }),
    })

    if (!response.ok) {
      const detail = await response.text()
      console.error('Paid order email failed', {
        paymentId,
        recipientRole: Array.from(roles).join('+'),
        status: response.status,
        detail: detail.slice(0, 1000),
      })
      const audience = roles.has('customer') && roles.has('admin')
        ? '구매자/운영자'
        : roles.has('customer')
          ? '구매자'
          : '운영자'
      errors.push(`${audience} 이메일 발송 실패`)
      continue
    }

    if (roles.has('customer')) customerSent = true
    if (roles.has('admin')) adminSent = true
  }

  return {
    sent: customerSent && adminSent,
    customerSent,
    adminSent,
    error: errors.length ? errors.join(', ') : undefined,
  }
}

const sendPaidOrderEmailFromOrder = async (
  env: Env,
  order: PaidOrderRow,
  items: PaidOrderItemRow[],
  copy?: OrderEmailCopy,
) =>
  sendPaidOrderEmail(
    env,
    {
      name: order.customer_name,
      email: order.customer_email,
      phone: order.customer_phone,
      certificationAgency: order.certification_agency || '',
      certificationLevel: order.certification_level || '',
      hasCertificationImage: Boolean(order.has_certification_image),
      heightCm: order.height_cm || '',
      weightKg: order.weight_kg || '',
      footSizeMm: order.foot_size_mm || '',
      preferredSuitSize: order.preferred_suit_size || '',
      memo: order.memo || '',
    },
    items.map((item) => ({
      locationId: item.location_id || '',
      locationName: item.location_name,
      program: item.program,
      tourDate: item.tour_date,
      guests: item.guests,
      unitPriceKrw: item.unit_price_krw,
    })),
    order.payment_id,
    order.total_amount_krw,
    copy,
  )

const sendCancellationEmailFromOrder = async (env: Env, order: PaidOrderRow, items: PaidOrderItemRow[]) => {
  const isFullCancellation = order.status === 'cancelled'
  const isPendingCancellation = order.status === 'cancel_pending'
  return sendPaidOrderEmailFromOrder(env, order, items, {
    subject: `[Parks Local Diving] ${order.customer_name}님 환불 처리 안내`,
    title: isPendingCancellation
      ? '예약 환불 요청이 접수되었습니다'
      : isFullCancellation
        ? '예약 환불이 완료되었습니다'
        : '예약 부분 환불이 반영되었습니다',
    notice: isPendingCancellation
      ? '환불 요청이 접수되었으며 최종 처리 결과를 확인 중입니다.'
      : isFullCancellation
        ? '결제 금액 전액 환불이 PortOne 결제 상태에 반영되었습니다.'
        : '결제 금액 일부 환불이 PortOne 결제 상태에 반영되었습니다.',
    amountLabel: '누적 환불금액',
    amount: order.cancelled_amount_krw || 0,
  })
}

const handlePaymentConfig = async (_request: Request, env: Env) => {
  if (!env.PORTONE_STORE_ID || !env.PORTONE_CHANNEL_KEY) {
    return json({ error: 'PORTONE_STORE_ID와 PORTONE_CHANNEL_KEY 설정이 필요합니다.' }, { status: 503 })
  }

  return json({
    storeId: env.PORTONE_STORE_ID,
    channelKey: env.PORTONE_CHANNEL_KEY,
    mode: 'v2',
    provider: 'portone',
  })
}

const handlePaymentPrepare = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  if (!env.PORTONE_STORE_ID || !env.PORTONE_CHANNEL_KEY || !env.PORTONE_API_SECRET) {
    return json({ error: 'PORTONE_STORE_ID, PORTONE_CHANNEL_KEY와 PORTONE_API_SECRET 설정이 필요합니다.' }, { status: 503 })
  }

  const body = (await request.json()) as {
    totalAmount?: number
    items?: OrderCartItem[]
    customer?: OrderCustomer
  }
  const items = Array.isArray(body.items) ? body.items : []
  const customer = body.customer || {}
  if (items.length === 0) return json({ error: '장바구니에 담긴 상품이 없습니다.' }, { status: 400 })
  if (items.length > 20) return json({ error: '한 번에 결제 가능한 상품 수는 20개까지입니다.' }, { status: 400 })
  if (!customer.name?.trim() || !customer.email?.trim() || !customer.phone?.trim()) {
    return json({ error: '비회원 예약을 위해 이름, 이메일, 연락처가 필요합니다.' }, { status: 400 })
  }

  const normalizedItems = normalizeOrderItems(items)
  if (!normalizedItems) return json({ error: '예약 상품 정보가 올바르지 않습니다.' }, { status: 400 })

  const blockedItems = getLeadTimeBlockedItems(normalizedItems)
  if (blockedItems.length > 0) {
    return json({
      error: `투어 하루 전 예약은 먼저 문의해주세요. 온라인 즉시결제는 ${minimumInstantPaymentDate()} 이후 날짜부터 가능합니다.`,
      blockedItems,
    }, { status: 400 })
  }

  const expectedAmount = normalizedItems.reduce((sum, item) => sum + item.unitPriceKrw * item.guests, 0)
  if (Number(body.totalAmount) !== expectedAmount) {
    return json({ error: '결제 요청 금액이 장바구니 금액과 일치하지 않습니다.' }, { status: 400 })
  }

  const userId = env.AUTH_SECRET ? await getCurrentUserId(request, env) : null
  const user = userId ? await env.DB!.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first<UserRow>() : null
  const profile = userId
    ? await env
      .DB!.prepare('SELECT * FROM diver_profiles WHERE user_id = ?')
      .bind(userId)
      .first<ProfileRow>()
    : null

  const orderId = crypto.randomUUID()
  const paymentId = `parks-${Date.now()}-${randomToken(6)}`
  const orderName = orderNameForItems(normalizedItems)
  const paidCustomer: PaidOrderCustomer = user
    ? {
      name: user.name,
      email: user.email,
      phone: profile?.phone || customer.phone || '',
      certificationAgency: profile?.certification_agency || customer.certificationAgency || '',
      certificationLevel: profile?.certification_level || customer.certificationLevel || '',
      hasCertificationImage: Boolean(profile?.certification_image_key),
      heightCm: profile?.height_cm || customer.heightCm || '',
      weightKg: profile?.weight_kg || customer.weightKg || '',
      footSizeMm: profile?.foot_size_mm || customer.footSizeMm || '',
      preferredSuitSize: profile?.preferred_suit_size || customer.preferredSuitSize || '',
      memo: profile?.memo || customer.memo || '',
    }
    : {
      name: customer.name.trim(),
      email: customer.email.trim(),
      phone: customer.phone.trim(),
      certificationAgency: customer.certificationAgency || '',
      certificationLevel: customer.certificationLevel || '',
      hasCertificationImage: false,
      heightCm: customer.heightCm || '',
      weightKg: customer.weightKg || '',
      footSizeMm: customer.footSizeMm || '',
      preferredSuitSize: customer.preferredSuitSize || '',
      memo: customer.memo || '',
    }

  await env
    .DB!.prepare(
      `INSERT INTO paid_orders (
        id,
        payment_id,
        provider,
        status,
        total_amount_krw,
        customer_name,
        customer_email,
        customer_phone,
        certification_agency,
        certification_level,
        has_certification_image,
        height_cm,
        weight_kg,
        foot_size_mm,
        preferred_suit_size,
        memo,
        user_id
      ) VALUES (?, ?, 'portone_v2', 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      orderId,
      paymentId,
      expectedAmount,
      paidCustomer.name,
      paidCustomer.email,
      paidCustomer.phone,
      paidCustomer.certificationAgency || null,
      paidCustomer.certificationLevel || null,
      paidCustomer.hasCertificationImage ? 1 : 0,
      paidCustomer.heightCm ? String(paidCustomer.heightCm) : null,
      paidCustomer.weightKg ? String(paidCustomer.weightKg) : null,
      paidCustomer.footSizeMm ? String(paidCustomer.footSizeMm) : null,
      paidCustomer.preferredSuitSize || null,
      paidCustomer.memo || null,
      userId || null,
    )
    .run()

  for (const item of normalizedItems) {
    await env
      .DB!.prepare(
        `INSERT INTO paid_order_items (
          id,
          order_id,
          location_id,
          location_name,
          program,
          tour_date,
          guests,
          unit_price_krw,
          line_total_krw
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        crypto.randomUUID(),
        orderId,
        item.locationId || null,
        item.locationName,
        item.program,
        item.tourDate,
        item.guests,
        item.unitPriceKrw,
        item.unitPriceKrw * item.guests,
      )
      .run()
  }

  return json({
    ok: true,
    provider: 'portone',
    mode: 'v2',
    storeId: env.PORTONE_STORE_ID,
    channelKey: env.PORTONE_CHANNEL_KEY,
    paymentId,
    orderName,
    totalAmount: expectedAmount,
    customer: {
      fullName: paidCustomer.name,
      email: paidCustomer.email,
      phoneNumber: paidCustomer.phone,
    },
  })
}

const fetchPortOnePayment = async (paymentId: string, env: Env) => {
  const paymentResponse = await fetch(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
    headers: {
      authorization: `PortOne ${env.PORTONE_API_SECRET}`,
    },
  })

  if (!paymentResponse.ok) {
    const detail = await paymentResponse.text()
    console.error('PortOne payment lookup failed', {
      paymentId,
      status: paymentResponse.status,
      detail: detail.slice(0, 1000),
    })
    return null
  }

  return await paymentResponse.json() as PortOnePayment
}

const getCancellationSummary = (payment: PortOnePayment) => {
  const cancellations = Array.isArray(payment.cancellations) ? payment.cancellations : []
  const successfulCancellations = cancellations.filter(
    (cancellation) => String(cancellation.status || '').toUpperCase() === 'SUCCEEDED',
  )
  const totalAmount = Number(payment.amount?.total ?? 0)
  const summedAmount = successfulCancellations.reduce(
    (sum, cancellation) => sum + Math.max(0, Number(cancellation.totalAmount ?? 0)),
    0,
  )
  const paymentStatus = String(payment.status || '').toUpperCase()
  const cancelledAmount = paymentStatus === 'CANCELLED' && summedAmount === 0
    ? totalAmount
    : Math.min(totalAmount, summedAmount)
  const latestCancellation = successfulCancellations[successfulCancellations.length - 1]

  return {
    paymentStatus,
    totalAmount,
    cancelledAmount,
    cancelledAt: payment.cancelledAt || latestCancellation?.cancelledAt || null,
    reason: latestCancellation?.reason || '',
  }
}

const getLocalCancellationStatus = (summary: ReturnType<typeof getCancellationSummary>) => {
  if (summary.paymentStatus === 'CANCELLED' || summary.cancelledAmount >= summary.totalAmount) return 'cancelled'
  if (summary.paymentStatus === 'PARTIAL_CANCELLED' || summary.cancelledAmount > 0) return 'partially_cancelled'
  if (summary.paymentStatus === 'CANCEL_PENDING' || summary.paymentStatus === 'CANCELLATION_PENDING') return 'cancel_pending'
  return null
}

const syncOrderCancellation = async (
  env: Env,
  order: PaidOrderRow,
  payment: PortOnePayment,
) => {
  const summary = getCancellationSummary(payment)
  const nextStatus = getLocalCancellationStatus(summary)
  if (!nextStatus) return { changed: false, ...summary, status: order.status }

  const cancelledAt = summary.cancelledAt || order.cancelled_at || null
  const updateResult = await env
    .DB!
    .prepare(
      `UPDATE paid_orders
       SET status = ?,
           cancelled_amount_krw = ?,
           cancelled_at = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?
         AND (
           status != ? OR
           COALESCE(cancelled_amount_krw, 0) != ? OR
           COALESCE(cancelled_at, '') != COALESCE(?, '')
         )`,
    )
    .bind(
      nextStatus,
      summary.cancelledAmount,
      cancelledAt,
      order.id,
      nextStatus,
      summary.cancelledAmount,
      cancelledAt,
    )
    .run()
  const changed = Number((updateResult.meta as { changes?: number } | undefined)?.changes || 0) > 0

  return {
    changed,
    ...summary,
    status: nextStatus,
    cancelledAt,
  }
}

const handlePaymentComplete = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  if (!env.PORTONE_API_SECRET) return json({ error: 'PORTONE_API_SECRET 설정이 필요합니다.' }, { status: 503 })

  const body = (await request.json()) as {
    paymentId?: string
  }
  const paymentId = String(body.paymentId || '').trim()
  if (!paymentId) return json({ error: '결제번호가 없습니다.' }, { status: 400 })

  const order = await env.DB!.prepare('SELECT * FROM paid_orders WHERE payment_id = ?').bind(paymentId).first<PaidOrderRow>()
  if (!order) return json({ error: '결제 대기 주문을 찾을 수 없습니다.' }, { status: 404 })
  const payment = await fetchPortOnePayment(paymentId, env)
  if (!payment) return json({ error: '포트원 결제 조회에 실패했습니다.' }, { status: 502 })
  if (payment.id && payment.id !== paymentId) {
    return json({ error: '포트원 결제번호와 예약 주문번호가 일치하지 않습니다.' }, { status: 400 })
  }

  const paidAmount = Number(payment.amount?.total ?? 0)
  const paymentStatus = String(payment.status || '').toUpperCase()
  if (paidAmount !== order.total_amount_krw) return json({ error: '실제 결제금액이 장바구니 금액과 일치하지 않습니다.' }, { status: 400 })

  const cancellationSummary = getCancellationSummary(payment)
  const cancellationStatus = getLocalCancellationStatus(cancellationSummary)
  if (cancellationStatus) {
    const syncResult = await syncOrderCancellation(env, order, payment)
    if (!syncResult.changed || cancellationStatus === 'cancel_pending') {
      return json({
        ok: true,
        status: cancellationStatus,
        cancelledAmountKrw: syncResult.cancelledAmount,
        message: cancellationStatus === 'cancel_pending'
          ? '환불 요청이 접수되었고 최종 처리 결과를 기다리는 중입니다.'
          : '환불 상태가 이미 예약 내역에 반영되어 있습니다.',
      })
    }

    const itemsResponse = await env
      .DB!.prepare('SELECT * FROM paid_order_items WHERE order_id = ? ORDER BY created_at ASC')
      .bind(order.id)
      .all<PaidOrderItemRow>()
    const cancellationOrder = {
      ...order,
      status: syncResult.status,
      cancelled_amount_krw: syncResult.cancelledAmount,
      cancelled_at: syncResult.cancelledAt,
    }
    const emailResult = await sendCancellationEmailFromOrder(env, cancellationOrder, itemsResponse.results || [])
    if (!emailResult.sent) {
      console.error('Order cancellation synced but email notification failed', {
        paymentId,
        status: syncResult.status,
        reason: emailResult.error || 'unknown',
      })
    }

    return json({
      ok: true,
      status: syncResult.status,
      cancelledAmountKrw: syncResult.cancelledAmount,
      notificationSent: emailResult.customerSent,
      customerNotificationSent: emailResult.customerSent,
      adminNotificationSent: emailResult.adminSent,
      message: syncResult.status === 'cancelled'
        ? '전액 환불이 예약 내역에 반영되었습니다.'
        : '부분 환불이 예약 내역에 반영되었습니다.',
    })
  }

  if (paymentStatus !== 'PAID') return json({ error: '결제가 완료된 상태가 아닙니다.' }, { status: 400 })
  if (order.status === 'paid') return json({ ok: true, message: '이미 결제 완료 처리된 예약입니다.' })
  if (order.status === 'cancelled' || order.status === 'partially_cancelled') {
    return json({ error: '이미 환불 처리된 예약은 다시 결제 완료로 변경할 수 없습니다.' }, { status: 409 })
  }

  await env
    .DB!.prepare("UPDATE paid_orders SET status = 'paid', paid_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(order.id)
    .run()

  const itemsResponse = await env
    .DB!.prepare('SELECT * FROM paid_order_items WHERE order_id = ? ORDER BY created_at ASC')
    .bind(order.id)
    .all<PaidOrderItemRow>()
  const emailResult = await sendPaidOrderEmailFromOrder(env, { ...order, status: 'paid' }, itemsResponse.results || [])
  if (!emailResult.sent) {
    console.error('Paid order completed but email notification failed', {
      paymentId,
      reason: emailResult.error || 'unknown',
    })
    const message = emailResult.adminSent && !emailResult.customerSent
      ? '결제가 완료되었고 예약이 저장되었습니다. 운영자 메일은 전송되었지만 구매자 확인 메일은 발송되지 않았습니다.'
      : emailResult.customerSent && !emailResult.adminSent
        ? '결제가 완료되었고 예약이 저장되었습니다. 구매자 메일은 전송되었지만 운영자 알림 메일은 발송되지 않았습니다.'
        : '결제가 완료되었고 예약이 저장되었습니다. 확인 메일 발송은 지연되고 있습니다.'
    return json({
      ok: true,
      notificationSent: emailResult.customerSent,
      customerNotificationSent: emailResult.customerSent,
      adminNotificationSent: emailResult.adminSent,
      message,
    })
  }

  return json({
    ok: true,
    notificationSent: true,
    customerNotificationSent: true,
    adminNotificationSent: true,
    message: '결제가 완료되었습니다. 예약 정보가 구매자와 운영자 이메일로 전송되었습니다.',
  })
}

const handlePaymentWebhook = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const webhook = await request.json() as {
    type?: string
    paymentId?: string
    data?: { paymentId?: string }
  }
  const paymentId = String(webhook.data?.paymentId || webhook.paymentId || '').trim()
  if (!paymentId) return json({ ok: true, ignored: true, message: '결제 관련 데이터가 아닌 웹훅은 무시했습니다.' })

  const order = await env.DB!.prepare('SELECT id FROM paid_orders WHERE payment_id = ?').bind(paymentId).first<{ id: string }>()
  if (!order) return json({ ok: true, ignored: true, message: '등록된 예약이 아닌 결제 웹훅은 무시했습니다.' })

  const completionRequest = new Request(request.url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ paymentId }),
  })
  return handlePaymentComplete(completionRequest, env)
}

const publicPaidOrder = (order: PaidOrderRow, items: PaidOrderItemRow[]) => ({
  paymentId: order.payment_id,
  status: order.status,
  totalAmountKrw: order.total_amount_krw,
  customerName: order.customer_name,
  createdAt: order.created_at,
  paidAt: order.paid_at,
  cancelledAmountKrw: order.cancelled_amount_krw || 0,
  cancelledAt: order.cancelled_at,
  items: items.map((item) => ({
    locationName: item.location_name,
    program: item.program,
    tourDate: item.tour_date,
    guests: item.guests,
    unitPriceKrw: item.unit_price_krw,
    lineTotalKrw: item.line_total_krw,
  })),
})

const getPublicPaidOrder = async (env: Env, order: PaidOrderRow) => {
  const itemsResponse = await env
    .DB!.prepare('SELECT * FROM paid_order_items WHERE order_id = ? ORDER BY created_at ASC')
    .bind(order.id)
    .all<PaidOrderItemRow>()

  return publicPaidOrder(order, itemsResponse.results || [])
}

const handleOrderHistory = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const userId = await getCurrentUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const ordersResponse = await env
    .DB!.prepare('SELECT * FROM paid_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 50')
    .bind(userId)
    .all<PaidOrderRow>()
  const orders = await Promise.all((ordersResponse.results || []).map((order) => getPublicPaidOrder(env, order)))

  return json({ orders })
}

const handleOrderLookup = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const body = (await request.json()) as { paymentId?: string; email?: string }
  const paymentId = String(body.paymentId || '').trim()
  const email = String(body.email || '').trim().toLowerCase()
  if (!paymentId || !email) return json({ error: '결제번호와 구매자 이메일이 필요합니다.' }, { status: 400 })

  const order = await env
    .DB!.prepare('SELECT * FROM paid_orders WHERE payment_id = ? AND lower(customer_email) = ?')
    .bind(paymentId, email)
    .first<PaidOrderRow>()
  if (!order) return json({ error: '일치하는 예약 내역을 찾을 수 없습니다.' }, { status: 404 })

  return json({ order: await getPublicPaidOrder(env, order) })
}

const handleOrderConfirmationEmail = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const body = (await request.json()) as { paymentId?: string; email?: string }
  const paymentId = String(body.paymentId || '').trim()
  const email = String(body.email || '').trim().toLowerCase()
  if (!paymentId || !email) return json({ error: '결제번호와 구매자 이메일이 필요합니다.' }, { status: 400 })

  const order = await env
    .DB!.prepare('SELECT * FROM paid_orders WHERE payment_id = ? AND lower(customer_email) = ?')
    .bind(paymentId, email)
    .first<PaidOrderRow>()
  if (!order) return json({ error: '일치하는 예약 내역을 찾을 수 없습니다.' }, { status: 404 })
  if (order.status !== 'paid') return json({ error: '아직 결제 완료로 확인되지 않은 예약입니다.' }, { status: 409 })

  const itemsResponse = await env
    .DB!.prepare('SELECT * FROM paid_order_items WHERE order_id = ? ORDER BY created_at ASC')
    .bind(order.id)
    .all<PaidOrderItemRow>()
  const emailResult = await sendPaidOrderEmailFromOrder(env, order, itemsResponse.results || [])
  if (!emailResult.sent) {
    return json({
      error: emailResult.error || '확인 메일 발송에 실패했습니다.',
      customerNotificationSent: emailResult.customerSent,
      adminNotificationSent: emailResult.adminSent,
    }, { status: 502 })
  }

  return json({ ok: true, message: '예약 확인 메일을 다시 발송했습니다.' })
}

const handleOrderCancellationEmail = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const body = (await request.json()) as { paymentId?: string; email?: string }
  const paymentId = String(body.paymentId || '').trim()
  const email = String(body.email || '').trim().toLowerCase()
  if (!paymentId || !email) return json({ error: '결제번호와 구매자 이메일이 필요합니다.' }, { status: 400 })

  const order = await env
    .DB!.prepare('SELECT * FROM paid_orders WHERE payment_id = ? AND lower(customer_email) = ?')
    .bind(paymentId, email)
    .first<PaidOrderRow>()
  if (!order) return json({ error: '일치하는 예약 내역을 찾을 수 없습니다.' }, { status: 404 })
  if (!['cancel_pending', 'partially_cancelled', 'cancelled'].includes(order.status)) {
    return json({ error: '아직 환불 처리된 예약이 아닙니다.' }, { status: 409 })
  }

  const itemsResponse = await env
    .DB!.prepare('SELECT * FROM paid_order_items WHERE order_id = ? ORDER BY created_at ASC')
    .bind(order.id)
    .all<PaidOrderItemRow>()
  const emailResult = await sendCancellationEmailFromOrder(env, order, itemsResponse.results || [])
  if (!emailResult.sent) {
    return json({
      error: emailResult.error || '환불 안내 메일 발송에 실패했습니다.',
      customerNotificationSent: emailResult.customerSent,
      adminNotificationSent: emailResult.adminSent,
    }, { status: 502 })
  }

  return json({ ok: true, message: '환불 안내 메일을 다시 발송했습니다.' })
}

const ensurePhotoWallet = async (env: Env, userId: string) => {
  const existing = await env
    .DB!.prepare('SELECT user_id, total_credits, used_credits FROM photo_credit_wallets WHERE user_id = ?')
    .bind(userId)
    .first<{ user_id: string; total_credits: number; used_credits: number }>()

  if (existing) return existing

  await env
    .DB!.prepare('INSERT INTO photo_credit_wallets (user_id, total_credits, used_credits) VALUES (?, ?, 0)')
    .bind(userId, FREE_PHOTO_CREDITS)
    .run()

  return { user_id: userId, total_credits: FREE_PHOTO_CREDITS, used_credits: 0 }
}

const publicPhotoJob = (job: {
  id: string
  original_file_name: string
  status: string
  error_message: string | null
  created_at: string
  completed_at: string | null
}) => ({
  id: job.id,
  originalFileName: job.original_file_name,
  status: job.status,
  errorMessage: job.error_message || '',
  createdAt: job.created_at,
  completedAt: job.completed_at || '',
  downloadUrl: job.status === 'completed' ? `/api/photo-enhance/jobs/${job.id}/download` : '',
})

const listPhotoJobs = async (env: Env, userId: string) => {
  const response = await env
    .DB!.prepare(
      `SELECT id, original_file_name, status, error_message, created_at, completed_at
       FROM photo_enhancement_jobs
       WHERE user_id = ?
       ORDER BY created_at DESC`,
    )
    .bind(userId)
    .all<{
      id: string
      original_file_name: string
      status: string
      error_message: string | null
      created_at: string
      completed_at: string | null
    }>()

  return (response.results || []).map(publicPhotoJob)
}

const handlePhotoSummary = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const wallet = await ensurePhotoWallet(env, userId)
  const jobs = await listPhotoJobs(env, userId)

  return json({
    wallet: {
      totalCredits: wallet.total_credits,
      usedCredits: wallet.used_credits,
      remainingCredits: Math.max(0, wallet.total_credits - wallet.used_credits),
    },
    jobs,
  })
}

const handlePhotoUpload = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const form = await request.formData()
  const marketingOptIn = form.get('marketingOptIn') === 'true' || form.get('marketingOptIn') === 'on'
  if (!marketingOptIn) {
    return json({ error: '무료 AI 사진 보정 티켓을 받으려면 광고성 이메일 수신에 동의해주세요.' }, { status: 400 })
  }

  const files = form.getAll('photos').filter((file): file is File => file instanceof File && file.size > 0)
  if (files.length === 0) return json({ error: '보정할 사진을 선택해주세요.' }, { status: 400 })
  if (files.length > MAX_ENHANCE_UPLOADS) {
    return json({ error: `한 번에 최대 ${MAX_ENHANCE_UPLOADS}장까지 업로드할 수 있습니다.` }, { status: 400 })
  }

  for (const file of files) {
    if (!file.type.startsWith('image/')) {
      return json({ error: '사진 파일만 업로드할 수 있습니다.' }, { status: 400 })
    }
    if (file.size > MAX_ENHANCE_IMAGE_BYTES) {
      return json({ error: '사진은 장당 2MB 이하로 업로드해주세요.' }, { status: 400 })
    }
  }

  const wallet = await ensurePhotoWallet(env, userId)
  const remaining = wallet.total_credits - wallet.used_credits
  if (remaining < files.length) {
    return json({ error: `남은 무료 보정 티켓은 ${remaining}장입니다.` }, { status: 400 })
  }

  await env
    .DB!.prepare(
      `UPDATE users
       SET marketing_opt_in_at = COALESCE(marketing_opt_in_at, CURRENT_TIMESTAMP),
           marketing_opt_in_source = 'photo_enhancement',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
    )
    .bind(userId)
    .run()

  const createdJobs = []
  for (const file of files) {
    const jobId = crypto.randomUUID()
    const extension = file.type.split('/')[1] || 'jpg'
    const originalKey = `photo-enhance/${userId}/${jobId}/original.${extension}`

    await env.CERT_BUCKET!.put(originalKey, file.stream(), {
      httpMetadata: { contentType: file.type },
    })

    await env
      .DB!.prepare(
        `INSERT INTO photo_enhancement_jobs (
          id,
          user_id,
          original_image_key,
          original_file_name,
          original_mime_type,
          original_size_bytes,
          status
        ) VALUES (?, ?, ?, ?, ?, ?, 'queued')`,
      )
      .bind(jobId, userId, originalKey, file.name || `photo-${createdJobs.length + 1}.${extension}`, file.type, file.size)
      .run()

    createdJobs.push(jobId)
  }

  await env
    .DB!.prepare(
      `UPDATE photo_credit_wallets
       SET used_credits = used_credits + ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = ?`,
    )
    .bind(files.length, userId)
    .run()

  const nextWallet = await ensurePhotoWallet(env, userId)
  const jobs = await listPhotoJobs(env, userId)

  return json({
    wallet: {
      totalCredits: nextWallet.total_credits,
      usedCredits: nextWallet.used_credits,
      remainingCredits: Math.max(0, nextWallet.total_credits - nextWallet.used_credits),
    },
    jobs,
    createdJobIds: createdJobs,
  })
}

const claimPhotoCouponCode = async (
  env: Env,
  rawCode: string,
  submissionId: string,
  email: string,
  phone: string,
  photoCount: number,
) => {
  const normalizedCode = normalizeCouponCode(rawCode)
  if (!normalizedCode || normalizedCode.length < 8) {
    return { error: json({ error: '쿠폰코드를 입력해주세요.' }, { status: 400 }) }
  }
  if (!Number.isInteger(photoCount) || photoCount < 1) {
    return { error: json({ error: '보정할 사진을 선택해주세요.' }, { status: 400 }) }
  }

  const codeHash = await sha256(normalizedCode)
  const coupon = await env
    .DB!.prepare('SELECT * FROM photo_coupon_codes WHERE code_hash = ?')
    .bind(codeHash)
    .first<PhotoCouponCodeRow>()

  if (!coupon) {
    return { error: json({ error: '유효하지 않은 쿠폰코드입니다.' }, { status: 404 }) }
  }
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) {
    return { error: json({ error: '만료된 쿠폰코드입니다.' }, { status: 410 }) }
  }
  const remaining = Math.max(0, coupon.max_uses - coupon.used_count)
  if (remaining <= 0) {
    return { error: json({ error: '이미 사용된 쿠폰코드입니다.' }, { status: 409 }) }
  }
  if (remaining < photoCount) {
    return { error: json({ error: `이 쿠폰의 남은 무료 보정권은 ${remaining}장입니다.` }, { status: 400 }) }
  }

  const result = await env
    .DB!.prepare(
      `UPDATE photo_coupon_codes
       SET used_count = used_count + ?,
           used_at = CURRENT_TIMESTAMP,
           used_by_email = ?,
           used_by_phone = ?,
           submission_id = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND used_count + ? <= max_uses`,
    )
    .bind(photoCount, email, normalizePhone(phone), submissionId, coupon.id, photoCount)
    .run()

  if (getD1Changes(result) === 0) {
    return { error: json({ error: '이 쿠폰의 남은 무료 보정권이 부족합니다.' }, { status: 409 }) }
  }

  return {
    couponId: coupon.id,
    formattedCode: formatCouponCode(rawCode),
    remainingPhotos: remaining - photoCount,
  }
}

const handlePhotoCouponApply = async (request: Request, env: Env, _ctx: WorkerExecutionContext) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const form = await request.formData()
  const couponCode = sanitizeText(form.get('couponCode'))
  const reservationNumber = sanitizeText(form.get('reservationNumber')) || ''
  const buyerName = sanitizeText(form.get('buyerName'))
  const phone = sanitizeText(form.get('phone'))
  const email = sanitizeText(form.get('email'))?.toLowerCase()
  const marketingOptIn = form.get('marketingOptIn') === 'true' || form.get('marketingOptIn') === 'on'

  if (!couponCode) {
    return json({ error: '카톡으로 받은 쿠폰코드를 입력해주세요.' }, { status: 400 })
  }
  if (!buyerName || !phone || !email) {
    return json({ error: '구매자명, 전화번호, 이메일을 입력해주세요.' }, { status: 400 })
  }
  if (!marketingOptIn) {
    return json({ error: '무료 보정권을 받으려면 광고성 이메일 수신에 동의해주세요.' }, { status: 400 })
  }

  const files = form.getAll('photos').filter((file): file is File => file instanceof File && file.size > 0)
  if (files.length === 0) return json({ error: '보정할 사진을 선택해주세요.' }, { status: 400 })
  if (files.length > MAX_ENHANCE_UPLOADS) {
    return json({ error: `무료 보정권은 최대 ${MAX_ENHANCE_UPLOADS}장까지 신청할 수 있습니다.` }, { status: 400 })
  }

  for (const file of files) {
    if (!file.type.startsWith('image/')) {
      return json({ error: '사진 파일만 업로드할 수 있습니다.' }, { status: 400 })
    }
    if (file.size > MAX_ENHANCE_IMAGE_BYTES) {
      return json({ error: '사진은 장당 2MB 이하로 업로드해주세요.' }, { status: 400 })
    }
  }

  const submissionId = crypto.randomUUID()
  const claimed = await claimPhotoCouponCode(env, couponCode, submissionId, email, phone, files.length)
  if (claimed.error) return claimed.error

  await env
    .DB!.prepare(
      `INSERT INTO photo_coupon_submissions (
        id,
        coupon_code_id,
        reservation_number,
        buyer_name,
        phone,
        email,
        marketing_opt_in_at,
        marketing_opt_in_source,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, 'naver_photo_coupon', 'queued')`,
    )
    .bind(submissionId, claimed.couponId, reservationNumber, buyerName, phone, email)
    .run()

  for (const file of files) {
    const jobId = crypto.randomUUID()
    const extension = file.type.split('/')[1] || 'jpg'
    const originalKey = `photo-coupon/${submissionId}/${jobId}/original.${extension}`
    const downloadToken = randomToken(24)

    await env.CERT_BUCKET!.put(originalKey, file.stream(), {
      httpMetadata: { contentType: file.type },
    })

    await env
      .DB!.prepare(
        `INSERT INTO photo_coupon_jobs (
          id,
          submission_id,
          original_image_key,
          original_file_name,
          original_mime_type,
          original_size_bytes,
          download_token,
          status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'queued')`,
      )
      .bind(jobId, submissionId, originalKey, file.name || `photo-${jobId}.${extension}`, file.type, file.size, downloadToken)
      .run()
  }

  return json({
    ok: true,
    submissionId,
    couponCode: claimed.formattedCode,
    remainingPhotos: claimed.remainingPhotos,
    message: `신청이 완료되었습니다. 쿠폰 잔여 보정권은 ${claimed.remainingPhotos}장입니다.`,
  }, { status: 201 })
}

const extractJobId = (pathname: string, suffix: string) => {
  const prefix = '/api/photo-enhance/jobs/'
  if (!pathname.startsWith(prefix) || !pathname.endsWith(suffix)) return ''
  return pathname.slice(prefix.length, pathname.length - suffix.length)
}

const enhanceWithOpenAI = async (env: Env, imageBuffer: ArrayBuffer, mimeType: string) => {
  const imageModel = selectOpenAIImageModel(env.OPENAI_IMAGE_MODEL)
  const prompt = [
    'Edit the provided underwater scuba diving photo like a careful Lightroom color correction, not like a generated illustration.',
    'Preserve the exact original composition, crop, aspect ratio, people, faces, masks, regulators, hoses, fins, scuba gear, logos, marine life, hand poses, background rocks/coral, and every object.',
    'Do not add, remove, replace, redraw, reshape, beautify, de-age, stylize, cartoonize, or reinterpret anything.',
    'Do not change facial identity, facial proportions, eyes, mask shape, hair, clothing color, animal shape, or object positions.',
    'Only apply realistic underwater photo correction: reduce green/blue color cast, restore clear natural blue water, lift exposure, brighten faces/hands/shadowed wetsuits, recover natural skin tones, improve local contrast, reduce haze, and gently clean fine underwater particulate noise.',
    'Keep blacks from becoming crushed, but keep wetsuit texture and logos natural.',
    'Recover coral, fish, turtle, and gear colors moderately without oversaturation.',
    'The result must look like the same customer snapshot after natural color grading, not an AI-created scene.',
    'Avoid HDR, heavy sharpening, fantasy colors, artificial lighting beams, plastic skin, changed facial features, or square cropping.',
    'Return only the enhanced image.',
  ].join(' ')

  const formData = new FormData()
  formData.append('model', imageModel)
  formData.append('prompt', prompt)
  formData.append('image[]', new Blob([imageBuffer], { type: mimeType }), 'underwater-photo.jpg')
  formData.append('output_format', 'jpeg')
  formData.append('quality', 'medium')
  formData.append('size', 'auto')
  formData.append('output_compression', '92')

  if (!imageModel.startsWith('gpt-image-2')) {
    formData.append('input_fidelity', 'high')
  }

  if (env.OPENAI_IMAGE_PROXY_URL) {
    const proxyResponse = await fetch(env.OPENAI_IMAGE_PROXY_URL, {
      method: 'POST',
      headers: env.OPENAI_IMAGE_PROXY_TOKEN
        ? { authorization: `Bearer ${env.OPENAI_IMAGE_PROXY_TOKEN}` }
        : undefined,
      body: formData,
    })

    const proxyData = await proxyResponse.json().catch(() => ({})) as {
      b64_json?: string
      mimeType?: string
      error?: unknown
      detail?: unknown
    }

    if (!proxyResponse.ok) {
      throw new Error(extractErrorMessage(proxyData, 'OpenAI 이미지 프록시 요청에 실패했습니다.'))
    }
    if (!proxyData.b64_json) {
      throw new Error('OpenAI 이미지 프록시가 보정 이미지를 반환하지 않았습니다.')
    }

    return {
      buffer: base64ToArrayBuffer(proxyData.b64_json),
      mimeType: proxyData.mimeType || 'image/jpeg',
    }
  }

  if (!env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY 또는 OPENAI_IMAGE_PROXY_URL 설정이 필요합니다.')
  }

  const response = await fetch(
    'https://api.openai.com/v1/images/edits',
    {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: formData,
    },
  )

  const data = await response.json() as {
    data?: Array<{ b64_json?: string }>
    output_format?: 'png' | 'webp' | 'jpeg'
    error?: { message?: string }
  }

  if (!response.ok) {
    throw new Error(data.error?.message || 'OpenAI 사진 보정 요청에 실패했습니다.')
  }

  const b64Json = data.data?.[0]?.b64_json
  if (!b64Json) {
    throw new Error('OpenAI가 보정 이미지를 반환하지 않았습니다.')
  }

  const outputFormat = data.output_format || 'jpeg'
  return {
    buffer: base64ToArrayBuffer(b64Json),
    mimeType: `image/${outputFormat === 'jpeg' ? 'jpeg' : outputFormat}`,
  }
}

const processPhotoCouponJob = async (env: Env, submissionId: string, job: PhotoCouponJobRow) => {
  await env
    .DB!.prepare("UPDATE photo_coupon_jobs SET status = 'processing', error_message = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(job.id)
    .run()

  try {
    const original = await env.CERT_BUCKET!.get(job.original_image_key)
    if (!original?.body) throw new Error('원본 사진을 찾을 수 없습니다.')

    const originalBuffer = await new Response(original.body).arrayBuffer()
    const enhanced = await enhanceWithOpenAI(env, originalBuffer, job.original_mime_type || original.httpMetadata?.contentType || 'image/jpeg')
    const extension = enhanced.mimeType.includes('png') ? 'png' : enhanced.mimeType.includes('webp') ? 'webp' : 'jpg'
    const enhancedKey = `photo-coupon/${submissionId}/${job.id}/enhanced.${extension}`

    await env.CERT_BUCKET!.put(enhancedKey, enhanced.buffer, {
      httpMetadata: { contentType: enhanced.mimeType },
    })

    await env
      .DB!.prepare(
        `UPDATE photo_coupon_jobs
         SET status = 'completed',
             enhanced_image_key = ?,
             enhanced_mime_type = ?,
             completed_at = CURRENT_TIMESTAMP,
             error_message = NULL,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
      )
      .bind(enhancedKey, enhanced.mimeType, job.id)
      .run()
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : String(caught)
    await env
      .DB!.prepare("UPDATE photo_coupon_jobs SET status = 'failed', error_message = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
      .bind(message, job.id)
      .run()
  }
}

const processPhotoCouponSubmission = async (env: Env, submissionId: string, origin: string) => {
  const submission = await env
    .DB!.prepare('SELECT * FROM photo_coupon_submissions WHERE id = ?')
    .bind(submissionId)
    .first<PhotoCouponSubmissionRow>()
  if (!submission) throw new Error('사진보정 신청을 찾을 수 없습니다.')

  await env
    .DB!.prepare("UPDATE photo_coupon_submissions SET status = 'processing', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(submissionId)
    .run()

  const jobResponse = await env
    .DB!.prepare('SELECT * FROM photo_coupon_jobs WHERE submission_id = ? ORDER BY created_at ASC')
    .bind(submissionId)
    .all<PhotoCouponJobRow>()
  const jobs = jobResponse.results || []

  for (const job of jobs) {
    if (job.status !== 'completed') await processPhotoCouponJob(env, submissionId, job)
  }

  const updatedJobsResponse = await env
    .DB!.prepare('SELECT * FROM photo_coupon_jobs WHERE submission_id = ? ORDER BY created_at ASC')
    .bind(submissionId)
    .all<PhotoCouponJobRow>()
  const updatedJobs = updatedJobsResponse.results || []
  const completedCount = updatedJobs.filter((job) => job.status === 'completed').length

  await env
    .DB!.prepare(
      `UPDATE photo_coupon_submissions
       SET status = ?,
           error_message = ?,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
    )
    .bind(completedCount === updatedJobs.length ? 'completed' : completedCount > 0 ? 'partial' : 'failed', completedCount > 0 ? null : '모든 사진 보정에 실패했습니다.', submissionId)
    .run()
}

const readVerifiedPhotoCouponSubmission = async (request: Request, env: Env, submissionId: string) => {
  if (!submissionId) return { response: json({ error: '신청 ID가 없습니다.' }, { status: 400 }) }

  const body = (await request.json().catch(() => ({}))) as { email?: string; phone?: string }
  const email = body.email?.trim().toLowerCase()
  const phone = normalizePhone(body.phone)
  if (!email || !phone) {
    return { response: json({ error: '이메일과 전화번호를 입력해주세요.' }, { status: 400 }) }
  }

  const submission = await env
    .DB!.prepare('SELECT * FROM photo_coupon_submissions WHERE id = ?')
    .bind(submissionId)
    .first<PhotoCouponSubmissionRow & { phone: string; error_message?: string | null }>()

  if (!submission || submission.email !== email || normalizePhone(submission.phone) !== phone) {
    return { response: json({ error: '신청 정보를 확인하지 못했습니다.' }, { status: 404 }) }
  }

  return { submission }
}

const handlePhotoCouponStatus = async (request: Request, env: Env, submissionId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const verified = await readVerifiedPhotoCouponSubmission(request, env, submissionId)
  if (verified.response) return verified.response
  const submission = verified.submission!

  const jobsResponse = await env
    .DB!.prepare('SELECT * FROM photo_coupon_jobs WHERE submission_id = ? ORDER BY created_at ASC')
    .bind(submissionId)
    .all<PhotoCouponJobRow>()
  const jobs = jobsResponse.results || []

  return json({
    ok: true,
    submission: {
      id: submission.id,
      status: submission.status,
      errorMessage: submission.error_message || null,
    },
    counts: {
      total: jobs.length,
      completed: jobs.filter((job) => job.status === 'completed').length,
      failed: jobs.filter((job) => job.status === 'failed').length,
      pending: jobs.filter((job) => job.status === 'queued' || job.status === 'processing').length,
    },
    jobs: jobs.map((job) => ({
      id: job.id,
      fileName: job.original_file_name,
      status: job.status,
      errorMessage: job.error_message,
      downloadUrl:
        job.status === 'completed' && job.enhanced_image_key
          ? `/api/photo-coupon/jobs/${encodeURIComponent(job.id)}/download?token=${encodeURIComponent(job.download_token)}`
          : '',
    })),
  })
}

const handlePhotoCouponProcessNext = async (request: Request, env: Env, submissionId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  if (!submissionId) return json({ error: '신청 ID가 없습니다.' }, { status: 400 })

  const body = (await request.json().catch(() => ({}))) as { email?: string; phone?: string }
  const email = body.email?.trim().toLowerCase()
  const phone = normalizePhone(body.phone)
  if (!email || !phone) {
    return json({ error: '이메일과 전화번호를 입력해주세요.' }, { status: 400 })
  }

  const submission = await env
    .DB!.prepare('SELECT * FROM photo_coupon_submissions WHERE id = ?')
    .bind(submissionId)
    .first<PhotoCouponSubmissionRow & { phone: string }>()

  if (!submission || submission.email !== email || normalizePhone(submission.phone) !== phone) {
    return json({ error: '신청 정보를 확인하지 못했습니다.' }, { status: 404 })
  }

  await env
    .DB!.prepare("UPDATE photo_coupon_submissions SET status = 'processing', error_message = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(submissionId)
    .run()

  const nextJob = await env
    .DB!.prepare(
      `SELECT * FROM photo_coupon_jobs
       WHERE submission_id = ? AND status != 'completed'
       ORDER BY created_at ASC
       LIMIT 1`,
    )
    .bind(submissionId)
    .first<PhotoCouponJobRow>()

  if (nextJob) await processPhotoCouponJob(env, submissionId, nextJob)

  const jobsResponse = await env
    .DB!.prepare('SELECT * FROM photo_coupon_jobs WHERE submission_id = ? ORDER BY created_at ASC')
    .bind(submissionId)
    .all<PhotoCouponJobRow>()
  const jobs = jobsResponse.results || []
  const completedCount = jobs.filter((job) => job.status === 'completed' && job.enhanced_image_key).length
  const pendingCount = jobs.filter((job) => job.status === 'queued' || job.status === 'processing').length
  const failedCount = jobs.filter((job) => job.status === 'failed').length

  if (pendingCount > 0) {
    return json({
      ok: true,
      status: 'processing',
      processedJobId: nextJob?.id || null,
      completedCount,
      failedCount,
      pendingCount,
      message: '사진 1장을 처리했습니다. 남은 사진 처리를 위해 한 번 더 호출해주세요.',
    })
  }

  if (completedCount === 0) {
    await env
      .DB!.prepare("UPDATE photo_coupon_submissions SET status = 'failed', error_message = '모든 사진 보정에 실패했습니다.', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
      .bind(submissionId)
      .run()
    return json({ error: '모든 사진 보정에 실패했습니다.', completedCount, failedCount }, { status: 502 })
  }

  await env
    .DB!.prepare(
      `UPDATE photo_coupon_submissions
       SET status = ?,
           error_message = NULL,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
    )
    .bind(failedCount > 0 ? 'partial' : 'completed', submissionId)
    .run()

  return json({
    ok: true,
    status: failedCount > 0 ? 'partial' : 'completed',
    completedCount,
    failedCount,
    pendingCount,
    message: '보정이 완료되었습니다. 아래 다운로드 버튼으로 바로 받을 수 있습니다.',
  })
}

const extractCouponJobId = (pathname: string) => {
  const prefix = '/api/photo-coupon/jobs/'
  const suffix = '/download'
  if (!pathname.startsWith(prefix) || !pathname.endsWith(suffix)) return ''
  return pathname.slice(prefix.length, pathname.length - suffix.length)
}

const extractCouponSubmissionId = (pathname: string, suffix: string) => {
  const prefix = '/api/photo-coupon/submissions/'
  if (!pathname.startsWith(prefix) || !pathname.endsWith(suffix)) return ''
  return pathname.slice(prefix.length, pathname.length - suffix.length)
}

const handlePhotoCouponDownload = async (request: Request, env: Env, jobId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const token = new URL(request.url).searchParams.get('token') || ''
  if (!jobId || !token) return json({ error: '다운로드 링크가 올바르지 않습니다.' }, { status: 400 })

  const job = await env
    .DB!.prepare(
      `SELECT enhanced_image_key, enhanced_mime_type, original_file_name, status, download_token
       FROM photo_coupon_jobs
       WHERE id = ?`,
    )
    .bind(jobId)
    .first<{
      enhanced_image_key: string | null
      enhanced_mime_type: string | null
      original_file_name: string
      status: string
      download_token: string
    }>()

  if (!job || job.download_token !== token) return json({ error: '다운로드 링크가 유효하지 않습니다.' }, { status: 404 })
  if (job.status !== 'completed' || !job.enhanced_image_key) {
    return json({ error: '아직 보정이 완료되지 않았습니다.' }, { status: 400 })
  }

  const object = await env.CERT_BUCKET!.get(job.enhanced_image_key)
  if (!object?.body) return json({ error: '보정 사진을 찾을 수 없습니다.' }, { status: 404 })

  const safeName = job.original_file_name.replace(/[^\w.\-가-힣]/g, '_')
  return new Response(object.body, {
    headers: {
      'content-type': job.enhanced_mime_type || object.httpMetadata?.contentType || 'image/jpeg',
      'content-disposition': `attachment; filename="enhanced-${safeName}"`,
      'cache-control': 'private, max-age=300',
    },
  })
}

const processPhotoJob = async (env: Env, userId: string, jobId: string) => {
  const job = await env
    .DB!.prepare('SELECT * FROM photo_enhancement_jobs WHERE id = ? AND user_id = ?')
    .bind(jobId, userId)
    .first<{
      id: string
      original_image_key: string
      original_mime_type: string
    }>()

  if (!job) throw new Error('작업을 찾을 수 없습니다.')

  try {
    const original = await env.CERT_BUCKET!.get(job.original_image_key)
    if (!original?.body) throw new Error('원본 사진을 찾을 수 없습니다.')

    const originalBuffer = await new Response(original.body).arrayBuffer()
    const enhanced = await enhanceWithOpenAI(env, originalBuffer, job.original_mime_type || original.httpMetadata?.contentType || 'image/jpeg')
    const extension = enhanced.mimeType.includes('png') ? 'png' : enhanced.mimeType.includes('webp') ? 'webp' : 'jpg'
    const enhancedKey = `photo-enhance/${userId}/${jobId}/enhanced.${extension}`

    await env.CERT_BUCKET!.put(enhancedKey, enhanced.buffer, {
      httpMetadata: { contentType: enhanced.mimeType },
    })

    await env
      .DB!.prepare(
        `UPDATE photo_enhancement_jobs
         SET status = 'completed',
             enhanced_image_key = ?,
             enhanced_mime_type = ?,
             completed_at = CURRENT_TIMESTAMP,
             error_message = NULL,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ?`,
      )
      .bind(enhancedKey, enhanced.mimeType, jobId, userId)
      .run()
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : String(caught)
    await env
      .DB!.prepare(
        `UPDATE photo_enhancement_jobs
         SET status = 'failed',
             error_message = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ?`,
      )
      .bind(message, jobId, userId)
      .run()

    throw caught
  }
}

const handlePhotoProcess = async (request: Request, env: Env, jobId: string, ctx: WorkerExecutionContext) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })
  if (!jobId) return json({ error: '작업 ID가 없습니다.' }, { status: 400 })

  const job = await env
    .DB!.prepare('SELECT * FROM photo_enhancement_jobs WHERE id = ? AND user_id = ?')
    .bind(jobId, userId)
    .first<{
      id: string
      original_image_key: string
      original_mime_type: string
      status: string
    }>()

  if (!job) return json({ error: '작업을 찾을 수 없습니다.' }, { status: 404 })
  if (job.status === 'completed') return handlePhotoSummary(request, env)
  if (job.status === 'processing') return handlePhotoSummary(request, env)

  await env
    .DB!.prepare(
      `UPDATE photo_enhancement_jobs
       SET status = 'processing',
           error_message = NULL,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
    )
    .bind(jobId, userId)
    .run()

  ctx.waitUntil(processPhotoJob(env, userId, jobId).catch((caught) => console.error(caught)))

  return handlePhotoSummary(request, env)
}

const handlePhotoDownload = async (request: Request, env: Env, jobId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError

  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const job = await env
    .DB!.prepare(
      `SELECT enhanced_image_key, enhanced_mime_type, original_file_name, status
       FROM photo_enhancement_jobs
       WHERE id = ? AND user_id = ?`,
    )
    .bind(jobId, userId)
    .first<{
      enhanced_image_key: string | null
      enhanced_mime_type: string | null
      original_file_name: string
      status: string
    }>()

  if (!job) return json({ error: '작업을 찾을 수 없습니다.' }, { status: 404 })
  if (job.status !== 'completed' || !job.enhanced_image_key) {
    return json({ error: '아직 보정이 완료되지 않았습니다.' }, { status: 400 })
  }

  const object = await env.CERT_BUCKET!.get(job.enhanced_image_key)
  if (!object?.body) return json({ error: '보정 사진을 찾을 수 없습니다.' }, { status: 404 })

  const safeName = job.original_file_name.replace(/[^\w.\-가-힣]/g, '_')
  return new Response(object.body, {
    headers: {
      'content-type': job.enhanced_mime_type || object.httpMetadata?.contentType || 'image/jpeg',
      'content-disposition': `attachment; filename="enhanced-${safeName}"`,
      'cache-control': 'private, max-age=60',
    },
  })
}

const ensureExpeditionInquiriesTable = async (env: Env) => {
  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS expedition_inquiries (
        id TEXT PRIMARY KEY,
        expedition_id TEXT NOT NULL,
        expedition_title TEXT NOT NULL,
        user_id TEXT,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        customer_email TEXT,
        guests INTEGER NOT NULL DEFAULT 1,
        diving_level TEXT,
        golf_level TEXT,
        preferred_window TEXT,
        memo TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    )
    .run()
}

const handleExpeditionSummary = async (_request: Request, env: Env) => {
  if (!env.DB) return json({ ok: true, counts: {} })
  try {
    await ensureExpeditionInquiriesTable(env)
    const rows = await env
      .DB.prepare(
        `SELECT expedition_id, COUNT(*) AS inquiry_count, COALESCE(SUM(guests), 0) AS guest_count
         FROM expedition_inquiries
         WHERE status != 'cancelled'
         GROUP BY expedition_id`,
      )
      .all<{ expedition_id: string; inquiry_count: number; guest_count: number }>()

    const counts: Record<string, { inquiries: number; guests: number }> = {}
    for (const row of rows.results || []) {
      counts[row.expedition_id] = {
        inquiries: Number(row.inquiry_count || 0),
        guests: Number(row.guest_count || 0),
      }
    }
    return json({ ok: true, counts })
  } catch (caught) {
    console.error('Expedition summary failed', caught)
    return json({ ok: true, counts: {} })
  }
}

const handleExpeditionInquiry = async (request: Request, env: Env) => {
  if (!env.DB) {
    return json({ error: 'Cloudflare D1 데이터베이스 설정이 필요합니다.' }, { status: 503 })
  }

  const body = (await request.json().catch(() => ({}))) as {
    expeditionId?: string
    expeditionTitle?: string
    customerName?: string
    customerPhone?: string
    customerEmail?: string
    guests?: number
    divingLevel?: string
    golfLevel?: string
    preferredWindow?: string
    memo?: string
  }

  const expeditionId = String(body.expeditionId || '').trim()
  const expeditionTitle = String(body.expeditionTitle || expeditionId).trim()
  const customerName = String(body.customerName || '').trim()
  const customerPhone = String(body.customerPhone || '').trim()
  const customerEmail = String(body.customerEmail || '').trim().toLowerCase()
  const guests = Number(body.guests || 1)
  const divingLevel = String(body.divingLevel || 'none').trim()
  const golfLevel = String(body.golfLevel || 'beginner').trim()
  const preferredWindow = String(body.preferredWindow || '').trim()
  const memo = String(body.memo || '').trim()

  if (!expeditionId || !customerName || !customerPhone) {
    return json({ error: '이름과 연락처를 입력해 주세요.' }, { status: 400 })
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 10) {
    return json({ error: '참여 희망 인원은 1명에서 10명 사이로 입력해 주세요.' }, { status: 400 })
  }

  await ensureExpeditionInquiriesTable(env)

  const userId = env.AUTH_SECRET ? await getCurrentUserId(request, env) : null
  const inquiryId = crypto.randomUUID()

  await env
    .DB.prepare(
      `INSERT INTO expedition_inquiries (
        id,
        expedition_id,
        expedition_title,
        user_id,
        customer_name,
        customer_phone,
        customer_email,
        guests,
        diving_level,
        golf_level,
        preferred_window,
        memo,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
    )
    .bind(
      inquiryId,
      expeditionId,
      expeditionTitle,
      userId || null,
      customerName,
      customerPhone,
      customerEmail || null,
      guests,
      divingLevel,
      golfLevel,
      preferredWindow || null,
      memo || null,
    )
    .run()

  let notificationSent = false
  if (env.RESEND_API_KEY && env.EMAIL_FROM) {
    try {
      const adminEmail = env.ORDER_NOTIFICATION_EMAIL || DEFAULT_ORDER_NOTIFICATION_EMAIL
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${env.RESEND_API_KEY}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          from: env.EMAIL_FROM,
          to: [adminEmail],
          subject: `[원정대 사전신청] ${customerName}님 (${guests}명) - ${expeditionTitle}`,
          html: `
            <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
              <h2>다이빙+골프 원정대 사전 신청이 접수되었습니다</h2>
              <p><strong>원정대:</strong> ${escapeHtml(expeditionTitle)}</p>
              <ul>
                <li><strong>신청자:</strong> ${escapeHtml(customerName)}</li>
                <li><strong>연락처:</strong> ${escapeHtml(customerPhone)}</li>
                <li><strong>이메일:</strong> ${escapeHtml(customerEmail || '미입력')}</li>
                <li><strong>희망 인원:</strong> ${guests}명</li>
                <li><strong>다이빙 레벨:</strong> ${escapeHtml(divingLevel)}</li>
                <li><strong>골프 수준:</strong> ${escapeHtml(golfLevel)}</li>
                <li><strong>선호 시기:</strong> ${escapeHtml(preferredWindow || '미입력')}</li>
                <li><strong>메모:</strong> ${escapeHtml(memo || '없음')}</li>
              </ul>
            </div>
          `,
        }),
      })
      notificationSent = response.ok
    } catch (caught) {
      console.error('Expedition inquiry admin notification failed', caught)
    }
  }

  return json(
    {
      ok: true,
      inquiryId,
      notificationSent,
      message: '사전 알림 및 얼리버드 신청이 접수되었습니다. 확정 일정과 견적을 가장 먼저 안내해 드릴게요!',
    },
    { status: 201 },
  )
}

type DiveLogRow = {
  id: string
  user_id: string
  dive_number: number | null
  branch_id: string
  dive_site: string
  dive_date: string
  max_depth_m: number | null
  dive_time_min: number | null
  visibility_m: number | null
  water_temp_c: number | null
  suit_type: string | null
  weight_kg: number | null
  tank_type: string | null
  buddy_or_guide: string | null
  marine_life: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

type CommunityPostRow = {
  id: string
  user_id: string
  author_name: string
  author_cert: string | null
  branch_id: string
  category: string
  title: string
  content: string
  travel_date: string | null
  visibility_m: number | null
  water_temp_c: number | null
  like_count: number
  comment_count: number
  created_at: string
}

type CommunityCommentRow = {
  id: string
  post_id: string
  user_id: string
  author_name: string
  author_cert: string | null
  content: string
  created_at: string
}

const VALID_SCUBA_BRANCHES = new Set([
  'cebu',
  'bohol',
  'kota-kinabalu',
  'bali',
  'nha-trang',
  'phu-quoc',
  'phuket',
])

const VALID_COMMUNITY_CATEGORIES = new Set(['buddy', 'condition', 'review', 'qna'])

const parseOptionalNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

const ensureScubaPlatformTables = async (env: Env) => {
  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS dive_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        dive_number INTEGER,
        branch_id TEXT NOT NULL,
        dive_site TEXT NOT NULL,
        dive_date TEXT NOT NULL,
        max_depth_m REAL,
        dive_time_min INTEGER,
        visibility_m REAL,
        water_temp_c REAL,
        suit_type TEXT,
        weight_kg REAL,
        tank_type TEXT,
        buddy_or_guide TEXT,
        marine_life TEXT,
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    )
    .run()

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS community_posts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_cert TEXT,
        branch_id TEXT NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        travel_date TEXT,
        visibility_m REAL,
        water_temp_c REAL,
        like_count INTEGER NOT NULL DEFAULT 0,
        comment_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    )
    .run()

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS community_comments (
        id TEXT PRIMARY KEY,
        post_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_cert TEXT,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    )
    .run()

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS community_post_likes (
        post_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (post_id, user_id)
      )`,
    )
    .run()
}

const mapDiveLog = (row: DiveLogRow) => ({
  id: row.id,
  diveNumber: row.dive_number,
  branchId: row.branch_id,
  diveSite: row.dive_site,
  diveDate: row.dive_date,
  maxDepthM: row.max_depth_m,
  diveTimeMin: row.dive_time_min,
  visibilityM: row.visibility_m,
  waterTempC: row.water_temp_c,
  suitType: row.suit_type || '',
  weightKg: row.weight_kg,
  tankType: row.tank_type || '',
  buddyOrGuide: row.buddy_or_guide || '',
  marineLife: row.marine_life || '',
  notes: row.notes || '',
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

const loadUserLogbook = async (env: Env, userId: string) => {
  const result = await env
    .DB!.prepare(
      `SELECT * FROM dive_logs
       WHERE user_id = ?
       ORDER BY dive_date DESC, created_at DESC`,
    )
    .bind(userId)
    .all<DiveLogRow>()

  const rows = result.results || []
  const logs = rows.map(mapDiveLog)
  const branches = new Set(rows.map((r) => r.branch_id).filter((id) => VALID_SCUBA_BRANCHES.has(id)))
  const stats = {
    totalDives: rows.length,
    maxDepthM: rows.reduce((max, r) => Math.max(max, Number(r.max_depth_m || 0)), 0),
    totalTimeMin: rows.reduce((sum, r) => sum + Number(r.dive_time_min || 0), 0),
    visitedBranches: branches.size,
  }
  return { logs, stats }
}

const handleLogbookList = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  await ensureScubaPlatformTables(env)
  const payload = await loadUserLogbook(env, userId)
  return json({ ok: true, ...payload })
}

const handleLogbookCreate = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
  const branchId = String(body.branchId || 'other').trim()
  const diveSite = String(body.diveSite || '').trim()
  const diveDate = String(body.diveDate || '').trim()

  if (!diveSite || !/^\d{4}-\d{2}-\d{2}$/.test(diveDate)) {
    return json({ error: '다이빙 포인트명과 날짜(YYYY-MM-DD)를 입력해 주세요.' }, { status: 400 })
  }
  const normalizedBranch = VALID_SCUBA_BRANCHES.has(branchId) ? branchId : 'other'

  await ensureScubaPlatformTables(env)
  const id = crypto.randomUUID()
  await env
    .DB!.prepare(
      `INSERT INTO dive_logs (
        id, user_id, dive_number, branch_id, dive_site, dive_date,
        max_depth_m, dive_time_min, visibility_m, water_temp_c,
        suit_type, weight_kg, tank_type, buddy_or_guide, marine_life, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      userId,
      parseOptionalNumber(body.diveNumber),
      normalizedBranch,
      diveSite.slice(0, 120),
      diveDate,
      parseOptionalNumber(body.maxDepthM),
      parseOptionalNumber(body.diveTimeMin),
      parseOptionalNumber(body.visibilityM),
      parseOptionalNumber(body.waterTempC),
      String(body.suitType || '').trim().slice(0, 60) || null,
      parseOptionalNumber(body.weightKg),
      String(body.tankType || '').trim().slice(0, 60) || null,
      String(body.buddyOrGuide || '').trim().slice(0, 80) || null,
      String(body.marineLife || '').trim().slice(0, 160) || null,
      String(body.notes || '').trim().slice(0, 1500) || null,
    )
    .run()

  const payload = await loadUserLogbook(env, userId)
  return json({ ok: true, id, ...payload }, { status: 201 })
}

const handleLogbookUpdate = async (request: Request, env: Env, logId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
  const branchId = String(body.branchId || 'other').trim()
  const diveSite = String(body.diveSite || '').trim()
  const diveDate = String(body.diveDate || '').trim()

  if (!diveSite || !/^\d{4}-\d{2}-\d{2}$/.test(diveDate)) {
    return json({ error: '다이빙 포인트명과 날짜(YYYY-MM-DD)를 입력해 주세요.' }, { status: 400 })
  }
  const normalizedBranch = VALID_SCUBA_BRANCHES.has(branchId) ? branchId : 'other'

  await ensureScubaPlatformTables(env)
  const result = await env
    .DB!.prepare(
      `UPDATE dive_logs
       SET dive_number = ?, branch_id = ?, dive_site = ?, dive_date = ?,
           max_depth_m = ?, dive_time_min = ?, visibility_m = ?, water_temp_c = ?,
           suit_type = ?, weight_kg = ?, tank_type = ?, buddy_or_guide = ?,
           marine_life = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
    )
    .bind(
      parseOptionalNumber(body.diveNumber),
      normalizedBranch,
      diveSite.slice(0, 120),
      diveDate,
      parseOptionalNumber(body.maxDepthM),
      parseOptionalNumber(body.diveTimeMin),
      parseOptionalNumber(body.visibilityM),
      parseOptionalNumber(body.waterTempC),
      String(body.suitType || '').trim().slice(0, 60) || null,
      parseOptionalNumber(body.weightKg),
      String(body.tankType || '').trim().slice(0, 60) || null,
      String(body.buddyOrGuide || '').trim().slice(0, 80) || null,
      String(body.marineLife || '').trim().slice(0, 160) || null,
      String(body.notes || '').trim().slice(0, 1500) || null,
      logId,
      userId,
    )
    .run()

  if (getD1Changes(result) === 0) {
    return json({ error: '수정할 다이빙 로그를 찾을 수 없습니다.' }, { status: 404 })
  }

  const payload = await loadUserLogbook(env, userId)
  return json({ ok: true, ...payload })
}

const handleLogbookDelete = async (request: Request, env: Env, logId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  await ensureScubaPlatformTables(env)
  const result = await env
    .DB!.prepare('DELETE FROM dive_logs WHERE id = ? AND user_id = ?')
    .bind(logId, userId)
    .run()

  if (getD1Changes(result) === 0) {
    return json({ error: '삭제할 다이빙 로그를 찾을 수 없습니다.' }, { status: 404 })
  }

  const payload = await loadUserLogbook(env, userId)
  return json({ ok: true, ...payload })
}

const getAuthorBadge = async (env: Env, userId: string) => {
  const user = await env.DB!.prepare('SELECT name FROM users WHERE id = ?').bind(userId).first<{ name: string }>()
  const profile = await env
    .DB!.prepare('SELECT certification_agency, certification_level FROM diver_profiles WHERE user_id = ?')
    .bind(userId)
    .first<{ certification_agency: string | null; certification_level: string | null }>()

  const authorName = user?.name || '다이버'
  const authorCert = [profile?.certification_agency, profile?.certification_level]
    .filter(Boolean)
    .join(' ')
    .trim()
  return { authorName, authorCert: authorCert || null }
}

const handleCommunityListPosts = async (request: Request, env: Env) => {
  if (!env.DB) return json({ ok: true, posts: [], branchCounts: {} })
  await ensureScubaPlatformTables(env)

  const url = new URL(request.url)
  const branch = url.searchParams.get('branch') || ''
  const category = url.searchParams.get('category') || ''
  const userId = env.AUTH_SECRET ? await getCurrentUserId(request, env) : null

  const conditions: string[] = []
  const bindings: unknown[] = []

  if (branch && VALID_SCUBA_BRANCHES.has(branch)) {
    conditions.push('branch_id = ?')
    bindings.push(branch)
  }
  if (category && VALID_COMMUNITY_CATEGORIES.has(category)) {
    conditions.push('category = ?')
    bindings.push(category)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const postsRes = await env
    .DB.prepare(`SELECT * FROM community_posts ${whereClause} ORDER BY created_at DESC LIMIT 60`)
    .bind(...bindings)
    .all<CommunityPostRow>()

  const countRes = await env
    .DB.prepare('SELECT branch_id, COUNT(*) AS cnt FROM community_posts GROUP BY branch_id')
    .all<{ branch_id: string; cnt: number }>()

  const branchCounts: Record<string, number> = {}
  for (const row of countRes.results || []) {
    branchCounts[row.branch_id] = Number(row.cnt || 0)
  }

  const likedPostIds = new Set<string>()
  if (userId) {
    const likesRes = await env
      .DB.prepare('SELECT post_id FROM community_post_likes WHERE user_id = ?')
      .bind(userId)
      .all<{ post_id: string }>()
    for (const row of likesRes.results || []) {
      likedPostIds.add(row.post_id)
    }
  }

  const posts = (postsRes.results || []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    authorName: row.author_name,
    authorCert: row.author_cert || '',
    branchId: row.branch_id,
    category: row.category,
    title: row.title,
    content: row.content,
    travelDate: row.travel_date || '',
    visibilityM: row.visibility_m,
    waterTempC: row.water_temp_c,
    likeCount: Number(row.like_count || 0),
    commentCount: Number(row.comment_count || 0),
    likedByMe: likedPostIds.has(row.id),
    isMine: Boolean(userId && row.user_id === userId),
    createdAt: row.created_at,
  }))

  return json({ ok: true, posts, branchCounts })
}

const handleCommunityCreatePost = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
  const branchId = String(body.branchId || '').trim()
  const category = String(body.category || 'qna').trim()
  const title = String(body.title || '').trim()
  const content = String(body.content || '').trim()
  const travelDate = String(body.travelDate || '').trim()

  if (!VALID_SCUBA_BRANCHES.has(branchId)) {
    return json({ error: '유효한 다이빙 지점을 선택해 주세요.' }, { status: 400 })
  }
  if (!VALID_COMMUNITY_CATEGORIES.has(category)) {
    return json({ error: '유효한 말머리를 선택해 주세요.' }, { status: 400 })
  }
  if (!title || !content) {
    return json({ error: '제목과 내용을 입력해 주세요.' }, { status: 400 })
  }

  await ensureScubaPlatformTables(env)
  const { authorName, authorCert } = await getAuthorBadge(env, userId)
  const id = crypto.randomUUID()

  await env
    .DB!.prepare(
      `INSERT INTO community_posts (
        id, user_id, author_name, author_cert, branch_id, category,
        title, content, travel_date, visibility_m, water_temp_c
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      userId,
      authorName,
      authorCert,
      branchId,
      category,
      title.slice(0, 140),
      content.slice(0, 3000),
      /^\d{4}-\d{2}-\d{2}$/.test(travelDate) ? travelDate : null,
      parseOptionalNumber(body.visibilityM),
      parseOptionalNumber(body.waterTempC),
    )
    .run()

  return json({ ok: true, id }, { status: 201 })
}

const handleCommunityDeletePost = async (request: Request, env: Env, postId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  await ensureScubaPlatformTables(env)
  const result = await env
    .DB!.prepare('DELETE FROM community_posts WHERE id = ? AND user_id = ?')
    .bind(postId, userId)
    .run()

  if (getD1Changes(result) === 0) {
    return json({ error: '삭제할 게시글을 찾을 수 없습니다.' }, { status: 404 })
  }

  await env.DB!.prepare('DELETE FROM community_comments WHERE post_id = ?').bind(postId).run()
  await env.DB!.prepare('DELETE FROM community_post_likes WHERE post_id = ?').bind(postId).run()
  return json({ ok: true })
}

const handleCommunityListComments = async (request: Request, env: Env, postId: string) => {
  if (!env.DB) return json({ ok: true, comments: [] })
  await ensureScubaPlatformTables(env)
  const userId = env.AUTH_SECRET ? await getCurrentUserId(request, env) : null

  const res = await env
    .DB.prepare('SELECT * FROM community_comments WHERE post_id = ? ORDER BY created_at ASC')
    .bind(postId)
    .all<CommunityCommentRow>()

  const comments = (res.results || []).map((row) => ({
    id: row.id,
    postId: row.post_id,
    userId: row.user_id,
    authorName: row.author_name,
    authorCert: row.author_cert || '',
    content: row.content,
    isMine: Boolean(userId && row.user_id === userId),
    createdAt: row.created_at,
  }))
  return json({ ok: true, comments })
}

const handleCommunityCreateComment = async (request: Request, env: Env, postId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as { content?: string }
  const content = String(body.content || '').trim()
  if (!content) return json({ error: '댓글 내용을 입력해 주세요.' }, { status: 400 })

  await ensureScubaPlatformTables(env)
  const exists = await env
    .DB!.prepare('SELECT id, comment_count FROM community_posts WHERE id = ?')
    .bind(postId)
    .first<{ id: string; comment_count: number }>()
  if (!exists) return json({ error: '게시글을 찾을 수 없습니다.' }, { status: 404 })

  const { authorName, authorCert } = await getAuthorBadge(env, userId)
  const id = crypto.randomUUID()
  const nowIso = new Date().toISOString()

  await env
    .DB!.prepare(
      `INSERT INTO community_comments (id, post_id, user_id, author_name, author_cert, content)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .bind(id, postId, userId, authorName, authorCert, content.slice(0, 1000))
    .run()

  await env
    .DB!.prepare('UPDATE community_posts SET comment_count = comment_count + 1 WHERE id = ?')
    .bind(postId)
    .run()

  return json(
    {
      ok: true,
      commentCount: Number(exists.comment_count || 0) + 1,
      comment: {
        id,
        postId,
        userId,
        authorName,
        authorCert: authorCert || '',
        content: content.slice(0, 1000),
        isMine: true,
        createdAt: nowIso,
      },
    },
    { status: 201 },
  )
}

const handleCommunityToggleLike = async (request: Request, env: Env, postId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  await ensureScubaPlatformTables(env)
  const exists = await env
    .DB!.prepare('SELECT id FROM community_posts WHERE id = ?')
    .bind(postId)
    .first<{ id: string }>()
  if (!exists) return json({ error: '게시글을 찾을 수 없습니다.' }, { status: 404 })

  const alreadyLiked = await env
    .DB!.prepare('SELECT post_id FROM community_post_likes WHERE post_id = ? AND user_id = ?')
    .bind(postId, userId)
    .first<{ post_id: string }>()

  let liked = false
  if (alreadyLiked) {
    await env
      .DB!.prepare('DELETE FROM community_post_likes WHERE post_id = ? AND user_id = ?')
      .bind(postId, userId)
      .run()
    await env
      .DB!.prepare('UPDATE community_posts SET like_count = MAX(0, like_count - 1) WHERE id = ?')
      .bind(postId)
      .run()
    liked = false
  } else {
    await env
      .DB!.prepare('INSERT INTO community_post_likes (post_id, user_id) VALUES (?, ?)')
      .bind(postId, userId)
      .run()
    await env
      .DB!.prepare('UPDATE community_posts SET like_count = like_count + 1 WHERE id = ?')
      .bind(postId)
      .run()
    liked = true
  }

  const updated = await env
    .DB!.prepare('SELECT like_count FROM community_posts WHERE id = ?')
    .bind(postId)
    .first<{ like_count: number }>()

  return json({ ok: true, liked, likeCount: Number(updated?.like_count || 0) })
}

const MAX_DIVE_MAP_IMAGE_BYTES = 10 * 1024 * 1024

const VALID_WORLD_MAP_SPOTS = new Set([
  'cebu',
  'bohol',
  'kota-kinabalu',
  'bali',
  'nha-trang',
  'phu-quoc',
  'phuket',
  'okinawa',
  'palau',
  'saipan',
  'maldives',
  'dahab',
])

const VALID_CURRENT_LEVELS = new Set(['calm', 'moderate', 'strong'])

const MARINE_DEX_KEYWORDS: Array<{ id: string; keywords: string[] }> = [
  { id: 'green-turtle', keywords: ['거북', '바다거북', '푸른바다거북', 'turtle'] },
  { id: 'hawksbill-turtle', keywords: ['매부리', 'hawksbill'] },
  { id: 'whale-shark', keywords: ['고래상어', 'whale shark'] },
  { id: 'manta-ray', keywords: ['만타', '만타레이', 'manta'] },
  { id: 'mola-mola', keywords: ['몰라몰라', '개복치', 'mola'] },
  { id: 'thresher-shark', keywords: ['환도상어', 'thresher'] },
  { id: 'eagle-ray', keywords: ['이글레이', '독수리가오리', 'eagle ray'] },
  { id: 'sardine-run', keywords: ['정어리', '정어리떼', 'sardine'] },
  { id: 'jackfish-school', keywords: ['잭피쉬', '잭피시', 'jackfish', 'trevally'] },
  { id: 'barracuda', keywords: ['바라쿠다', 'barracuda'] },
  { id: 'napoleon-wrasse', keywords: ['나폴레옹', 'napoleon'] },
  { id: 'bumphead-parrotfish', keywords: ['범프헤드', '패럿피쉬', 'bumphead'] },
  { id: 'clownfish', keywords: ['니모', '흰동가리', '아네모네', 'clownfish', 'nemo'] },
  { id: 'nudibranch', keywords: ['누디', '누디브랜치', '갯민숭달팽이', 'nudibranch'] },
  { id: 'pygmy-seahorse', keywords: ['피그미', '해마', 'seahorse', 'pygmy'] },
  { id: 'mandarinfish', keywords: ['만다린', 'mandarin'] },
  { id: 'lionfish', keywords: ['라이언피쉬', '라이언피시', '쏠배감펭', 'lionfish'] },
  { id: 'moray-eel', keywords: ['곰치', '모레이', 'moray'] },
  { id: 'frogfish', keywords: ['프로그피쉬', '프로그피시', '씬벵이', 'frogfish'] },
  { id: 'cuttlefish', keywords: ['갑오징어', '오징어', 'cuttlefish'] },
  { id: 'octopus', keywords: ['문어', 'octopus'] },
  { id: 'boxfish', keywords: ['박스피쉬', '거북복', '복어', 'boxfish'] },
  { id: 'garden-eel', keywords: ['가든일', '정원장어', 'garden eel'] },
  { id: 'ribbon-eel', keywords: ['리본일', 'ribbon eel'] },
]

const VALID_MARINE_SPECIES_IDS = new Set(MARINE_DEX_KEYWORDS.map((item) => item.id))

type DiveMapPhotoRow = {
  id: string
  user_id: string
  author_name: string
  author_cert: string | null
  spot_id: string
  dive_date: string
  caption: string
  visibility_m: number | null
  water_temp_c: number | null
  marine_life: string | null
  image_key: string
  mime_type: string
  like_count: number
  comment_count: number
  created_at: string
}

type DiveMapCommentRow = {
  id: string
  photo_id: string
  user_id: string
  author_name: string
  author_cert: string | null
  content: string
  created_at: string
}

type DiveConditionRow = {
  id: string
  user_id: string
  author_name: string
  author_cert: string | null
  spot_id: string
  report_date: string
  visibility_m: number
  water_temp_c: number
  current_level: string
  note: string | null
  created_at: string
}

const ensureWorldMapAndDexTables = async (env: Env) => {
  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS dive_map_photos (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_cert TEXT,
        spot_id TEXT NOT NULL,
        dive_date TEXT NOT NULL,
        caption TEXT NOT NULL,
        visibility_m REAL,
        water_temp_c REAL,
        marine_life TEXT,
        image_key TEXT NOT NULL,
        mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
        like_count INTEGER NOT NULL DEFAULT 0,
        comment_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    )
    .run()

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS dive_map_photo_comments (
        id TEXT PRIMARY KEY,
        photo_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_cert TEXT,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    )
    .run()

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS dive_map_photo_likes (
        photo_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (photo_id, user_id)
      )`,
    )
    .run()

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS dive_condition_reports (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_cert TEXT,
        spot_id TEXT NOT NULL,
        report_date TEXT NOT NULL,
        visibility_m REAL NOT NULL,
        water_temp_c REAL NOT NULL,
        current_level TEXT NOT NULL DEFAULT 'calm',
        note TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    )
    .run()

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS user_marine_dex (
        user_id TEXT NOT NULL,
        species_id TEXT NOT NULL,
        spotted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        verification_tier TEXT NOT NULL DEFAULT 'sighting',
        image_key TEXT,
        mime_type TEXT,
        spot_name TEXT,
        spotted_date TEXT,
        note TEXT,
        updated_at TEXT,
        PRIMARY KEY (user_id, species_id)
      )`,
    )
    .run()

  const dexAlterStatements = [
    "ALTER TABLE user_marine_dex ADD COLUMN verification_tier TEXT NOT NULL DEFAULT 'sighting'",
    'ALTER TABLE user_marine_dex ADD COLUMN image_key TEXT',
    'ALTER TABLE user_marine_dex ADD COLUMN mime_type TEXT',
    'ALTER TABLE user_marine_dex ADD COLUMN spot_name TEXT',
    'ALTER TABLE user_marine_dex ADD COLUMN spotted_date TEXT',
    'ALTER TABLE user_marine_dex ADD COLUMN note TEXT',
    'ALTER TABLE user_marine_dex ADD COLUMN updated_at TEXT',
  ]
  for (const sql of dexAlterStatements) {
    try {
      await env.DB!.prepare(sql).run()
    } catch {
      // column already exists
    }
  }

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS dive_point_stamps (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_cert TEXT,
        spot_id TEXT NOT NULL,
        point_name TEXT NOT NULL,
        activity_type TEXT NOT NULL DEFAULT 'scuba',
        condition_level TEXT NOT NULL DEFAULT 'clear',
        tags TEXT,
        dive_date TEXT NOT NULL,
        note TEXT,
        image_key TEXT,
        mime_type TEXT,
        verification_tier TEXT NOT NULL DEFAULT 'self',
        tour_code TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    )
    .run()

  try {
    await env
      .DB!.prepare("ALTER TABLE dive_point_stamps ADD COLUMN verification_tier TEXT NOT NULL DEFAULT 'self'")
      .run()
  } catch {
    // column already exists
  }
  try {
    await env.DB!.prepare('ALTER TABLE dive_point_stamps ADD COLUMN tour_code TEXT').run()
  } catch {
    // column already exists
  }

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS dive_tour_codes (
        code TEXT PRIMARY KEY,
        spot_id TEXT NOT NULL,
        label TEXT NOT NULL,
        expires_at TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    )
    .run()

  await env
    .DB!.prepare(
      `CREATE TABLE IF NOT EXISTS dive_trip_votes (
        spot_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (spot_id, user_id)
      )`,
    )
    .run()
}

const handleDiveMapSummary = async (env: Env) => {
  if (!env.DB) return json({ ok: true, summaries: {} })
  await ensureWorldMapAndDexTables(env)

  const photoCounts = await env
    .DB.prepare('SELECT spot_id, COUNT(*) AS cnt FROM dive_map_photos GROUP BY spot_id')
    .all<{ spot_id: string; cnt: number }>()

  const condStats = await env
    .DB.prepare(
      `SELECT spot_id,
              COUNT(*) AS cnt,
              ROUND(AVG(visibility_m), 1) AS avg_vis,
              ROUND(AVG(water_temp_c), 1) AS avg_temp,
              MAX(report_date) AS latest_date
       FROM dive_condition_reports
       GROUP BY spot_id`,
    )
    .all<{
      spot_id: string
      cnt: number
      avg_vis: number | null
      avg_temp: number | null
      latest_date: string | null
    }>()

  const summaries: Record<
    string,
    {
      photoCount: number
      conditionCount: number
      avgVisibilityM: number | null
      avgWaterTempC: number | null
      latestReportDate: string | null
    }
  > = {}

  const ensureEntry = (spotId: string) => {
    if (!summaries[spotId]) {
      summaries[spotId] = {
        photoCount: 0,
        conditionCount: 0,
        avgVisibilityM: null,
        avgWaterTempC: null,
        latestReportDate: null,
      }
    }
    return summaries[spotId]
  }

  for (const row of photoCounts.results || []) {
    ensureEntry(row.spot_id).photoCount = Number(row.cnt || 0)
  }
  for (const row of condStats.results || []) {
    const entry = ensureEntry(row.spot_id)
    entry.conditionCount = Number(row.cnt || 0)
    entry.avgVisibilityM = row.avg_vis != null ? Number(row.avg_vis) : null
    entry.avgWaterTempC = row.avg_temp != null ? Number(row.avg_temp) : null
    entry.latestReportDate = row.latest_date || null
  }

  return json({ ok: true, summaries })
}

const handleDiveMapListPhotos = async (request: Request, env: Env) => {
  if (!env.DB) return json({ ok: true, photos: [] })
  await ensureWorldMapAndDexTables(env)

  const url = new URL(request.url)
  const spotId = url.searchParams.get('spot') || ''
  if (!VALID_WORLD_MAP_SPOTS.has(spotId)) {
    return json({ ok: true, photos: [] })
  }

  const userId = env.AUTH_SECRET ? await getCurrentUserId(request, env) : null
  const rows = await env
    .DB.prepare(
      `SELECT * FROM dive_map_photos
       WHERE spot_id = ?
       ORDER BY dive_date DESC, created_at DESC
       LIMIT 50`,
    )
    .bind(spotId)
    .all<DiveMapPhotoRow>()

  const likedIds = new Set<string>()
  if (userId) {
    const likes = await env
      .DB.prepare('SELECT photo_id FROM dive_map_photo_likes WHERE user_id = ?')
      .bind(userId)
      .all<{ photo_id: string }>()
    for (const r of likes.results || []) likedIds.add(r.photo_id)
  }

  const photos = (rows.results || []).map((row) => ({
    id: row.id,
    spotId: row.spot_id,
    authorName: row.author_name,
    authorCert: row.author_cert || '',
    diveDate: row.dive_date,
    caption: row.caption,
    visibilityM: row.visibility_m,
    waterTempC: row.water_temp_c,
    marineLife: row.marine_life || '',
    imageUrl: `/api/dive-map/photos/${encodeURIComponent(row.id)}/image`,
    likeCount: Number(row.like_count || 0),
    commentCount: Number(row.comment_count || 0),
    likedByMe: likedIds.has(row.id),
    isMine: Boolean(userId && row.user_id === userId),
    createdAt: row.created_at,
  }))

  return json({ ok: true, photos })
}

const handleDiveMapUploadPhoto = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const form = await request.formData()
  const spotId = sanitizeText(form.get('spotId')) || ''
  const diveDate = sanitizeText(form.get('diveDate')) || ''
  const caption = sanitizeText(form.get('caption')) || ''
  const marineLife = sanitizeText(form.get('marineLife'))
  const visibilityM = sanitizeNumber(form.get('visibilityM'))
  const waterTempC = sanitizeNumber(form.get('waterTempC'))
  const file = form.get('photo')

  if (!VALID_WORLD_MAP_SPOTS.has(spotId)) {
    return json({ error: '유효한 다이빙 스팟을 선택해 주세요.' }, { status: 400 })
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(diveDate)) {
    return json({ error: '다이빙 날짜를 올바르게 입력해 주세요.' }, { status: 400 })
  }
  if (!caption) {
    return json({ error: '사진 설명을 입력해 주세요.' }, { status: 400 })
  }
  if (!(file instanceof File) || file.size === 0) {
    return json({ error: '업로드할 사진 파일을 선택해 주세요.' }, { status: 400 })
  }
  if (!file.type.startsWith('image/')) {
    return json({ error: '이미지 파일만 업로드할 수 있습니다.' }, { status: 400 })
  }
  if (file.size > MAX_DIVE_MAP_IMAGE_BYTES) {
    return json({ error: '사진은 10MB 이하로 업로드해 주세요.' }, { status: 400 })
  }

  await ensureWorldMapAndDexTables(env)
  const { authorName, authorCert } = await getAuthorBadge(env, userId)
  const id = crypto.randomUUID()
  const ext = file.type.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'jpg'
  const imageKey = `dive-map/${spotId}/${id}.${ext}`

  await env.CERT_BUCKET!.put(imageKey, file.stream(), {
    httpMetadata: { contentType: file.type },
  })

  await env
    .DB!.prepare(
      `INSERT INTO dive_map_photos (
        id, user_id, author_name, author_cert, spot_id, dive_date,
        caption, visibility_m, water_temp_c, marine_life, image_key, mime_type
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      userId,
      authorName,
      authorCert,
      spotId,
      diveDate,
      caption.slice(0, 600),
      visibilityM,
      waterTempC,
      marineLife ? marineLife.slice(0, 200) : null,
      imageKey,
      file.type,
    )
    .run()

  return json({ ok: true, id }, { status: 201 })
}

const handleDiveMapPhotoImage = async (env: Env, photoId: string) => {
  if (!env.DB || !env.CERT_BUCKET) return json({ error: 'Storage unavailable' }, { status: 503 })
  await ensureWorldMapAndDexTables(env)

  const row = await env
    .DB.prepare('SELECT image_key, mime_type FROM dive_map_photos WHERE id = ?')
    .bind(photoId)
    .first<{ image_key: string; mime_type: string }>()
  if (!row) return json({ error: '사진을 찾을 수 없습니다.' }, { status: 404 })

  const obj = await env.CERT_BUCKET.get(row.image_key)
  if (!obj?.body) return json({ error: '이미지 파일을 찾을 수 없습니다.' }, { status: 404 })

  return new Response(obj.body, {
    headers: {
      'content-type': row.mime_type || obj.httpMetadata?.contentType || 'image/jpeg',
      'cache-control': 'public, max-age=86400',
    },
  })
}

const handleDiveMapDeletePhoto = async (request: Request, env: Env, photoId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  await ensureWorldMapAndDexTables(env)
  const result = await env
    .DB!.prepare('DELETE FROM dive_map_photos WHERE id = ? AND user_id = ?')
    .bind(photoId, userId)
    .run()

  if (getD1Changes(result) === 0) {
    return json({ error: '삭제할 사진을 찾을 수 없습니다.' }, { status: 404 })
  }

  await env.DB!.prepare('DELETE FROM dive_map_photo_comments WHERE photo_id = ?').bind(photoId).run()
  await env.DB!.prepare('DELETE FROM dive_map_photo_likes WHERE photo_id = ?').bind(photoId).run()
  return json({ ok: true })
}

const handleDiveMapListComments = async (env: Env, photoId: string) => {
  if (!env.DB) return json({ ok: true, comments: [] })
  await ensureWorldMapAndDexTables(env)

  const rows = await env
    .DB.prepare('SELECT * FROM dive_map_photo_comments WHERE photo_id = ? ORDER BY created_at ASC')
    .bind(photoId)
    .all<DiveMapCommentRow>()

  const comments = (rows.results || []).map((row) => ({
    id: row.id,
    authorName: row.author_name,
    authorCert: row.author_cert || '',
    content: row.content,
    createdAt: row.created_at,
  }))

  return json({ ok: true, comments })
}

const handleDiveMapCreateComment = async (request: Request, env: Env, photoId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as { content?: string }
  const content = String(body.content || '').trim()
  if (!content) return json({ error: '댓글 내용을 입력해 주세요.' }, { status: 400 })

  await ensureWorldMapAndDexTables(env)
  const exists = await env
    .DB!.prepare('SELECT id, comment_count FROM dive_map_photos WHERE id = ?')
    .bind(photoId)
    .first<{ id: string; comment_count: number }>()
  if (!exists) return json({ error: '사진을 찾을 수 없습니다.' }, { status: 404 })

  const { authorName, authorCert } = await getAuthorBadge(env, userId)
  const id = crypto.randomUUID()
  const createdAt = new Date().toISOString()

  await env
    .DB!.prepare(
      `INSERT INTO dive_map_photo_comments (id, photo_id, user_id, author_name, author_cert, content)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .bind(id, photoId, userId, authorName, authorCert, content.slice(0, 600))
    .run()

  await env
    .DB!.prepare('UPDATE dive_map_photos SET comment_count = comment_count + 1 WHERE id = ?')
    .bind(photoId)
    .run()

  return json(
    {
      ok: true,
      commentCount: Number(exists.comment_count || 0) + 1,
      comment: {
        id,
        authorName,
        authorCert: authorCert || '',
        content: content.slice(0, 600),
        createdAt,
      },
    },
    { status: 201 },
  )
}

const handleDiveMapToggleLike = async (request: Request, env: Env, photoId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  await ensureWorldMapAndDexTables(env)
  const exists = await env
    .DB!.prepare('SELECT id FROM dive_map_photos WHERE id = ?')
    .bind(photoId)
    .first<{ id: string }>()
  if (!exists) return json({ error: '사진을 찾을 수 없습니다.' }, { status: 404 })

  const already = await env
    .DB!.prepare('SELECT photo_id FROM dive_map_photo_likes WHERE photo_id = ? AND user_id = ?')
    .bind(photoId, userId)
    .first<{ photo_id: string }>()

  let liked = false
  if (already) {
    await env
      .DB!.prepare('DELETE FROM dive_map_photo_likes WHERE photo_id = ? AND user_id = ?')
      .bind(photoId, userId)
      .run()
    await env
      .DB!.prepare('UPDATE dive_map_photos SET like_count = MAX(0, like_count - 1) WHERE id = ?')
      .bind(photoId)
      .run()
    liked = false
  } else {
    await env
      .DB!.prepare('INSERT INTO dive_map_photo_likes (photo_id, user_id) VALUES (?, ?)')
      .bind(photoId, userId)
      .run()
    await env
      .DB!.prepare('UPDATE dive_map_photos SET like_count = like_count + 1 WHERE id = ?')
      .bind(photoId)
      .run()
    liked = true
  }

  const updated = await env
    .DB!.prepare('SELECT like_count FROM dive_map_photos WHERE id = ?')
    .bind(photoId)
    .first<{ like_count: number }>()

  return json({ ok: true, liked, likeCount: Number(updated?.like_count || 0) })
}

const handleDiveMapListConditions = async (request: Request, env: Env) => {
  if (!env.DB) return json({ ok: true, reports: [] })
  await ensureWorldMapAndDexTables(env)

  const url = new URL(request.url)
  const spotId = url.searchParams.get('spot') || ''
  if (!VALID_WORLD_MAP_SPOTS.has(spotId)) return json({ ok: true, reports: [] })

  const rows = await env
    .DB.prepare(
      `SELECT * FROM dive_condition_reports
       WHERE spot_id = ?
       ORDER BY report_date DESC, created_at DESC
       LIMIT 50`,
    )
    .bind(spotId)
    .all<DiveConditionRow>()

  const reports = (rows.results || []).map((row) => ({
    id: row.id,
    spotId: row.spot_id,
    authorName: row.author_name,
    authorCert: row.author_cert || '',
    reportDate: row.report_date,
    visibilityM: Number(row.visibility_m),
    waterTempC: Number(row.water_temp_c),
    currentLevel: VALID_CURRENT_LEVELS.has(row.current_level) ? row.current_level : 'calm',
    note: row.note || '',
    createdAt: row.created_at,
  }))

  return json({ ok: true, reports })
}

const handleDiveMapCreateCondition = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
  const spotId = String(body.spotId || '').trim()
  const reportDate = String(body.reportDate || '').trim()
  const visibilityM = parseOptionalNumber(body.visibilityM)
  const waterTempC = parseOptionalNumber(body.waterTempC)
  const currentLevel = String(body.currentLevel || 'calm').trim()
  const note = String(body.note || '').trim()

  if (!VALID_WORLD_MAP_SPOTS.has(spotId)) {
    return json({ error: '유효한 다이빙 스팟을 선택해 주세요.' }, { status: 400 })
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reportDate)) {
    return json({ error: '날짜(YYYY-MM-DD)를 입력해 주세요.' }, { status: 400 })
  }
  if (visibilityM === null || visibilityM < 1 || visibilityM > 60) {
    return json({ error: '시야(m)를 1~60 사이로 입력해 주세요.' }, { status: 400 })
  }
  if (waterTempC === null || waterTempC < 5 || waterTempC > 36) {
    return json({ error: '수온(°C)을 5~36 사이로 입력해 주세요.' }, { status: 400 })
  }

  await ensureWorldMapAndDexTables(env)
  const { authorName, authorCert } = await getAuthorBadge(env, userId)
  const id = crypto.randomUUID()

  await env
    .DB!.prepare(
      `INSERT INTO dive_condition_reports (
        id, user_id, author_name, author_cert, spot_id, report_date,
        visibility_m, water_temp_c, current_level, note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      userId,
      authorName,
      authorCert,
      spotId,
      reportDate,
      visibilityM,
      waterTempC,
      VALID_CURRENT_LEVELS.has(currentLevel) ? currentLevel : 'calm',
      note ? note.slice(0, 400) : null,
    )
    .run()

  return json({ ok: true, id }, { status: 201 })
}

type UserMarineDexRow = {
  species_id: string
  verification_tier: string | null
  image_key: string | null
  mime_type: string | null
  spot_name: string | null
  spotted_date: string | null
  note: string | null
  spotted_at: string
  updated_at: string | null
}

const loadMarineDexState = async (env: Env, userId: string) => {
  await ensureScubaPlatformTables(env)
  await ensureWorldMapAndDexTables(env)

  const dexRes = await env
    .DB!.prepare(
      `SELECT species_id, verification_tier, image_key, mime_type, spot_name, spotted_date, note, spotted_at, updated_at
       FROM user_marine_dex
       WHERE user_id = ?`,
    )
    .bind(userId)
    .all<UserMarineDexRow>()

  const entries = (dexRes.results || [])
    .filter((r) => Boolean(r.image_key))
    .map((r) => ({
      speciesId: r.species_id,
      verificationTier: (r.verification_tier === 'selfie' ? 'selfie' : 'sighting') as 'sighting' | 'selfie',
      imageUrl: `/api/marine-dex/${encodeURIComponent(r.species_id)}/image?v=${encodeURIComponent(r.updated_at || r.spotted_at)}`,
      spotName: r.spot_name || '',
      spottedDate: r.spotted_date || '',
      note: r.note || '',
      updatedAt: r.updated_at || r.spotted_at,
    }))

  const manualIds = entries.map((e) => e.speciesId)

  const [logSpecies, photoSpecies, stampSpecies] = await Promise.all([
    env
      .DB!.prepare('SELECT marine_life FROM dive_logs WHERE user_id = ? AND marine_life IS NOT NULL')
      .bind(userId)
      .all<{ marine_life: string }>(),
    env
      .DB!.prepare('SELECT marine_life FROM dive_map_photos WHERE user_id = ? AND marine_life IS NOT NULL')
      .bind(userId)
      .all<{ marine_life: string }>(),
    env
      .DB!.prepare('SELECT tags, note FROM dive_point_stamps WHERE user_id = ?')
      .bind(userId)
      .all<{ tags: string | null; note: string | null }>(),
  ])

  const combinedText = [
    ...(logSpecies.results || []).map((r) => r.marine_life),
    ...(photoSpecies.results || []).map((r) => r.marine_life),
    ...(stampSpecies.results || []).map((r) => `${r.tags || ''} ${r.note || ''}`),
  ]
    .join(' ')
    .toLowerCase()

  const autoIds: string[] = []
  if (combinedText) {
    for (const species of MARINE_DEX_KEYWORDS) {
      if (species.keywords.some((kw) => combinedText.includes(kw.toLowerCase()))) {
        autoIds.push(species.id)
      }
    }
  }

  return { entries, manualIds, autoIds }
}

const handleMarineDexGet = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const state = await loadMarineDexState(env, userId)
  return json({ ok: true, ...state })
}

const handleMarineDexToggle = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })
  return json({ error: '해양생물 도감은 사진 업로드 인증으로만 등록할 수 있습니다.' }, { status: 400 })
}

const handleMarineDexVerify = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const form = await request.formData()
  const speciesId = sanitizeText(form.get('speciesId')) || ''
  const rawTier = sanitizeText(form.get('verificationTier')) || 'sighting'
  const verificationTier: 'sighting' | 'selfie' = rawTier === 'selfie' ? 'selfie' : 'sighting'
  const spotName = sanitizeText(form.get('spotName'))
  const rawSpottedDate = sanitizeText(form.get('spottedDate'))
  const spottedDate = rawSpottedDate && /^\d{4}-\d{2}-\d{2}$/.test(rawSpottedDate) ? rawSpottedDate : null
  const note = sanitizeText(form.get('note'))
  const fileEntry = form.get('photo')
  const photoFile = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null

  if (!VALID_MARINE_SPECIES_IDS.has(speciesId)) {
    return json({ error: '유효하지 않은 해양생물 항목입니다.' }, { status: 400 })
  }

  await ensureWorldMapAndDexTables(env)

  const existing = await env
    .DB!.prepare(
      'SELECT verification_tier, image_key, mime_type FROM user_marine_dex WHERE user_id = ? AND species_id = ?',
    )
    .bind(userId, speciesId)
    .first<{ verification_tier: string | null; image_key: string | null; mime_type: string | null }>()

  let imageKey = existing?.image_key || null
  let mimeType = existing?.mime_type || null

  if (photoFile) {
    if (!photoFile.type.startsWith('image/')) {
      return json({ error: '이미지 파일만 업로드할 수 있습니다.' }, { status: 400 })
    }
    if (photoFile.size > MAX_DIVE_MAP_IMAGE_BYTES) {
      return json({ error: '사진은 10MB 이하로 업로드해 주세요.' }, { status: 400 })
    }
    const ext = photoFile.type.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'jpg'
    imageKey = `marine-dex/${userId}/${speciesId}/${crypto.randomUUID()}.${ext}`
    mimeType = photoFile.type
    await env.CERT_BUCKET!.put(imageKey, photoFile.stream(), {
      httpMetadata: { contentType: photoFile.type },
    })
  } else {
    if (!imageKey) {
      return json({ error: '인증 사진을 선택해 주세요.' }, { status: 400 })
    }
    if (verificationTier === 'selfie' && existing?.verification_tier !== 'selfie') {
      return json(
        { error: '2단계 본인 인증으로 업그레이드하려면 얼굴이 함께 나온 새 사진을 올려주세요.' },
        { status: 400 },
      )
    }
  }

  await env
    .DB!.prepare(
      `INSERT INTO user_marine_dex (
        user_id, species_id, verification_tier, image_key, mime_type, spot_name, spotted_date, note, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, species_id) DO UPDATE SET
        verification_tier = excluded.verification_tier,
        image_key = excluded.image_key,
        mime_type = excluded.mime_type,
        spot_name = excluded.spot_name,
        spotted_date = excluded.spotted_date,
        note = excluded.note,
        updated_at = CURRENT_TIMESTAMP`,
    )
    .bind(
      userId,
      speciesId,
      verificationTier,
      imageKey,
      mimeType,
      spotName ? spotName.slice(0, 80) : null,
      spottedDate,
      note ? note.slice(0, 300) : null,
    )
    .run()

  const state = await loadMarineDexState(env, userId)
  return json({ ok: true, ...state })
}

const handleMarineDexImage = async (request: Request, env: Env, speciesId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  await ensureWorldMapAndDexTables(env)
  const row = await env
    .DB!.prepare('SELECT image_key, mime_type FROM user_marine_dex WHERE user_id = ? AND species_id = ?')
    .bind(userId, speciesId)
    .first<{ image_key: string | null; mime_type: string | null }>()

  if (!row || !row.image_key) {
    return json({ error: '인증 사진을 찾을 수 없습니다.' }, { status: 404 })
  }

  const obj = await env.CERT_BUCKET!.get(row.image_key)
  if (!obj?.body) {
    return json({ error: '이미지 파일을 찾을 수 없습니다.' }, { status: 404 })
  }

  return new Response(obj.body, {
    headers: {
      'content-type': row.mime_type || obj.httpMetadata?.contentType || 'image/jpeg',
      'cache-control': 'private, max-age=300',
    },
  })
}

const handleMarineDexDelete = async (request: Request, env: Env, speciesId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  await ensureWorldMapAndDexTables(env)
  await env
    .DB!.prepare('DELETE FROM user_marine_dex WHERE user_id = ? AND species_id = ?')
    .bind(userId, speciesId)
    .run()

  const state = await loadMarineDexState(env, userId)
  return json({ ok: true, ...state })
}

const VALID_ACTIVITY_TYPES = new Set(['scuba', 'skin', 'dsd'])
const VALID_STAMP_CONDITIONS = new Set(['clear', 'normal', 'cloudy'])

const OFFICIAL_BRANCH_TOUR_CODES: Record<string, string[]> = {
  cebu: ['PARKSCEBU', 'CEBU2026', 'CEBU26'],
  bohol: ['PARKSBOHOL', 'BOHOL2026', 'BOHOL26'],
  'kota-kinabalu': ['PARKSKK', 'KK2026', 'KOTA26'],
  bali: ['PARKSBALI', 'BALI2026', 'BALI26'],
  'nha-trang': ['PARKSNHATRANG', 'NHATRANG26', 'NHA26'],
  'phu-quoc': ['PARKSPHUQUOC', 'PHUQUOC26', 'PHU26'],
  phuket: ['PARKSPHUKET', 'PHUKET2026', 'PHUKET26'],
}

const UNIVERSAL_TOUR_CODES = new Set(['PARKSTOUR', 'PARKS2026', 'PARKS26'])

const normalizeTourCode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, '')

const verifyOfficialTourCode = async (env: Env, spotId: string, rawCode: string) => {
  const normalized = normalizeTourCode(rawCode)
  if (!normalized) return { valid: false, normalized: '' }
  if (UNIVERSAL_TOUR_CODES.has(normalized)) return { valid: true, normalized }
  const branchCodes = OFFICIAL_BRANCH_TOUR_CODES[spotId] || []
  if (branchCodes.includes(normalized)) return { valid: true, normalized }

  const dbCode = await env
    .DB!.prepare('SELECT code, spot_id, expires_at FROM dive_tour_codes WHERE code = ?')
    .bind(normalized)
    .first<{ code: string; spot_id: string; expires_at: string | null }>()
  if (dbCode) {
    const spotMatches = dbCode.spot_id === 'all' || dbCode.spot_id === spotId
    const notExpired = !dbCode.expires_at || new Date(dbCode.expires_at).getTime() >= Date.now()
    if (spotMatches && notExpired) return { valid: true, normalized }
  }
  return { valid: false, normalized }
}

type DivePointStampRow = {
  id: string
  user_id: string
  author_name: string
  author_cert: string | null
  spot_id: string
  point_name: string
  activity_type: string
  condition_level: string
  tags: string | null
  dive_date: string
  note: string | null
  image_key: string | null
  mime_type: string | null
  verification_tier?: string | null
  tour_code?: string | null
  created_at: string
}

const resolveStampTier = (row: DivePointStampRow): 'self' | 'photo' | 'official' => {
  if (row.verification_tier === 'official') return 'official'
  if (row.verification_tier === 'photo' || Boolean(row.image_key)) return 'photo'
  return 'self'
}

const mapDiveStamp = (row: DivePointStampRow) => ({
  id: row.id,
  userId: row.user_id,
  authorName: row.author_name,
  authorCert: row.author_cert || '',
  spotId: row.spot_id,
  pointName: row.point_name,
  activityType: VALID_ACTIVITY_TYPES.has(row.activity_type) ? row.activity_type : 'scuba',
  conditionLevel: VALID_STAMP_CONDITIONS.has(row.condition_level) ? row.condition_level : 'clear',
  tags: row.tags ? row.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
  diveDate: row.dive_date,
  note: row.note || '',
  imageUrl: row.image_key ? `/api/dive-passport/stamps/${encodeURIComponent(row.id)}/image` : '',
  verificationTier: resolveStampTier(row),
  tourCode: row.tour_code || '',
  createdAt: row.created_at,
})

const handleDivePassportGet = async (request: Request, env: Env) => {
  if (!env.DB) {
    return json({
      ok: true,
      pointStats: {},
      spotVotes: {},
      myVotes: [],
      myStamps: [],
      leaderboard: [],
      recentActivity: [],
    })
  }
  await ensureWorldMapAndDexTables(env)
  const userId = env.AUTH_SECRET ? await getCurrentUserId(request, env) : null

  const [allStampsRes, votesRes, leaderRes, myVotesRes] = await Promise.all([
    env.DB.prepare(
      `SELECT * FROM dive_point_stamps
       ORDER BY dive_date DESC, created_at DESC
       LIMIT 300`,
    ).all<DivePointStampRow>(),
    env.DB.prepare('SELECT spot_id, COUNT(*) AS cnt FROM dive_trip_votes GROUP BY spot_id').all<{
      spot_id: string
      cnt: number
    }>(),
    env.DB.prepare(
      `SELECT user_id,
              MAX(author_name) AS author_name,
              MAX(author_cert) AS author_cert,
              COUNT(*) AS stamp_count,
              COUNT(DISTINCT spot_id) AS spot_count,
              SUM(CASE WHEN verification_tier = 'official' THEN 1 ELSE 0 END) AS official_count
       FROM dive_point_stamps
       GROUP BY user_id
       ORDER BY official_count DESC, stamp_count DESC, spot_count DESC
       LIMIT 5`,
    ).all<{
      user_id: string
      author_name: string
      author_cert: string | null
      stamp_count: number
      spot_count: number
      official_count: number
    }>(),
    userId
      ? env.DB.prepare('SELECT spot_id FROM dive_trip_votes WHERE user_id = ?')
          .bind(userId)
          .all<{ spot_id: string }>()
      : Promise.resolve({ results: [] as { spot_id: string }[], success: true, meta: {} }),
  ])

  const allStamps = allStampsRes.results || []
  const pointStats: Record<
    string,
    Record<
      string,
      {
        stampCount: number
        officialCount: number
        photoCount: number
        latestDate: string | null
        latestCondition: string | null
        latestTags: string[]
        latestNote: string
        latestActivity: string | null
        latestImageUrl: string
        clearCount: number
        normalCount: number
        cloudyCount: number
      }
    >
  > = {}

  for (const row of allStamps) {
    if (!pointStats[row.spot_id]) pointStats[row.spot_id] = {}
    const existing = pointStats[row.spot_id][row.point_name]
    const cond = VALID_STAMP_CONDITIONS.has(row.condition_level) ? row.condition_level : 'clear'
    const tier = resolveStampTier(row)
    if (!existing) {
      pointStats[row.spot_id][row.point_name] = {
        stampCount: 1,
        officialCount: tier === 'official' ? 1 : 0,
        photoCount: tier === 'photo' ? 1 : 0,
        latestDate: row.dive_date,
        latestCondition: cond,
        latestTags: row.tags ? row.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        latestNote: row.note || '',
        latestActivity: VALID_ACTIVITY_TYPES.has(row.activity_type) ? row.activity_type : 'scuba',
        latestImageUrl: row.image_key ? `/api/dive-passport/stamps/${encodeURIComponent(row.id)}/image` : '',
        clearCount: cond === 'clear' ? 1 : 0,
        normalCount: cond === 'normal' ? 1 : 0,
        cloudyCount: cond === 'cloudy' ? 1 : 0,
      }
    } else {
      existing.stampCount += 1
      if (tier === 'official') existing.officialCount += 1
      else if (tier === 'photo') existing.photoCount += 1
      if (cond === 'clear') existing.clearCount += 1
      else if (cond === 'normal') existing.normalCount += 1
      else existing.cloudyCount += 1
      if (!existing.latestImageUrl && row.image_key) {
        existing.latestImageUrl = `/api/dive-passport/stamps/${encodeURIComponent(row.id)}/image`
      }
    }
  }

  const spotVotes: Record<string, number> = {}
  for (const row of votesRes.results || []) {
    spotVotes[row.spot_id] = Number(row.cnt || 0)
  }

  const myVotes = (myVotesRes.results || []).map((r) => r.spot_id)

  let myStamps: ReturnType<typeof mapDiveStamp>[] = []
  if (userId) {
    const myStampsRes = await env.DB.prepare(
      `SELECT * FROM dive_point_stamps
       WHERE user_id = ?
       ORDER BY dive_date DESC, created_at DESC`,
    )
      .bind(userId)
      .all<DivePointStampRow>()
    myStamps = (myStampsRes.results || []).map(mapDiveStamp)
  }

  const leaderboard = (leaderRes.results || []).map((row) => ({
    userId: row.user_id,
    authorName: row.author_name,
    authorCert: row.author_cert || '',
    stampCount: Number(row.stamp_count || 0),
    spotCount: Number(row.spot_count || 0),
    officialCount: Number(row.official_count || 0),
  }))

  const recentActivity = allStamps.slice(0, 8).map(mapDiveStamp)

  return json({
    ok: true,
    pointStats,
    spotVotes,
    myVotes,
    myStamps,
    leaderboard,
    recentActivity,
  })
}

const handleDivePassportStamp = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const contentType = request.headers.get('content-type') || ''
  let spotId = ''
  let pointName = ''
  let activityType = 'scuba'
  let conditionLevel = 'clear'
  let tags = ''
  let diveDate = ''
  let note = ''
  let rawTourCode = ''
  let photoFile: File | null = null

  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData()
    spotId = sanitizeText(form.get('spotId')) || ''
    pointName = sanitizeText(form.get('pointName')) || ''
    activityType = sanitizeText(form.get('activityType')) || 'scuba'
    conditionLevel = sanitizeText(form.get('conditionLevel')) || 'clear'
    tags = sanitizeText(form.get('tags')) || ''
    diveDate = sanitizeText(form.get('diveDate')) || ''
    note = sanitizeText(form.get('note')) || ''
    rawTourCode = sanitizeText(form.get('tourCode')) || ''
    const f = form.get('photo')
    if (f instanceof File && f.size > 0) photoFile = f
  } else {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
    spotId = String(body.spotId || '').trim()
    pointName = String(body.pointName || '').trim()
    activityType = String(body.activityType || 'scuba').trim()
    conditionLevel = String(body.conditionLevel || 'clear').trim()
    tags = Array.isArray(body.tags)
      ? body.tags.map((t) => String(t).trim()).filter(Boolean).join(', ')
      : String(body.tags || '').trim()
    diveDate = String(body.diveDate || '').trim()
    note = String(body.note || '').trim()
    rawTourCode = String(body.tourCode || '').trim()
  }

  if (!VALID_WORLD_MAP_SPOTS.has(spotId)) {
    return json({ error: '유효한 바다 지역을 선택해 주세요.' }, { status: 400 })
  }
  if (!pointName) {
    return json({ error: '포인트 이름을 확인해 주세요.' }, { status: 400 })
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(diveDate)) {
    return json({ error: '날짜(YYYY-MM-DD)를 올바르게 선택해 주세요.' }, { status: 400 })
  }
  if (!VALID_ACTIVITY_TYPES.has(activityType)) activityType = 'scuba'
  if (!VALID_STAMP_CONDITIONS.has(conditionLevel)) conditionLevel = 'clear'

  if (photoFile) {
    if (!photoFile.type.startsWith('image/')) {
      return json({ error: '사진 파일만 업로드할 수 있습니다.' }, { status: 400 })
    }
    if (photoFile.size > MAX_DIVE_MAP_IMAGE_BYTES) {
      return json({ error: '사진은 10MB 이하로 업로드해 주세요.' }, { status: 400 })
    }
  }

  await ensureWorldMapAndDexTables(env)

  let verificationTier: 'self' | 'photo' | 'official' = photoFile ? 'photo' : 'self'
  let verifiedTourCode: string | null = null

  if (rawTourCode) {
    const checked = await verifyOfficialTourCode(env, spotId, rawTourCode)
    if (!checked.valid) {
      return json(
        {
          error:
            '유효하지 않은 공식 투어 코드입니다. 코드를 다시 확인하거나 비워두고 일반/포토 인증으로 찍어주세요.',
        },
        { status: 400 },
      )
    }
    verificationTier = 'official'
    verifiedTourCode = checked.normalized
  }

  const { authorName, authorCert } = await getAuthorBadge(env, userId)
  const id = crypto.randomUUID()
  let imageKey: string | null = null
  let mimeType: string | null = null

  if (photoFile) {
    const ext = photoFile.type.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'jpg'
    imageKey = `passport/${spotId}/${id}.${ext}`
    mimeType = photoFile.type
    await env.CERT_BUCKET!.put(imageKey, photoFile.stream(), {
      httpMetadata: { contentType: photoFile.type },
    })
  }

  await env
    .DB!.prepare(
      `INSERT INTO dive_point_stamps (
        id, user_id, author_name, author_cert, spot_id, point_name,
        activity_type, condition_level, tags, dive_date, note, image_key, mime_type,
        verification_tier, tour_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      userId,
      authorName,
      authorCert,
      spotId,
      pointName.slice(0, 80),
      activityType,
      conditionLevel,
      tags ? tags.slice(0, 240) : null,
      diveDate,
      note ? note.slice(0, 400) : null,
      imageKey,
      mimeType,
      verificationTier,
      verifiedTourCode,
    )
    .run()

  return json({ ok: true, id, verificationTier }, { status: 201 })
}

const handleDivePassportStampImage = async (env: Env, stampId: string) => {
  if (!env.DB || !env.CERT_BUCKET) return json({ error: 'Storage unavailable' }, { status: 503 })
  await ensureWorldMapAndDexTables(env)

  const row = await env
    .DB.prepare('SELECT image_key, mime_type FROM dive_point_stamps WHERE id = ?')
    .bind(stampId)
    .first<{ image_key: string | null; mime_type: string | null }>()
  if (!row || !row.image_key) return json({ error: '사진을 찾을 수 없습니다.' }, { status: 404 })

  const obj = await env.CERT_BUCKET.get(row.image_key)
  if (!obj?.body) return json({ error: '이미지 파일을 찾을 수 없습니다.' }, { status: 404 })

  return new Response(obj.body, {
    headers: {
      'content-type': row.mime_type || obj.httpMetadata?.contentType || 'image/jpeg',
      'cache-control': 'public, max-age=86400',
    },
  })
}

const handleDivePassportDeleteStamp = async (request: Request, env: Env, stampId: string) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  await ensureWorldMapAndDexTables(env)
  const result = await env
    .DB!.prepare('DELETE FROM dive_point_stamps WHERE id = ? AND user_id = ?')
    .bind(stampId, userId)
    .run()

  if (getD1Changes(result) === 0) {
    return json({ error: '삭제할 도장을 찾을 수 없습니다.' }, { status: 404 })
  }

  return json({ ok: true })
}

const handleDivePassportVote = async (request: Request, env: Env) => {
  const setupError = requireBindings(env)
  if (setupError) return setupError
  const userId = await getAuthenticatedUserId(request, env)
  if (!userId) return json({ error: '로그인이 필요합니다.' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as { spotId?: string }
  const spotId = String(body.spotId || '').trim()
  if (!VALID_WORLD_MAP_SPOTS.has(spotId)) {
    return json({ error: '유효한 바다 지역을 선택해 주세요.' }, { status: 400 })
  }

  await ensureWorldMapAndDexTables(env)
  const existing = await env
    .DB!.prepare('SELECT spot_id FROM dive_trip_votes WHERE spot_id = ? AND user_id = ?')
    .bind(spotId, userId)
    .first<{ spot_id: string }>()

  let voted = false
  if (existing) {
    await env
      .DB!.prepare('DELETE FROM dive_trip_votes WHERE spot_id = ? AND user_id = ?')
      .bind(spotId, userId)
      .run()
    voted = false
  } else {
    await env
      .DB!.prepare('INSERT INTO dive_trip_votes (spot_id, user_id) VALUES (?, ?)')
      .bind(spotId, userId)
      .run()
    voted = true
  }

  const countRow = await env
    .DB!.prepare('SELECT COUNT(*) AS cnt FROM dive_trip_votes WHERE spot_id = ?')
    .bind(spotId)
    .first<{ cnt: number }>()

  return json({ ok: true, voted, voteCount: Number(countRow?.cnt || 0) })
}

export default {
  async fetch(request: Request, env: Env, ctx: WorkerExecutionContext): Promise<Response> {
    try {
      const url = new URL(request.url)

      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204 })
      }

      if (url.pathname === '/api/dive-passport' && request.method === 'GET') {
        return handleDivePassportGet(request, env)
      }
      if (url.pathname === '/api/dive-passport/stamp' && request.method === 'POST') {
        return handleDivePassportStamp(request, env)
      }
      const passportStampImageMatch = url.pathname.match(/^\/api\/dive-passport\/stamps\/([^/]+)\/image$/)
      if (passportStampImageMatch && request.method === 'GET') {
        return handleDivePassportStampImage(env, decodeURIComponent(passportStampImageMatch[1]))
      }
      const passportStampDeleteMatch = url.pathname.match(/^\/api\/dive-passport\/stamps\/([^/]+)$/)
      if (passportStampDeleteMatch && request.method === 'DELETE') {
        return handleDivePassportDeleteStamp(request, env, decodeURIComponent(passportStampDeleteMatch[1]))
      }
      if (url.pathname === '/api/dive-passport/vote' && request.method === 'POST') {
        return handleDivePassportVote(request, env)
      }

      if (url.pathname === '/api/dive-map/summary' && request.method === 'GET') {
        return handleDiveMapSummary(env)
      }
      if (url.pathname === '/api/dive-map/photos' && request.method === 'GET') {
        return handleDiveMapListPhotos(request, env)
      }
      if (url.pathname === '/api/dive-map/photos' && request.method === 'POST') {
        return handleDiveMapUploadPhoto(request, env)
      }
      const diveMapPhotoImageMatch = url.pathname.match(/^\/api\/dive-map\/photos\/([^/]+)\/image$/)
      if (diveMapPhotoImageMatch && request.method === 'GET') {
        return handleDiveMapPhotoImage(env, decodeURIComponent(diveMapPhotoImageMatch[1]))
      }
      const diveMapPhotoMatch = url.pathname.match(/^\/api\/dive-map\/photos\/([^/]+)$/)
      if (diveMapPhotoMatch && request.method === 'DELETE') {
        return handleDiveMapDeletePhoto(request, env, decodeURIComponent(diveMapPhotoMatch[1]))
      }
      const diveMapPhotoCommentsMatch = url.pathname.match(/^\/api\/dive-map\/photos\/([^/]+)\/comments$/)
      if (diveMapPhotoCommentsMatch) {
        const photoId = decodeURIComponent(diveMapPhotoCommentsMatch[1])
        if (request.method === 'GET') return handleDiveMapListComments(env, photoId)
        if (request.method === 'POST') return handleDiveMapCreateComment(request, env, photoId)
      }
      const diveMapPhotoLikeMatch = url.pathname.match(/^\/api\/dive-map\/photos\/([^/]+)\/like$/)
      if (diveMapPhotoLikeMatch && request.method === 'POST') {
        return handleDiveMapToggleLike(request, env, decodeURIComponent(diveMapPhotoLikeMatch[1]))
      }
      if (url.pathname === '/api/dive-map/conditions' && request.method === 'GET') {
        return handleDiveMapListConditions(request, env)
      }
      if (url.pathname === '/api/dive-map/conditions' && request.method === 'POST') {
        return handleDiveMapCreateCondition(request, env)
      }
      if (url.pathname === '/api/marine-dex' && request.method === 'GET') {
        return handleMarineDexGet(request, env)
      }
      if (url.pathname === '/api/marine-dex/toggle' && request.method === 'POST') {
        return handleMarineDexToggle(request, env)
      }
      if (url.pathname === '/api/marine-dex/verify' && request.method === 'POST') {
        return handleMarineDexVerify(request, env)
      }
      const marineDexImageMatch = url.pathname.match(/^\/api\/marine-dex\/([^/]+)\/image$/)
      if (marineDexImageMatch && request.method === 'GET') {
        return handleMarineDexImage(request, env, decodeURIComponent(marineDexImageMatch[1]))
      }
      const marineDexDeleteMatch = url.pathname.match(/^\/api\/marine-dex\/([^/]+)$/)
      if (marineDexDeleteMatch && request.method === 'DELETE') {
        return handleMarineDexDelete(request, env, decodeURIComponent(marineDexDeleteMatch[1]))
      }

      if (url.pathname === '/api/logbook' && request.method === 'GET') {
        return handleLogbookList(request, env)
      }
      if (url.pathname === '/api/logbook' && request.method === 'POST') {
        return handleLogbookCreate(request, env)
      }
      const logbookMatch = url.pathname.match(/^\/api\/logbook\/([^/]+)$/)
      if (logbookMatch) {
        const logId = decodeURIComponent(logbookMatch[1])
        if (request.method === 'PUT') return handleLogbookUpdate(request, env, logId)
        if (request.method === 'DELETE') return handleLogbookDelete(request, env, logId)
      }

      if (url.pathname === '/api/community/posts' && request.method === 'GET') {
        return handleCommunityListPosts(request, env)
      }
      if (url.pathname === '/api/community/posts' && request.method === 'POST') {
        return handleCommunityCreatePost(request, env)
      }
      const communityPostMatch = url.pathname.match(/^\/api\/community\/posts\/([^/]+)$/)
      if (communityPostMatch && request.method === 'DELETE') {
        return handleCommunityDeletePost(request, env, decodeURIComponent(communityPostMatch[1]))
      }
      const communityCommentsMatch = url.pathname.match(/^\/api\/community\/posts\/([^/]+)\/comments$/)
      if (communityCommentsMatch) {
        const postId = decodeURIComponent(communityCommentsMatch[1])
        if (request.method === 'GET') return handleCommunityListComments(request, env, postId)
        if (request.method === 'POST') return handleCommunityCreateComment(request, env, postId)
      }
      const communityLikeMatch = url.pathname.match(/^\/api\/community\/posts\/([^/]+)\/like$/)
      if (communityLikeMatch && request.method === 'POST') {
        return handleCommunityToggleLike(request, env, decodeURIComponent(communityLikeMatch[1]))
      }

      if (url.pathname === '/api/expeditions/summary' && request.method === 'GET') {
        return handleExpeditionSummary(request, env)
      }
      if (url.pathname === '/api/expeditions/inquiries' && request.method === 'POST') {
        return handleExpeditionInquiry(request, env)
      }

      if (url.pathname === '/api/auth/register' && request.method === 'POST') {
        return handleRegister(request, env, ctx)
      }
      if (url.pathname === '/api/auth/verify-email' && request.method === 'POST') {
        return handleVerifyEmail(request, env)
      }
      if (url.pathname === '/api/auth/resend-verification' && request.method === 'POST') {
        return handleResendVerification(request, env)
      }
      if (url.pathname === '/api/auth/login' && request.method === 'POST') {
        return handleLogin(request, env)
      }
      if (url.pathname === '/api/auth/logout' && request.method === 'POST') {
        return json({ ok: true }, { headers: { 'set-cookie': clearSessionCookie() } })
      }
      if (url.pathname === '/api/auth/me' && request.method === 'GET') {
        return handleMe(request, env)
      }
      if (url.pathname === '/api/profile' && request.method === 'PUT') {
        return handleProfileUpdate(request, env)
      }
      if (url.pathname === '/api/profile/certificate' && request.method === 'GET') {
        return handleCertificate(request, env)
      }
      if (url.pathname === '/api/orders/notify' && request.method === 'POST') {
        return handleOrderNotification(request, env)
      }
      if (url.pathname === '/api/orders/history' && request.method === 'GET') {
        return handleOrderHistory(request, env)
      }
      if (url.pathname === '/api/orders/lookup' && request.method === 'POST') {
        return handleOrderLookup(request, env)
      }
      if (url.pathname === '/api/orders/confirmation-email' && request.method === 'POST') {
        return handleOrderConfirmationEmail(request, env)
      }
      if (url.pathname === '/api/orders/cancellation-email' && request.method === 'POST') {
        return handleOrderCancellationEmail(request, env)
      }
      if (url.pathname === '/api/payments/config' && request.method === 'GET') {
        return handlePaymentConfig(request, env)
      }
      if (url.pathname === '/api/payments/prepare' && request.method === 'POST') {
        return handlePaymentPrepare(request, env)
      }
      if (url.pathname === '/api/payments/complete' && request.method === 'POST') {
        return handlePaymentComplete(request, env)
      }
      if (url.pathname === '/api/payments/webhook' && request.method === 'POST') {
        return handlePaymentWebhook(request, env)
      }
      if (url.pathname === '/api/photo-enhance/summary' && request.method === 'GET') {
        return handlePhotoSummary(request, env)
      }
      if (url.pathname === '/api/photo-enhance/jobs' && request.method === 'POST') {
        return handlePhotoUpload(request, env)
      }
      if (url.pathname === '/api/photo-coupon/apply' && request.method === 'POST') {
        return handlePhotoCouponApply(request, env, ctx)
      }

      const couponStatusSubmissionId = extractCouponSubmissionId(url.pathname, '/status')
      if (couponStatusSubmissionId && request.method === 'POST') {
        return handlePhotoCouponStatus(request, env, couponStatusSubmissionId)
      }

      const couponProcessSubmissionId = extractCouponSubmissionId(url.pathname, '/process-next')
      if (couponProcessSubmissionId && request.method === 'POST') {
        return handlePhotoCouponProcessNext(request, env, couponProcessSubmissionId)
      }

      const processJobId = extractJobId(url.pathname, '/process')
      if (processJobId && request.method === 'POST') {
        return handlePhotoProcess(request, env, processJobId, ctx)
      }

      const couponDownloadJobId = extractCouponJobId(url.pathname)
      if (couponDownloadJobId && request.method === 'GET') {
        return handlePhotoCouponDownload(request, env, couponDownloadJobId)
      }

      const downloadJobId = extractJobId(url.pathname, '/download')
      if (downloadJobId && request.method === 'GET') {
        return handlePhotoDownload(request, env, downloadJobId)
      }

      return json({ error: 'Not found' }, { status: 404 })
    } catch (caught) {
      console.error(caught)
      return json(
        {
          error: '서버 처리 중 오류가 발생했습니다.',
          detail: caught instanceof Error ? caught.message : String(caught),
        },
        { status: 500 },
      )
    }
  },
  async scheduled(_controller: ScheduledController, env: Env, ctx: WorkerExecutionContext): Promise<void> {
    ctx.waitUntil(
      sendDailyTrackingDigest(env).catch((caught) =>
        console.error('Daily tracking digest failed', caught),
      ),
    )
  },
}
