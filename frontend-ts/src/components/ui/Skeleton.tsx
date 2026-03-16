import { clsx } from 'clsx'

interface SkeletonProps {
  className?: string
  animate?: boolean
  variant?: 'default' | 'text' | 'circular'
}

const Skeleton = ({ className, animate = true, variant = 'default' }: SkeletonProps) => {
  const baseStyles = 'bg-slate-200 dark:bg-slate-700 rounded'
  const animation = animate ? 'animate-pulse' : ''
  
  const variantStyles = {
    default: 'h-4 w-full',
    text: 'h-4 w-3/4',
    circular: 'h-10 w-10 rounded-full',
  }

  return (
    <div className={clsx(baseStyles, animation, variantStyles[variant], className)} />
  )
}

export default Skeleton