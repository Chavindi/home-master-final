import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { PanelLeftIcon } from "lucide-react"

import { useIsMobile } from "@/hooks/use-mobile"

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

type SidebarContext = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContext | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }

  return context
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className = "",
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)

  // This is the internal state of the sidebar.
  // We use openProp and setOpenProp for control from outside the component.
  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value
      if (setOpenProp) {
        setOpenProp(openState)
      } else {
        _setOpen(openState)
      }

      // This sets the cookie to keep the sidebar state.
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
    },
    [setOpenProp, open]
  )

  // Helper to toggle the sidebar.
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open)
  }, [isMobile, setOpen, setOpenMobile])

  // Adds a keyboard shortcut to toggle the sidebar.
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar])

  // We add a state so that we can do data-state="expanded" or "collapsed".
  // This makes it easier to style the sidebar with Tailwind classes.
  const state = open ? "expanded" : "collapsed"

  const contextValue = React.useMemo<SidebarContext>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
        <div
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH,
              "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
              ...style,
            } as React.CSSProperties
          }
        className={`group/sidebar-wrapper flex min-h-screen w-full ${className}`}
          {...props}
        >
          {children}
        </div>
    </SidebarContext.Provider>
  )
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className = "",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (collapsible === "none") {
    return (
      <div
        className={`bg-gray-900 text-white flex h-full w-64 flex-col ${className}`}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <div className="md:hidden">
        {/* Mobile sidebar implementation would go here */}
        {children}
      </div>
    )
  }

  return (
    <div
      className="group peer text-white hidden md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
    >
      {/* This is what handles the sidebar gap on desktop */}
      <div
        className={`relative h-screen w-64 bg-transparent transition-[width] duration-200 ease-linear ${
          state === "collapsed" && collapsible === "offcanvas" ? "w-0" : ""
        } ${
          state === "collapsed" && collapsible === "icon" ? "w-12" : ""
        }`}
      />
      <div
        className={`fixed inset-y-0 z-10 hidden h-screen w-64 transition-[left,right,width] duration-200 ease-linear md:flex ${
          side === "left"
            ? `left-0 ${state === "collapsed" && collapsible === "offcanvas" ? "-left-64" : ""}`
            : `right-0 ${state === "collapsed" && collapsible === "offcanvas" ? "-right-64" : ""}`
        } ${
          state === "collapsed" && collapsible === "icon" ? "w-12" : ""
        } ${className}`}
        {...props}
      >
        <div
          className={`bg-gray-900 flex h-full w-full flex-col ${
            variant === "floating" ? "rounded-lg border border-gray-700 shadow-lg" : ""
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

function SidebarTrigger({
  className = "",
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      className={`inline-flex items-center justify-center h-7 w-7 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${className}`}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeftIcon className="h-4 w-4" />
      <span className="sr-only">Toggle Sidebar</span>
    </button>
  )
}

function SidebarRail({ className = "", ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={`absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear -right-4 after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:bg-gray-300 sm:flex ${className}`}
      {...props}
    />
  )
}

function SidebarInset({ className = "", ...props }: React.ComponentProps<"main">) {
  return (
    <main
      className={`bg-white relative flex max-w-full min-h-screen flex-1 flex-col ${className}`}
      {...props}
    />
  )
}

function SidebarInput({
  className = "",
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      className={`bg-white h-8 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${className}`}
      {...props}
    />
  )
}

function SidebarHeader({ className = "", ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={`flex flex-col gap-2 p-2 ${className}`}
      {...props}
    />
  )
}

function SidebarFooter({ className = "", ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={`flex flex-col gap-2 p-2 ${className}`}
      {...props}
    />
  )
}

function SidebarSeparator({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={`bg-gray-700 mx-2 h-px w-auto ${className}`}
      {...props}
    />
  )
}

function SidebarContent({ className = "", ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={`flex min-h-0 flex-1 flex-col gap-2 overflow-auto ${className}`}
      {...props}
    />
  )
}

function SidebarGroup({ className = "", ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={`relative flex w-full min-w-0 flex-col p-2 ${className}`}
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className = "",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div"

  return (
    <Comp
      className={`text-gray-400 flex h-8 shrink-0 items-center rounded-lg px-2 text-xs font-medium ${className}`}
      {...props}
    />
  )
}

function SidebarGroupAction({
  className = "",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      className={`text-gray-400 hover:bg-gray-800 hover:text-white absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-lg p-0 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      {...props}
    />
  )
}

function SidebarGroupContent({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={`w-full text-sm ${className}`}
      {...props}
    />
  )
}

function SidebarMenu({ className = "", ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      className={`flex w-full min-w-0 flex-col gap-1 ${className}`}
      {...props}
    />
  )
}

function SidebarMenuItem({ className = "", ...props }: React.ComponentProps<"li">) {
  return (
    <li
      className={`group/menu-item relative ${className}`}
      {...props}
    />
  )
}

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className = "",
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  isActive?: boolean
  tooltip?: string
}) {
  const Comp = asChild ? Slot : "button"
  const { isMobile, state } = useSidebar()

  const baseClasses = "peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-lg p-2 text-left text-sm outline-none transition-colors hover:bg-gray-800 hover:text-white focus:ring-2 focus:ring-blue-500 disabled:pointer-events-none disabled:opacity-50"
  
  const sizeClasses = {
    default: "h-8 text-sm",
    sm: "h-7 text-xs",
    lg: "h-12 text-sm"
  }

  const activeClasses = isActive ? "bg-gray-800 font-medium text-white" : ""

  const classes = `${baseClasses} ${sizeClasses[size]} ${activeClasses} ${className}`

  const button = (
    <Comp
      className={classes}
      {...props}
    />
  )

  if (!tooltip) {
    return button
  }

  return (
    <div title={state === "collapsed" && !isMobile ? tooltip : undefined}>
      {button}
    </div>
  )
}

function SidebarMenuAction({
  className = "",
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  showOnHover?: boolean
}) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      className={`text-gray-400 hover:bg-gray-800 hover:text-white absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-lg p-0 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
        showOnHover ? "opacity-0 group-hover/menu-item:opacity-100" : ""
      } ${className}`}
      {...props}
    />
  )
}

function SidebarMenuBadge({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={`text-gray-400 pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center rounded-lg px-1 text-xs font-medium tabular-nums select-none ${className}`}
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className = "",
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  // Random width between 50 to 90%.
  const width = React.useMemo(() => {
    return `${Math.floor(Math.random() * 40) + 50}%`
  }, [])

  return (
    <div
      className={`flex h-8 items-center gap-2 rounded-lg px-2 ${className}`}
      {...props}
    >
      {showIcon && (
        <div
          className="h-4 w-4 rounded-lg bg-gray-700 animate-pulse"
        />
      )}
      <div
        className="h-4 bg-gray-700 rounded animate-pulse flex-1"
        style={{ width }}
      />
    </div>
  )
}

function SidebarMenuSub({ className = "", ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      className={`border-gray-700 mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l px-2.5 py-0.5 ${className}`}
      {...props}
    />
  )
}

function SidebarMenuSubItem({
  className = "",
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      className={`group/menu-sub-item relative ${className}`}
      {...props}
    />
  )
}

function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  className = "",
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
  size?: "sm" | "md"
  isActive?: boolean
}) {
  const Comp = asChild ? Slot : "a"

  const baseClasses = "text-gray-400 hover:bg-gray-800 hover:text-white active:bg-gray-800 active:text-white flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-lg px-2 outline-none focus:ring-2 focus:ring-blue-500 disabled:pointer-events-none disabled:opacity-50"
  
  const sizeClasses = {
    sm: "text-xs",
    md: "text-sm"
  }

  const activeClasses = isActive ? "bg-gray-800 text-white" : ""

  const classes = `${baseClasses} ${sizeClasses[size]} ${activeClasses} ${className}`

  return (
    <Comp
      className={classes}
      {...props}
    />
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}