'use client'

import React, { useEffect } from 'react'

interface ModalProps {
	isOpen: boolean
	onClose: () => void
	title: string
	subtitle?: string
	children: React.ReactNode
	maxWidth?: 'sm' | 'md' | 'lg' | '2xl'
}

export function Modal({
	                      isOpen,
	                      onClose,
	                      title,
	                      subtitle,
	                      children,
	                      maxWidth = 'md',
                      }: ModalProps) {
	useEffect(() => {
		const handleEsc = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose()
		}
		if (isOpen) document.addEventListener('keydown', handleEsc)
		return () => document.removeEventListener('keydown', handleEsc)
	}, [isOpen, onClose])

	if (!isOpen) return null

	const widths = {
		sm: 'max-w-sm',
		md: 'max-w-md',
		lg: 'max-w-lg',
		'2xl': 'max-w-2xl',
	}

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]">
      <div
	      className={`w-full ${widths[maxWidth]} rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150`}
	      role="dialog"
	      aria-modal="true"
      >
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
	          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
	          type="button"
	          onClick={onClose}
	          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
	          aria-label="Cerrar"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-5 max-h-[82vh] overflow-y-auto">{children}</div>
      </div>
    </div>
	)
}