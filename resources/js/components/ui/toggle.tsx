import * as React from "react"
import * as TogglePrimitive from "@radix-ui/react-toggle"

interface ToggleProps extends React.ComponentProps<typeof TogglePrimitive.Root> {
  variant?: "default" | "outline"
  size?: "default" | "sm" | "lg"
}

function Toggle({ className = "", variant = "default", size = "default", ...props }: ToggleProps) {
  const baseClasses = "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
  
  const variantClasses = {
    default: "bg-transparent hover:bg-gray-100 data-[state=on]:bg-gray-100",
    outline: "border border-gray-300 bg-transparent hover:bg-gray-100 data-[state=on]:bg-gray-100"
  }
  
  const sizeClasses = {
    default: "h-9 px-2 min-w-9",
    sm: "h-8 px-1.5 min-w-8",
    lg: "h-10 px-2.5 min-w-10"
  }

  const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`

  return (
    <TogglePrimitive.Root
      className={classes}
      {...props}
    />
  )
}

export { Toggle }