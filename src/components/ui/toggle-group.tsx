import * as React from 'react'
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

function ToggleGroup({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={cn('bg-card inline-flex items-center overflow-hidden rounded-lg border-2 border-primary', className)}
      {...props}
    />
  )
}

function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        'text-primary hover:bg-accent data-[state=on]:bg-primary data-[state=on]:text-primary-foreground inline-flex min-h-11 min-w-11 items-center justify-center px-3 font-bold transition-colors cursor-pointer',
        'not-first:border-l-2 not-first:border-primary focus-visible:z-10',
        className,
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
