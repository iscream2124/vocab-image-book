'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import WordInput from './WordInput'
import WordCard from './WordCard'

export type Word = {
  id: string
  word: string
  image_url: string | null
  status: 'pending' | 'generating' | 'done' | 'error'
  created_at: string
}

type Props = {
  initialWords: Word[]
  userEmail: string
}

export default function VocabBook({ initialWords, userEmail }: Props) {
  const [words, setWords] = useState<Word[]>(initialWords)
  const [generatingIds, setGeneratingIds] = useState<Set<string>>(new Set())
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const generateImage = useCallback(async (wordId: string, word: string) => {
    setGeneratingIds((prev) => new Set(prev).add(wordId))
    setWords((prev) =>
      prev.map((w) => (w.id === wordId ? { ...w, status: 'generating' } : w))
    )

    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wordId, word }),
      })
      const data = await res.json()

      if (res.ok) {
        setWords((prev) =>
          prev.map((w) =>
            w.id === wordId ? { ...w, image_url: data.imageUrl, status: 'done' } : w
          )
        )
      } else {
        setWords((prev) =>
          prev.map((w) => (w.id === wordId ? { ...w, status: 'error' } : w))
        )
      }
    } catch {
      setWords((prev) =>
        prev.map((w) => (w.id === wordId ? { ...w, status: 'error' } : w))
      )
    } finally {
      setGeneratingIds((prev) => {
        const next = new Set(prev)
        next.delete(wordId)
        return next
      })
    }
  }, [])

  async function handleAddWords(newWordTexts: string[]) {
    const res = await fetch('/api/words', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ words: newWordTexts }),
    })
    const data = await res.json()
    if (!res.ok) return

    const addedWords: Word[] = data.words
    setWords((prev) => [...addedWords, ...prev])

    // Auto-generate images for added words
    for (const w of addedWords) {
      generateImage(w.id, w.word)
    }
  }

  async function handleDelete(wordId: string) {
    setWords((prev) => prev.filter((w) => w.id !== wordId))
    await fetch(`/api/words?id=${wordId}`, { method: 'DELETE' })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📖</span>
            <h1 className="text-xl font-bold text-gray-900">WordVision</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:block">{userEmail}</span>
            <button
              onClick={handleSignOut}
              className="text-sm text-gray-600 hover:text-gray-900 border border-gray-300 hover:border-gray-400 px-3 py-1.5 rounded-lg transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Word Input */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Add Words</h2>
          <WordInput onAddWords={handleAddWords} />
        </div>

        {/* Stats */}
        {words.length > 0 && (
          <div className="flex items-center gap-4 mb-6">
            <span className="text-sm text-gray-500">
              <span className="font-semibold text-gray-800">{words.length}</span> word{words.length !== 1 ? 's' : ''}
            </span>
            <span className="text-sm text-gray-500">
              <span className="font-semibold text-green-600">{words.filter((w) => w.status === 'done').length}</span> with images
            </span>
            {generatingIds.size > 0 && (
              <span className="text-sm text-indigo-600 animate-pulse">
                Generating {generatingIds.size} image{generatingIds.size !== 1 ? 's' : ''}...
              </span>
            )}
          </div>
        )}

        {/* Word Grid */}
        {words.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-6xl mb-4">🔤</div>
            <p className="text-lg font-medium">No words yet</p>
            <p className="text-sm mt-1">Add English words above to generate visual flashcards</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {words.map((word) => (
              <WordCard
                key={word.id}
                word={word}
                onDelete={handleDelete}
                onRetry={generateImage}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
