"use client"

import { useState } from "react"
import { Bell, Home, Search, MessageCircle, Users, Menu, X, Settings, LogOut, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface HeaderProps {
  currentUser: {
    name: string
    username: string
    avatar: string
  }
  notificationCount: number
  messageCount: number
}

/**
 * Header Component - Demonstrates HCI Principles:
 * 
 * Norman's Principles:
 * - Visibility: All navigation options clearly visible with icons and labels
 * - Feedback: Hover states, active indicators, notification badges
 * - Affordance: Buttons look clickable, search field invites typing
 * - Consistency: Uniform icon sizes, spacing, and interaction patterns
 * 
 * Shneiderman's Golden Rules:
 * - Universal Usability: Tooltips for accessibility, keyboard navigation support
 * - Informative Feedback: Badge counts, hover states show system status
 * - Reduce Memory Load: Icons with text labels, familiar social media patterns
 */
export function Header({ currentUser, notificationCount, messageCount }: HeaderProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const navItems = [
    { icon: Home, label: "Home", href: "#", active: true, ariaLabel: "Go to home feed" },
    { icon: Users, label: "Community", href: "#", active: false, ariaLabel: "Browse communities" },
    { icon: MessageCircle, label: "Messages", href: "#", active: false, badge: messageCount, ariaLabel: `Messages, ${messageCount} unread` },
    { icon: Bell, label: "Notifications", href: "#", active: false, badge: notificationCount, ariaLabel: `Notifications, ${notificationCount} new` },
  ]

  return (
    <TooltipProvider>
      <header 
        className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur-sm supports-[backdrop-filter]:bg-card/80"
        role="banner"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo - Clear brand identity (Visibility) */}
          <div className="flex items-center gap-4">
            <a 
              href="#" 
              className="flex items-center gap-2 text-xl font-bold text-primary transition-colors hover:text-primary/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
              aria-label="Nexus Home"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary" aria-hidden="true">
                <span className="text-lg font-bold text-primary-foreground">N</span>
              </div>
              <span className="hidden sm:inline">Nexus</span>
            </a>
          </div>

          {/* Search Bar - Affordance: looks like a search field, invites input */}
          <div className="hidden flex-1 max-w-md mx-8 md:flex">
            <div className={`relative w-full transition-all duration-200 ${isSearchFocused ? "scale-105" : ""}`}>
              <Search 
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" 
                aria-hidden="true" 
              />
              <Input
                type="search"
                placeholder="Search posts, people, communities..."
                className="w-full pl-10 pr-4 bg-input border-border focus:bg-background focus:ring-2 focus:ring-primary transition-all"
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search"
              />
              {/* Feedback: Visual indication when search is active */}
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>

          {/* Navigation - Visibility & Consistency */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <Tooltip key={item.label}>
                <TooltipTrigger asChild>
                  <Button
                    variant={item.active ? "secondary" : "ghost"}
                    size="icon"
                    className={`relative transition-all ${item.active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    aria-label={item.ariaLabel}
                    aria-current={item.active ? "page" : undefined}
                  >
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                    {/* Feedback: Badge shows notification count */}
                    {item.badge && item.badge > 0 && (
                      <Badge 
                        className="absolute -right-1 -top-1 h-5 min-w-5 flex items-center justify-center px-1 text-xs bg-primary text-primary-foreground"
                        aria-hidden="true"
                      >
                        {item.badge > 99 ? "99+" : item.badge}
                      </Badge>
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{item.label}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </nav>

          {/* User Menu - Constraints: Limited options prevent errors */}
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="relative h-10 w-10 rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  aria-label={`User menu for ${currentUser.name}`}
                >
                  <Avatar className="h-9 w-9 ring-2 ring-border transition-all hover:ring-primary">
                    <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {currentUser.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">@{currentUser.username}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" aria-hidden="true" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" aria-hidden="true" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation - Responsive design for universal usability */}
        {isMobileMenuOpen && (
          <nav 
            className="md:hidden border-t border-border bg-card p-4"
            aria-label="Mobile navigation"
          >
            {/* Mobile Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                placeholder="Search..."
                className="w-full pl-10 bg-input"
                aria-label="Search"
              />
            </div>
            
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Button
                  key={item.label}
                  variant={item.active ? "secondary" : "ghost"}
                  className="justify-start gap-3"
                  aria-current={item.active ? "page" : undefined}
                >
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <Badge className="ml-auto bg-primary text-primary-foreground">
                      {item.badge}
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
          </nav>
        )}
      </header>
    </TooltipProvider>
  )
}
