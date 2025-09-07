import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"

function Label({ className = "", ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      className={`text-sm font-medium text-gray-700 select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50 ${className}`}
      {...props}
    />
  )
}

export { Label }