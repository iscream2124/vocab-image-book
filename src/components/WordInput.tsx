'use client'

import { useState } from 'react'

type Props = {
  onAddWords: (words: string[]) => Promise<void>
}

export default function WordInput({ onAddWords }: Props) {
  const [input, setInput] = useState('')
  const [bulkMode, setBulkMode] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return

    setLoading(true)
    const words = bulkMode
      ? input.split(/[\n,]+/).map((w) => w.trim()).filter(Boolean)
      : [input.trim()]

    await onAddWords(words)
    setInput('')
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-3 mb-2">
        <button
          type="button"
          onClick={() => setBulkMode(false)}
          className={`text-sm px-3 py-1 rounded-full transition-colors ${
            !bulkMode ? 'bg-indigo-100 text-indigo-700 font-medium' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Single word
        </button>
        <button
          type="button"
          onClick={() => setBulkMode(true)}
          className={`text-sm px-3 py-1 rounded-full transition-colors ${
            bulkMode ? 'bg-indigo-100 text-indigo-700 font-medium' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Bulk import
        </button>
      </div>

      {bulkMode ? (
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter words separated by commas or newlines&#10;apple, banana, ocean&#10;mountain&#10;butterfly"
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none text-sm"
        />
      ) : (
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter an English word..."
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {loading ? 'Adding...' : '+ Add'}
          </button>
        </div>
      )}

      {bulkMode && (
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-xl transition-colors disabled:opacity-50"
        >
          {loading ? 'Adding words...' : 'Add All Words'}
        </button>
      )}
    </form>
  )
}
