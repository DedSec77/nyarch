import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Comment as CommentType } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { VoteControl } from '@/components/ui/VoteControl'
import { timeAgo } from '@/lib/utils'
import { castVote } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

interface CommentProps {
  comment: CommentType
  depth: number
  onReply: (parentId: string, body: string) => Promise<void>
  onVoteLocal: (commentId: string, v: -1 | 1) => void
}

const DEPTH_COLORS = ['#00ff9c', '#22d3ee', '#ff2fb9', '#ffb000', '#ff3b5c']

export function Comment({ comment, depth, onReply, onVoteLocal }: CommentProps) {
  const { user } = useAuth()
  const [replying, setReplying] = useState(false)
  const [text, setText] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const [busy, setBusy] = useState(false)

  const accent = DEPTH_COLORS[depth % DEPTH_COLORS.length]

  function vote(v: -1 | 1) {
    if (!user) return
    onVoteLocal(comment.id, v)
    castVote('comment', comment.id, v)
  }

  async function send() {
    if (!text.trim()) return
    setBusy(true)
    await onReply(comment.id, text.trim())
    setBusy(false)
    setText('')
    setReplying(false)
  }

  return (
    <div className="mt-3">
      <div
        className="border-l-2 pl-3"
        style={{ borderColor: depth === 0 ? 'transparent' : accent + '55' }}
      >
        <div className="flex items-center gap-2 text-xs text-ink-faint">
          <button onClick={() => setCollapsed((c) => !c)} className="hover:text-ink">
            [{collapsed ? '+' : '−'}]
          </button>
          <Link to={`/u/${comment.author?.username}`} className="flex items-center gap-1.5 hover:text-ink">
            <Avatar src={comment.author?.avatar_url} name={comment.author?.display_name ?? '?'} size={18} />
            <span className="text-ink-dim">@{comment.author?.username}</span>
          </Link>
          <span>· {timeAgo(comment.created_at)} ago</span>
          <span>·</span>
          <span className={comment.score && comment.score > 0 ? 'text-neon-green' : ''}>
            {comment.score ?? 0} pts
          </span>
        </div>

        {!collapsed && (
          <>
            <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{comment.body}</p>
            <div className="mt-1 flex items-center gap-3 text-xs text-ink-faint">
              <VoteControl
                score={comment.score ?? 0}
                myVote={comment.my_vote ?? 0}
                onVote={vote}
                horizontal
                disabled={!user}
              />
              {user && (
                <button onClick={() => setReplying((r) => !r)} className="hover:text-neon-cyan">
                  ↳ reply
                </button>
              )}
            </div>

            {replying && (
              <div className="mt-2">
                <textarea
                  autoFocus
                  rows={2}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="input resize-y text-sm"
                  placeholder="ответ…"
                />
                <div className="mt-1 flex gap-2">
                  <button onClick={send} disabled={busy} className="btn btn-primary py-1 text-xs">
                    {busy ? '…' : 'send'}
                  </button>
                  <button onClick={() => setReplying(false)} className="btn btn-ghost py-1 text-xs">
                    cancel
                  </button>
                </div>
              </div>
            )}

            {comment.replies?.map((r) => (
              <Comment key={r.id} comment={r} depth={depth + 1} onReply={onReply} onVoteLocal={onVoteLocal} />
            ))}
          </>
        )}
      </div>
    </div>
  )
}
