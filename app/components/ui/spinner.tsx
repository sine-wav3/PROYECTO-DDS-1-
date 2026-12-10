import React from 'react'

export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
	const sizes = {
		sm: 'h-4 w-4 border-2',
		md: 'h-7 w-7 border-2',
		lg: 'h-10 w-10 border-3',
	}

	return (
		<div className="flex items-center justify-center p-4">
      <div
	      className={`${sizes[size]} animate-spin rounded-full border-[#4F46E5] border-t-transparent`}
	      role="status"
	      aria-label="Cargando"
      />
    </div>
	)
}