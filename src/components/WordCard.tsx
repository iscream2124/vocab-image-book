'use client'

import Image from 'next/image'
import { type Word } from './VocabBook'

type Props = {
  word: Word
  onDelete: (id: string) => void
  onRetry: (id: string, word: string) => void
}

export default function WordCard({ word, onDelete, onRetry }: Props) {
  return (
    <div className="group relative bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Image area */}
      <div className="aspect-square bg-gray-50 relative">
        {word.status === 'done' && word.image_url ? (
          <Image
            src={word.image_url}
            alt={word.word}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
          />
        ) : word.status === 'generating' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-gray-400">Generating...</span>
          </div>
        ) : word.status === 'error' ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-2">
            <span className="text-2xl">⚠️</span>
            <span className="text-xs text-red-500 text-center">Failed</span>
            <button
              onClick={() => onRetry(word.id, word.word)}
              className="text-xs text-indigo-600 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl">⏳</span>
          </div>
        )}

        {/* Delete button */}
        <button
          onClick={() => onDelete(word.id)}
          className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/50 hover:bg-black/70 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
          title="Delete"
        >
          ✕
        </button>
      </div>

      {/* Word label */}
      <div className="px-3 py-2">
        <p className="text-sm font-semibold text-gray-900 capitalize truncate">{word.word}</p>
      </div>
    </div>
  )
}
