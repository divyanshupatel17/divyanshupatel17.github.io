import { useEffect, useState } from 'react'

export type BucketItem = { id: string; text: string; done: boolean; custom?: boolean }

const STORAGE_KEY = 'dp-bucket-list-v1'

const DEFAULT_ITEMS: BucketItem[] = [
  { id: 'code', text: 'Learn to code', done: true },
  { id: 'ship', text: 'Ship my own product', done: true },
  { id: 'football', text: 'Learn to play football', done: true },
  { id: 'paint', text: 'Painting', done: true },
  { id: 'craft', text: 'Crafting', done: true },
  { id: 'travel', text: 'Travel the world', done: false },
  { id: 'song', text: 'Make a song', done: false },
  { id: 'aurora', text: 'See the northern lights', done: false },
  { id: 'marathon', text: 'Run a marathon', done: false },
  { id: 'skydive', text: 'Go skydiving', done: false },
]

// Visitor edits live only in their own browser; storage can be blocked, so every access is guarded.
function loadItems(): BucketItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_ITEMS
    const parsed = JSON.parse(raw) as BucketItem[]
    return Array.isArray(parsed) && parsed.every((i) => typeof i.text === 'string') ? parsed : DEFAULT_ITEMS
  } catch {
    return DEFAULT_ITEMS
  }
}

/** Shared list state, so the pinned mini page and the opened page stay in sync. */
export function useBucketList() {
  const [items, setItems] = useState<BucketItem[]>(loadItems)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* storage blocked: the list still works for this visit */
    }
  }, [items])

  const toggle = (id: string) =>
    setItems((list) => list.map((i) => (i.id === id ? { ...i, done: !i.done } : i)))

  const remove = (id: string) => setItems((list) => list.filter((i) => i.id !== id))
  const addItem = (text: string) =>
    setItems((list) => [...list, { id: `c${Date.now()}`, text, done: false, custom: true }])
  const reset = () => setItems(DEFAULT_ITEMS)

  return {
    items,
    toggle,
    remove,
    addItem,
    reset,
    doneCount: items.filter((i) => i.done).length,
    edited: JSON.stringify(items) !== JSON.stringify(DEFAULT_ITEMS),
  }
}

export type BucketListState = ReturnType<typeof useBucketList>
