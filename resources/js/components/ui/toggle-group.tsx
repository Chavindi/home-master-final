import * as React from "react"
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group"

interface ToggleGroupContextType {
  size?: "default" | "sm" | "lg"
  variant?: "default" | "outline"
}

const ToggleGroupContext = React.createContext<ToggleGroupContextType>({
  size: "default",
  variant: "default",
})

function ToggleGroup({
  className = "",
  variant,
  size,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & ToggleGroupContextType) {
  return (
    <ToggleGroupPrimitive.Root
      className={`flex items-center rounded-lg ${className}`}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
  className = "",
  children,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & ToggleGroupContextType) {
  const context = React.useContext(ToggleGroupContext)
  const finalVariant = context.variant || variant || "default"
  const finalSize = context.size || size || "default"

  const baseClasses = "inline-flex items-center justify-center gap-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
  
  const variantClasses = {
    default: "bg-transparent hover:bg-gray-100 data-[state=on]:bg-gray-100",
    outline: "border border-gray-300 bg-transparent hover:bg-gray-100 data-[state=on]:bg-gray-100"
  }
  
  const sizeClasses = {
    default: "h-9 px-2 min-w-9",
    sm: "h-8 px-1.5 min-w-8",
    lg: "h-10 px-2.5 min-w-10"
  }

  const classes = `${baseClasses} ${variantClasses[finalVariant]} ${sizeClasses[finalSize]} min-w-0 shrink-0 rounded-none shadow-none first:rounded-l-lg last:rounded-r-lg focus:z-10 focus-visible:z-10 ${className}`

  return (
    <ToggleGroupPrimitive.Item
      className={classes}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }