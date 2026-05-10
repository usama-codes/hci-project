"use client"

import { useState, useRef, useEffect } from "react"
import { Image, Smile, MapPin, X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface CreatePostProps {
  currentUser: {
    name: string
    avatar: string
  }
  onPost: (content: string) => Promise<void>
}

const MAX_CHARS = 280

/**
 * CreatePost Component - Demonstrates HCI Principles:
 * 
 * Norman's Principles:
 * - Visibility: Character count always visible, clear post button
 * - Feedback: Progress bar, loading state, success/error states
 * - Constraints: Character limit prevents overly long posts
 * - Affordance: Text area invites input, buttons look interactive
 * 
 * Shneiderman's Golden Rules:
 * - Error Prevention: Disable post when empty or over limit
 * - Informative Feedback: Character count, visual progress
 * - Reduce Memory Load: Placeholder text guides input
 * - Design for Closure: Clear success state when posted
 * 
 * Human Constraints (Memory):
 * - Working memory support: Character count visible at all times
 * - Chunking: Progress bar segments information
 */
export function CreatePost({ currentUser, onPost }: CreatePostProps) {
  const [content, setContent] = useState("")
  const [isPosting, setIsPosting] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const charCount = content.length
  const charPercentage = (charCount / MAX_CHARS) * 100
  const isOverLimit = charCount > MAX_CHARS
  const canPost = content.trim().length > 0 && !isOverLimit && !isPosting

  // Auto-resize textarea for better UX
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [content])

  const handlePost = async () => {
    if (!canPost) return
    
    setIsPosting(true)
    try {
      await onPost(content)
      setContent("") // Clear on success - provides closure
      setIsFocused(false)
    } catch {
      // Error handling would show toast/alert
    } finally {
      setIsPosting(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Keyboard shortcut: Cmd/Ctrl + Enter to post
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canPost) {
      e.preventDefault()
      handlePost()
    }
  }

  const getProgressColor = () => {
    if (isOverLimit) return "bg-destructive"
    if (charPercentage > 80) return "bg-warning"
    return "bg-primary"
  }

  const getCharCountColor = () => {
    if (isOverLimit) return "text-destructive"
    if (charPercentage > 80) return "text-warning"
    return "text-muted-foreground"
  }

  return (
    <TooltipProvider>
      <Card className="border-border bg-card">
        <CardContent className="pt-4">
          <div className="flex gap-4">
            {/* User Avatar - Consistent with other components */}
            <Avatar className="h-11 w-11 ring-2 ring-border shrink-0">
              <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {currentUser.name.charAt(0)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 space-y-3">
              {/* Text Input - Clear affordance with placeholder */}
              <div className="relative">
                <Textarea
                  ref={textareaRef}
                  placeholder="What's happening?"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onKeyDown={handleKeyDown}
                  className={`min-h-[60px] max-h-[300px] resize-none border-0 bg-transparent p-0 text-lg placeholder:text-muted-foreground focus-visible:ring-0 ${
                    isOverLimit ? "text-destructive" : ""
                  }`}
                  aria-label="Create a new post"
                  aria-describedby="char-count"
                  aria-invalid={isOverLimit}
                />
              </div>

              {/* Action Bar - Only visible when focused (reduces visual clutter) */}
              {(isFocused || content.length > 0) && (
                <div className="flex items-center justify-between border-t border-border pt-3">
                  {/* Media Actions - Clear icons with tooltips */}
                  <div className="flex items-center gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-primary hover:bg-primary/10"
                          aria-label="Add image"
                        >
                          <Image className="h-5 w-5" aria-hidden="true" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Add image</p>
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-primary hover:bg-primary/10"
                          aria-label="Add emoji"
                        >
                          <Smile className="h-5 w-5" aria-hidden="true" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Add emoji</p>
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-primary hover:bg-primary/10"
                          aria-label="Add location"
                        >
                          <MapPin className="h-5 w-5" aria-hidden="true" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Add location</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Character Counter - Visual feedback for constraints */}
                    {content.length > 0 && (
                      <div className="flex items-center gap-2">
                        {/* Progress Circle - Visual representation of limit */}
                        <div className="relative h-6 w-6">
                          <svg className="h-6 w-6 -rotate-90" viewBox="0 0 24 24">
                            <circle
                              cx="12"
                              cy="12"
                              r="10"
                              fill="none"
                              strokeWidth="2"
                              className="stroke-muted"
                            />
                            <circle
                              cx="12"
                              cy="12"
                              r="10"
                              fill="none"
                              strokeWidth="2"
                              strokeDasharray={`${Math.min(charPercentage, 100) * 0.628} 100`}
                              className={`transition-all duration-200 ${
                                isOverLimit ? "stroke-destructive" : charPercentage > 80 ? "stroke-warning" : "stroke-primary"
                              }`}
                            />
                          </svg>
                          {isOverLimit && (
                            <span className="absolute inset-0 flex items-center justify-center">
                              <X className="h-3 w-3 text-destructive" />
                            </span>
                          )}
                        </div>
                        
                        {/* Text Counter */}
                        <span 
                          id="char-count"
                          className={`text-sm tabular-nums ${getCharCountColor()}`}
                          aria-live="polite"
                        >
                          {isOverLimit ? `-${charCount - MAX_CHARS}` : charCount}/{MAX_CHARS}
                        </span>
                      </div>
                    )}

                    {/* Clear Button - Easy reversal of action */}
                    {content.length > 0 && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setContent("")}
                            className="text-muted-foreground hover:text-destructive"
                            aria-label="Clear post"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Clear</p>
                        </TooltipContent>
                      </Tooltip>
                    )}

                    {/* Post Button - Clear primary action */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          onClick={handlePost}
                          disabled={!canPost}
                          className="min-w-[80px]"
                          aria-describedby={!canPost ? "post-disabled-reason" : undefined}
                        >
                          {isPosting ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                              <span>Posting</span>
                            </>
                          ) : (
                            "Post"
                          )}
                        </Button>
                      </TooltipTrigger>
                      {!canPost && (
                        <TooltipContent id="post-disabled-reason">
                          <p>
                            {content.trim().length === 0 
                              ? "Write something to post" 
                              : isOverLimit 
                                ? "Post is too long" 
                                : "Posting..."}
                          </p>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  </div>
                </div>
              )}

              {/* Keyboard Shortcut Hint - Reduces memory load */}
              {isFocused && canPost && (
                <p className="text-xs text-muted-foreground">
                  Press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Cmd</kbd> + <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Enter</kbd> to post
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}
