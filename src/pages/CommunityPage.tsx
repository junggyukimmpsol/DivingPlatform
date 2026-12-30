import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  FaCalendarAlt,
  FaCommentDots,
  FaHeart,
  FaPen,
  FaRegHeart,
  FaTimes,
  FaTrash,
  FaUsers,
  FaWater,
} from 'react-icons/fa'
import { useAuth } from '../contexts/AuthContext'
import {
  COMMUNITY_CATEGORY_META,
  CommunityBranchFilter,
  CommunityCategory,
  CommunityComment,
  CommunityPost,
  SCUBA_BRANCH_OPTIONS,
  ScubaBranchId,
  getBranchLabel,
} from '../types/scuba.types'

const VALID_BRANCH_IDS = new Set<string>(SCUBA_BRANCH_OPTIONS.map((b) => b.id))

const formatDateTime = (iso: string) => {
  if (!iso) return ''
  const date = new Date(iso.includes('T') ? iso : `${iso}Z`)
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10)
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

const CommunityPage: React.FC = () => {
  const { branchId } = useParams<{ branchId?: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const activeBranch: CommunityBranchFilter =
    branchId && VALID_BRANCH_IDS.has(branchId) ? (branchId as ScubaBranchId) : 'all'

  const [categoryFilter, setCategoryFilter] = useState<'all' | CommunityCategory>('all')
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [branchCounts, setBranchCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [isComposeOpen, setIsComposeOpen] = useState(false)
  const [composeBranch, setComposeBranch] = useState<ScubaBranchId>(
    activeBranch === 'all' ? 'cebu' : activeBranch,
  )
  const [composeCategory, setComposeCategory] = useState<CommunityCategory>('buddy')
  const [composeTitle, setComposeTitle] = useState('')
  const [composeContent, setComposeContent] = useState('')
  const [composeTravelDate, setComposeTravelDate] = useState('')
  const [composeVisibility, setComposeVisibility] = useState('')
  const [composeWaterTemp, setComposeWaterTemp] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [composeError, setComposeError] = useState<string | null>(null)

  const [expandedPostId, setExpandedPostId] = useState<string | null>(null)
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommunityComment[]>>({})
  const [commentInput, setCommentInput] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)

  const fetchPosts = async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (activeBranch !== 'all') params.set('branch', activeBranch)
      if (categoryFilter !== 'all') params.set('category', categoryFilter)
      const response = await fetch(`/api/community/posts?${params.toString()}`, {
        credentials: 'include',
      })
      const data = (await response.json().catch(() => ({}))) as {
        posts?: CommunityPost[]
        branchCounts?: Record<string, number>
        error?: string
      }
      if (!response.ok) {
        setError(data.error || '커뮤니티 게시글을 불러오지 못했습니다.')
      } else {
        setPosts(data.posts || [])
        if (data.branchCounts) setBranchCounts(data.branchCounts)
      }
    } catch {
      setError('네트워크 오류로 게시글을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
    if (activeBranch !== 'all') {
      setComposeBranch(activeBranch)
    }
  }, [activeBranch, categoryFilter])

  const loadComments = async (postId: string) => {
    try {
      const response = await fetch(`/api/community/posts/${postId}/comments`, {
        credentials: 'include',
      })
      const data = (await response.json().catch(() => ({}))) as { comments?: CommunityComment[] }
      if (response.ok) {
        setCommentsByPost((prev) => ({ ...prev, [postId]: data.comments || [] }))
      }
    } catch {
      // ignore transient comment load error
    }
  }

  const toggleExpandPost = (postId: string) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null)
      return
    }
    setExpandedPostId(postId)
    setCommentInput('')
    loadComments(postId)
  }

  const handleOpenCompose = () => {
    if (!user) {
      navigate('/auth?next=/community')
      return
    }
    setComposeBranch(activeBranch === 'all' ? 'cebu' : activeBranch)
    setComposeTitle('')
    setComposeContent('')
    setComposeTravelDate('')
    setComposeVisibility('')
    setComposeWaterTemp('')
    setComposeError(null)
    setIsComposeOpen(true)
  }

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!composeTitle.trim() || !composeContent.trim()) {
      setComposeError('제목과 내용을 입력해 주세요.')
      return
    }
    setSubmitting(true)
    setComposeError(null)
    try {
      const response = await fetch('/api/community/posts', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          branchId: composeBranch,
          category: composeCategory,
          title: composeTitle.trim(),
          content: composeContent.trim(),
          travelDate: composeCategory === 'buddy' ? composeTravelDate : '',
          visibilityM:
            composeCategory === 'condition' && composeVisibility ? Number(composeVisibility) : null,
          waterTempC:
            composeCategory === 'condition' && composeWaterTemp ? Number(composeWaterTemp) : null,
        }),
      })
      const data = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) {
        setComposeError(data.error || '글 작성 중 오류가 발생했습니다.')
      } else {
        setIsComposeOpen(false)
        await fetchPosts()
      }
    } catch {
      setComposeError('네트워크 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleLike = async (postId: string) => {
    if (!user) {
      navigate('/auth?next=/community')
      return
    }
    try {
      const response = await fetch(`/api/community/posts/${postId}/like`, {
        method: 'POST',
        credentials: 'include',
      })
      const data = (await response.json().catch(() => ({}))) as {
        liked?: boolean
        likeCount?: number
      }
      if (response.ok) {
        setPosts((prev) =>
          prev.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  likedByMe: Boolean(data.liked),
                  likeCount: typeof data.likeCount === 'number' ? data.likeCount : post.likeCount,
                }
              : post,
          ),
        )
      }
    } catch {
      // ignore
    }
  }

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm('이 게시글을 삭제하시겠습니까?')) return
    try {
      const response = await fetch(`/api/community/posts/${postId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (response.ok) {
        setPosts((prev) => prev.filter((p) => p.id !== postId))
        if (expandedPostId === postId) setExpandedPostId(null)
      }
    } catch {
      // ignore
    }
  }

  const handleAddComment = async (e: React.FormEvent, postId: string) => {
    e.preventDefault()
    if (!user) {
      navigate('/auth?next=/community')
      return
    }
    if (!commentInput.trim()) return
    setCommentSubmitting(true)
    try {
      const response = await fetch(`/api/community/posts/${postId}/comments`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ content: commentInput.trim() }),
      })
      const data = (await response.json().catch(() => ({}))) as {
        comment?: CommunityComment
        commentCount?: number
      }
      if (response.ok && data.comment) {
        setCommentsByPost((prev) => ({
          ...prev,
          [postId]: [...(prev[postId] || []), data.comment!],
        }))
        setPosts((prev) =>
          prev.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  commentCount:
                    typeof data.commentCount === 'number'
                      ? data.commentCount
                      : post.commentCount + 1,
                }
              : post,
          ),
        )
        setCommentInput('')
      }
    } finally {
      setCommentSubmitting(false)
    }
  }

  const activeBranchInfo = SCUBA_BRANCH_OPTIONS.find((b) => b.id === activeBranch)
  const totalPostCount = Object.values(branchCounts).reduce((sum, n) => sum + n, 0)

  return (
    <div className="min-h-screen bg-[#022c43] text-slate-100 pt-24 lg:pt-28 pb-20">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-cyan-500/20 border border-cyan-400/35 px-3.5 py-1 text-xs font-black text-cyan-200">
              <FaUsers />
              REGIONAL DIVER COMMUNITY
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black text-white">
              {activeBranchInfo
                ? `${activeBranchInfo.nameKo} 다이버 커뮤니티`
                : '7개 지점별 다이버 커뮤니티'}
            </h1>
            <p className="mt-2 text-sm text-cyan-100/80">
              동행 버디 모집, 현지 시야·수온 리포트, 포인트 후기, 장비·자격증 Q&A를 지점별 다이버들과 나눠보세요.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeBranchInfo && (
              <Link
                to={activeBranchInfo.path}
                className="px-4 py-2.5 rounded-full border border-white/20 hover:border-parks-gold text-sm font-bold text-cyan-100 hover:text-parks-gold transition"
              >
                {activeBranchInfo.nameKo} 투어 상품 보기 →
              </Link>
            )}
            <button
              type="button"
              onClick={handleOpenCompose}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm shadow-lg transition"
            >
              <FaPen size={12} />
              {user ? '새 글 작성하기' : '로그인하고 글쓰기'}
            </button>
          </div>
        </div>

        {/* 7-Branch Tabs */}
        <section className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => navigate('/community')}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-black transition ${
              activeBranch === 'all'
                ? 'bg-parks-gold text-[#053047]'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            전체 지역 ({totalPostCount})
          </button>
          {SCUBA_BRANCH_OPTIONS.map((branch) => {
            const count = branchCounts[branch.id] || 0
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => navigate(`/community/${branch.id}`)}
                className={`flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${
                  activeBranch === branch.id
                    ? 'bg-parks-gold text-[#053047]'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <img
                  src={`https://flagcdn.com/w40/${branch.flag}.png`}
                  alt={branch.nameKo}
                  className="h-3.5 w-3.5 rounded-full object-cover"
                />
                <span>{branch.nameKo}</span>
                {count > 0 && <span className="opacity-75">({count})</span>}
              </button>
            )
          })}
        </section>

        {/* Category Filter */}
        <section className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              categoryFilter === 'all'
                ? 'bg-white text-[#053047]'
                : 'bg-[#053047] text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            전체 주제
          </button>
          {(Object.keys(COMMUNITY_CATEGORY_META) as CommunityCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                categoryFilter === cat
                  ? 'bg-white text-[#053047]'
                  : 'bg-[#053047] text-slate-300 border border-white/10 hover:text-white'
              }`}
            >
              {COMMUNITY_CATEGORY_META[cat].label}
            </button>
          ))}
        </section>

        {error && (
          <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Posts Feed */}
        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-[#053047] p-12 text-center text-cyan-100/75">
            게시글을 불러오는 중...
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/20 bg-[#053047]/60 p-12 text-center">
            <FaWater className="mx-auto text-3xl text-parks-gold/80" />
            <h2 className="mt-4 text-xl font-black text-white">
              {activeBranchInfo
                ? `${activeBranchInfo.nameKo} 커뮤니티의 첫 글을 남겨보세요`
                : '아직 등록된 커뮤니티 글이 없습니다'}
            </h2>
            <p className="mt-2 max-w-lg mx-auto text-sm text-cyan-100/75">
              버디 동행 모집, 최근 다이빙 시야·수온 리포트, 포인트 후기나 장비 질문을 올리면 같은 지역을 찾는 다이버들과 바로 소통할 수 있습니다.
            </p>
            <button
              type="button"
              onClick={handleOpenCompose}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-parks-gold hover:bg-white text-[#053047] font-black text-sm shadow-lg transition"
            >
              <FaPen size={12} />첫 글 작성하기
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const catMeta = COMMUNITY_CATEGORY_META[post.category] || COMMUNITY_CATEGORY_META.qna
              const isExpanded = expandedPostId === post.id
              const comments = commentsByPost[post.id] || []

              return (
                <article
                  key={post.id}
                  className="rounded-2xl border border-white/10 bg-[#053047] p-6 shadow-xl transition hover:border-white/20"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${catMeta.badgeClass}`}>
                        {catMeta.label}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-bold text-white">
                        {getBranchLabel(post.branchId)}
                      </span>
                      {post.travelDate && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-xs font-bold text-cyan-200">
                          <FaCalendarAlt size={10} />
                          동행 희망: {post.travelDate}
                        </span>
                      )}
                      {(post.visibilityM != null || post.waterTempC != null) && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-200">
                          {[
                            post.visibilityM != null ? `시야 ${post.visibilityM}m` : null,
                            post.waterTempC != null ? `수온 ${post.waterTempC}°C` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-bold text-cyan-100">{post.authorName}</span>
                      {post.authorCert && (
                        <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] text-parks-gold">
                          {post.authorCert}
                        </span>
                      )}
                      <span>{formatDateTime(post.createdAt)}</span>
                      {post.isMine && (
                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.id)}
                          className="ml-1 p-1.5 rounded bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                          aria-label="게시글 삭제"
                        >
                          <FaTrash size={11} />
                        </button>
                      )}
                    </div>
                  </div>

                  <h2 className="mt-3 text-xl font-black text-white">{post.title}</h2>
                  <p className="mt-2 text-sm text-cyan-50/85 leading-6 whitespace-pre-line">
                    {post.content}
                  </p>

                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post.id)}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold transition ${
                        post.likedByMe ? 'text-rose-400' : 'text-slate-300 hover:text-rose-300'
                      }`}
                    >
                      {post.likedByMe ? <FaHeart /> : <FaRegHeart />}
                      <span>좋아요 {post.likeCount}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleExpandPost(post.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-parks-gold transition"
                    >
                      <FaCommentDots />
                      <span>댓글 {post.commentCount}</span>
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                      {comments.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          아직 댓글이 없습니다. 첫 댓글을 남겨보세요.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {comments.map((comment) => (
                            <div
                              key={comment.id}
                              className="rounded-xl bg-[#042436] border border-white/5 px-4 py-3"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-white">{comment.authorName}</span>
                                  {comment.authorCert && (
                                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-parks-gold">
                                      {comment.authorCert}
                                    </span>
                                  )}
                                </div>
                                <span className="text-slate-400">{formatDateTime(comment.createdAt)}</span>
                              </div>
                              <p className="mt-1.5 text-sm text-cyan-50/90 whitespace-pre-line">
                                {comment.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => handleAddComment(e, post.id)}
                        className="flex items-center gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          placeholder={
                            user
                              ? '댓글을 입력하세요...'
                              : '로그인 후 댓글을 작성할 수 있습니다.'
                          }
                          className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={commentSubmitting}
                          className="px-4 py-2 rounded-xl bg-parks-gold hover:bg-white disabled:opacity-60 text-[#053047] font-black text-xs transition"
                        >
                          등록
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </main>

      {/* Compose Modal */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-parks-gold/40 bg-[#042436] p-6 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="text-xl font-black text-white">커뮤니티 새 글 작성</h2>
              <button
                type="button"
                onClick={() => setIsComposeOpen(false)}
                className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-white"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="mt-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">지점 선택</label>
                  <select
                    value={composeBranch}
                    onChange={(e) => setComposeBranch(e.target.value as ScubaBranchId)}
                    className="w-full rounded-xl border border-white/15 bg-[#053047] px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  >
                    {SCUBA_BRANCH_OPTIONS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nameKo} ({b.countryKo})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">말머리</label>
                  <select
                    value={composeCategory}
                    onChange={(e) => setComposeCategory(e.target.value as CommunityCategory)}
                    className="w-full rounded-xl border border-white/15 bg-[#053047] px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  >
                    {(Object.keys(COMMUNITY_CATEGORY_META) as CommunityCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {COMMUNITY_CATEGORY_META[cat].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {composeCategory === 'buddy' && (
                <div>
                  <label className="block text-xs font-bold text-cyan-100 mb-1">
                    동행 희망 날짜 (선택)
                  </label>
                  <input
                    type="date"
                    value={composeTravelDate}
                    onChange={(e) => setComposeTravelDate(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-parks-gold focus:outline-none"
                  />
                </div>
              )}

              {composeCategory === 'condition' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-cyan-100 mb-1">체감 시야 (m)</label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={60}
                      value={composeVisibility}
                      onChange={(e) => setComposeVisibility(e.target.value)}
                      placeholder="예: 20"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-cyan-100 mb-1">수온 (°C)</label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={40}
                      value={composeWaterTemp}
                      onChange={(e) => setComposeWaterTemp(e.target.value)}
                      placeholder="예: 28"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1">
                  제목 <span className="text-parks-gold">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={composeTitle}
                  onChange={(e) => setComposeTitle(e.target.value)}
                  placeholder="예: 다음 주 보홀 발리카삭 펀다이빙 버디 구합니다!"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-cyan-100 mb-1">
                  내용 <span className="text-parks-gold">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  value={composeContent}
                  onChange={(e) => setComposeContent(e.target.value)}
                  placeholder="일정, 포인트 정보, 궁금한 점 등을 자유롭게 적어주세요."
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-parks-gold focus:outline-none"
                />
              </div>

              {composeError && (
                <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-200">
                  {composeError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsComposeOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-white/20 text-sm font-bold text-slate-300 hover:text-white"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-parks-gold hover:bg-white disabled:opacity-60 text-[#053047] font-black text-sm shadow-lg transition"
                >
                  {submitting ? '등록 중...' : '게시글 등록'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CommunityPage
