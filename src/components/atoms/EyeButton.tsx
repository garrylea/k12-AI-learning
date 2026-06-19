import * as React from "react"
import { cn } from "../../lib/utils"

interface EyeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
}

const EyeButton = React.forwardRef<HTMLButtonElement, EyeButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    // 禁止呼吸灯、强制采用平滑过渡效果
    const baseStyle = "inline-flex items-center justify-center rounded-eye text-sm font-medium transition-colors duration-300 ease-out focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
    
    // 护眼低饱和度色彩与极简设计
    const variants = {
      primary: "bg-eye-accent-primary text-white hover:bg-eye-accent-hover shadow-sm",
      secondary: "bg-eye-bg-secondary text-eye-text-primary hover:bg-eye-bg-tertiary",
      ghost: "hover:bg-eye-bg-secondary text-eye-text-primary",
    }
    
    const sizes = {
      sm: "h-9 px-3",
      md: "h-11 px-6",
      lg: "h-14 px-8 text-base",
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyle, variants[variant], sizes[size], className)}
        {...props}
      />
    )
  }
)
EyeButton.displayName = "EyeButton"

export { EyeButton }
