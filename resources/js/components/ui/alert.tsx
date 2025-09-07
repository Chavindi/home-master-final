import * as React from "react"

interface AlertProps extends React.ComponentProps<"div"> {
  variant?: "default" | "destructive"
}

function Alert({ className = "", variant = "default", ...props }: AlertProps) {
  const variantClasses = {
    default: "bg-blue-50 border-blue-200 text-blue-800",
    destructive: "bg-red-50 border-red-200 text-red-800"
  }

  const classes = `relative w-full rounded-lg border p-4 text-sm ${variantClasses[variant]} ${className}`

  return (
    <div
      role="alert"
      className={classes}
      {...props}
    />
  )
}

function AlertTitle({ className = "", ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={`font-medium mb-1 ${className}`}
      {...props}
    />
  )
}

function AlertDescription({ className = "", ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={`text-sm opacity-90 ${className}`}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription }