import * as React from "react"
import { cn } from "../../lib/utils"

interface EyeCardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: "none" | "low" | "medium";
}

const EyeCard = React.forwardRef<HTMLDivElement, EyeCardProps>(
  ({ className, elevation = "low", ...props }, ref) => {
    
    const elevationStyles = {
      none: "border border-eye-bg-secondary",
      low: "border border-eye-bg-secondary shadow-sm",
      medium: "border border-transparent shadow-md",
    }
    
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-eye bg-[#FDFCF8] text-eye-text-primary overflow-hidden", 
          elevationStyles[elevation],
          className
        )}
        {...props}
      />
    )
  }
)
EyeCard.displayName = "EyeCard"

export { EyeCard }
