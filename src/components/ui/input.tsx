import * as React from 'react'
import { cn } from '@/lib/utils'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'border-input bg-card placeholder:text-muted-foreground h-14 w-full min-w-0 rounded-lg border-2 px-4 text-lg transition-colors outline-none',
        'focus-visible:border-ring focus-visible:ring-ring/30 focus-visible:ring-4',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
