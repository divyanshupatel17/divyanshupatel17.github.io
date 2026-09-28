import { Plus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState, type CSSProperties, type FormEvent } from 'react'

import type { BucketListState } from '../hooks/use-bucket-list'
import { cn } from '../lib/utils'

/**
 * Every size is a multiple of --u, set by the parent: 1cqw when pinned inside the collage (so the
 * page scales with the photos), a fixed px value when it stands alone on narrow screens.
 */
const u = (n: number) => `calc(var(--u, 6px) * ${n})`
const ROW = 3.4

function HandBox({ faint }: { faint?: boolean }) {
  return (
    <svg
      viewBox="0 0 28 28"
      aria-hidden
      className={cn('shrink-0', faint ? 'text-ink/30' : 'text-ink/75')}
      style={{ width: u(2.1), height: u(2.1) }}
    >
      <path
        d="M4.5 5.2c5-1.4 13.6-1 18.9-.6.5 5.6.3 12.6-.2 18.4-6 .6-12.8.5-18.4.1-.5-5.8-.7-12.3-.3-17.9z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function HandCheck() {
  return (
    <svg
      viewBox="0 0 28 28"
      aria-hidden
      className="pointer-events-none absolute"
      style={{ width: u(2.8), height: u(2.8), left: u(0.1), top: u(-0.8) }}
    >
      <motion.path
        d="M6.5 14.5c2 1.6 3.6 3.8 5 6.3C15 13.6 20 7.2 26.5 2.5"
        fill="none"
        stroke="var(--red)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        exit={{ pathLength: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      />
    </svg>
  )
}

function HandStrike() {
  return (
    <svg
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      aria-hidden
      className="pointer-events-none absolute left-[-3%] top-1/2 w-[106%] -translate-y-1/2"
      style={{ height: u(1.2) }}
    >
      <motion.path
        d="M1 6c14-2.6 30-3.4 47-2.2 17 1.1 33 1.3 51-1.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        exit={{ pathLength: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      />
    </svg>
  )
}

/** Notebook page: tick, untick, add and remove right on the page. */
export function BucketList({
  list,
  className,
  style,
}: {
  list: BucketListState
  className?: string
  style?: CSSProperties
}) {
  const { items, toggle, remove, addItem, reset, doneCount, edited } = list
  const [draft, setDraft] = useState('')
  const inputId = useId()

  const add = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    addItem(text)
    setDraft('')
  }

  const text = { fontSize: u(2.4) }

  return (
    <div
      className={cn(
        'relative w-full rounded-[2px] bg-[#fffdf6] text-ink shadow-[0_16px_30px_-16px_rgba(0,0,0,0.55)]',
        className,
      )}
      style={{ padding: `${u(3)} ${u(2)} ${u(1.8)} ${u(5)}`, ...style }}
    >
      {/* punched holes and margin rule */}
      <div aria-hidden className="absolute bottom-0 top-0 flex flex-col justify-evenly" style={{ left: u(1.2) }}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="rounded-full bg-paper shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)]"
            style={{ width: u(1.3), height: u(1.3) }}
          />
        ))}
      </div>
      <span aria-hidden className="absolute bottom-0 top-0 w-px bg-red/45" style={{ left: u(3.6) }} />

      <header className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <h3 className="hand whitespace-nowrap leading-none" style={{ fontSize: u(3.6) }}>
            My Bucket List
          </h3>
          <span aria-hidden className="block w-[70%] -skew-x-12 bg-red" style={{ height: u(0.4), marginTop: u(0.6) }} />
        </div>
        <p className="hand shrink-0 leading-none text-ink/55" style={{ fontSize: u(1.9) }}>
          {doneCount} of {items.length} done
        </p>
      </header>

      <ul
        style={{
          marginTop: u(1.2),
          backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent calc(${u(ROW)} - 1px), rgb(96 140 196 / 30%) calc(${u(ROW)} - 1px), rgb(96 140 196 / 30%) ${u(ROW)})`,
        }}
      >
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout="position"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.2 }}
              className="group/item flex items-end"
              style={{ height: u(ROW) }}
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-end" style={{ gap: u(1), paddingBottom: u(0.35) }}>
                <input type="checkbox" checked={item.done} onChange={() => toggle(item.id)} className="peer sr-only" />
                <span className="relative rounded-sm peer-focus-visible:ring-2 peer-focus-visible:ring-red">
                  <HandBox />
                  <AnimatePresence>{item.done && <HandCheck />}</AnimatePresence>
                </span>
                <span
                  className={cn(
                    'hand relative min-w-0 truncate pr-1 leading-none transition-colors',
                    item.done ? 'text-ink/45' : 'text-ink',
                    item.custom && !item.done && 'text-[#1f3f8f]',
                  )}
                  style={text}
                >
                  {item.text}
                  <AnimatePresence>{item.done && <HandStrike />}</AnimatePresence>
                </span>
              </label>
              {item.custom && (
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  aria-label={`Remove ${item.text}`}
                  className="grid shrink-0 place-items-center rounded-full text-ink/40 transition-colors hover:bg-red hover:text-primary-foreground [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/item:opacity-100 focus-visible:opacity-100"
                  style={{ width: u(2.2), height: u(2.2), marginBottom: u(0.4) }}
                >
                  <X style={{ width: u(1.4), height: u(1.4) }} />
                </button>
              )}
            </motion.li>
          ))}
        </AnimatePresence>

        <li style={{ height: u(ROW) }}>
          <form onSubmit={add} className="flex h-full items-end" style={{ gap: u(1), paddingBottom: u(0.35) }}>
            <HandBox faint />
            <label htmlFor={inputId} className="sr-only">
              Add something to the bucket list
            </label>
            <input
              id={inputId}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={40}
              autoComplete="off"
              placeholder="add yours here..."
              className="hand min-w-0 flex-1 bg-transparent leading-none text-[#1f3f8f] outline-none placeholder:text-ink/30"
              style={text}
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Add to list"
              className="grid shrink-0 place-items-center rounded-full border border-ink/25 text-ink/70 transition-colors enabled:hover:border-red enabled:hover:bg-red enabled:hover:text-primary-foreground disabled:opacity-30"
              style={{ width: u(2.4), height: u(2.4) }}
            >
              <Plus style={{ width: u(1.5), height: u(1.5) }} />
            </button>
          </form>
        </li>
      </ul>

      <div className="flex items-center justify-between gap-2" style={{ marginTop: u(1) }}>
        <p className="hand leading-tight text-ink/50" style={{ fontSize: u(1.9) }}>
          tick, untick or add yours
        </p>
        {edited && (
          <button
            type="button"
            onClick={reset}
            className="font-mono uppercase tracking-widest text-ink/45 underline decoration-dotted underline-offset-2 transition-colors hover:text-red"
            style={{ fontSize: u(1.25) }}
          >
            Start over
          </button>
        )}
      </div>
    </div>
  )
}
