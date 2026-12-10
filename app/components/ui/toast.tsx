'use client'

import React from 'react'

interface ToastProps {
	message: string | null
	type?: 'success' | 'error' | 'info'
	onClose: () => void
}

export function Toast({ message, type = 'info', onClose }: ToastProps) {
	if (!message) return null

	const styles = {
		success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
		error: 'bg-red-50 border-red-200 text-red-800',
		info: 'bg-indigo-50 border-indigo-200 text-indigo-800',
	}

	return (
		<div
			className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${styles[type]}`}
		>
      <span>{message}</span>
      <button
	      type="button"
	      onClick={onClose}
	      className="opacity-60 hover:opacity-100 cursor-pointer font-bold"
      >
        ✕
      </button>
    </div>
	)
}