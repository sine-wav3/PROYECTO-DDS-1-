import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	label?: string
	error?: string
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
	return (
		<div className="flex flex-col gap-1.5 w-full">
      {label && (
	      <label htmlFor={id} className="text-xs font-semibold text-slate-700">
          {label}
		      {props.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
			<input
				id={id}
				className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
					error
						? 'border-red-500 focus:border-red-500'
						: 'border-slate-200 focus:border-[#4F46E5]'
				} ${className}`}
				{...props}
			/>
			{error && <span className="text-xs text-red-600">{error}</span>}
    </div>
	)
}