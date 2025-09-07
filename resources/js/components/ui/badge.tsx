import * as React from "react"
import { Slot } from "@radix-ui/react-slot"

interface BadgeProps extends React.ComponentProps<"span"> {
  variant?: "default" | "secondary" | "destructive" | "outline"
  asChild?: boolean
}

function Badge({ className = "", variant = "default", asChild = false, ...props }: BadgeProps) {
  const Comp = asChild ? Slot : "span"

  const baseClasses = "inline-flex items-center justify-center rounded-full px-2 py-1 text-xs font-medium"
  
  const variantClasses = {
    default: "bg-blue-100 text-blue-800",
    secondary: "bg-gray-100 text-gray-800",
    destructive: "bg-red-100 text-red-800",
    outline: "border border-gray-300 bg-white text-gray-800"
  }

  const classes = `${baseClasses} ${variantClasses[variant]} ${className}`

  return (
    <Comp
      className={classes}
      {...props}
    />
  )
}

export { Badge }