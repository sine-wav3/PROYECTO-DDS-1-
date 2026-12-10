import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost'
	size?: 'sm' | 'md' | 'lg'
	isLoading?: boolean
}

export function Button({
	                       children,
	                       variant = 'primary',
	                       size = 'md',
	                       isLoading = false,
	                       className = '',
	                       disabled,
	                       ...props
                       }: ButtonProps) {
	const base =
		'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500/40'

	const variants = {
		primary: 'bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-xs',
		secondary: 'bg-slate-100 text-slate-800 hover:bg-slate-200',
		outline: 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50',
		danger: 'bg-red-600 text-white hover:bg-red-700 shadow-xs',
		ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
	}

	const sizes = {
		sm: 'px-3 py-1.5 text-xs',
		md: 'px-4 py-2 text-sm',
		lg: 'px-5 py-2.5 text-base',
	}

	return (
		<button
			disabled={disabled || isLoading}
			className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
			{...props}
		>
      {isLoading && (
	      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
			{children}
    </button>
	)
}