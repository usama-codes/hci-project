"use client"

import { useState } from "react"
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Check, Flag, UserMinus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export interface Post {
  id: string
  author: {
    name: string
    username: string
    avatar: string
    verified: boolean
  }
  content: string
  image?: string
  timestamp: string
  likes: number
  comments: number
  shares: number
  isLiked: boolean
  isBookmarked: boolean
}

interface PostCardProps {
  post: Post
  onLike: (postId: string) => void
  onBookmark: (postId: string) => void
  onComment: (postId: string) => void
  onShare: (postId: string) => void
}

/**
 * PostCard Component - Demonstrates HCI Principles:
 * 
 * Norman's Principles:
 * - Affordance: Like button looks pressable, icons suggest actions
 * - Feedback: Heart fills when liked, bookmark changes state, counts update
 * - Mapping: Left-to-right flow matches reading patterns
 * - Constraints: Actions only available when logged in
 * 
 * Norman's Action Model:
 * - Gulf of Execution: Clear buttons with familiar icons bridge intention to action
 * - Gulf of Evaluation: Immediate visual feedback confirms action success
 * 
 * Shneiderman's Golden Rules:
 * - Permit Easy Reversal: Unlike/unbookmark available
 * - Design for Closure: Success states confirm completed actions
 * - Informative Feedback: Counts update, states change visually
 */
export function PostCard({ post, onLike, onBookmark, onComment, onShare }: PostCardProps) {
  const [isLikeAnimating, setIsLikeAnimating] = useState(false)
  const [localPost, setLocalPost] = useState(post)

  const handleLike = () => {
    // Immediate optimistic update - provides instant feedback
    setIsLikeAnimating(true)
    setLocalPost(prev => ({
      ...prev,
      isLiked: !prev.isLiked,
      likes: prev.isLiked ? prev.likes - 1 : prev.likes + 1
    }))
    onLike(post.id)
    
    // Reset animation after completion
    setTimeout(() => setIsLikeAnimating(false), 300)
  }

  const handleBookmark = () => {
    setLocalPost(prev => ({
      ...prev,
      isBookmarked: !prev.isBookmarked
    }))
    onBookmark(post.id)
  }

  const formatCount = (count: number): string => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  const formatTimestamp = (timestamp: string): string => {
    // Simple relative time for better cognitive load reduction
    const now = new Date()
    const postDate = new Date(timestamp)
    const diffMs = now.getTime() - postDate.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return postDate.toLocaleDateString()
  }

  return (
    <TooltipProvider>
      <Card 
        className="border-border bg-card hover:bg-card/80 transition-colors"
        role="article"
        aria-label={`Post by ${localPost.author.name}`}
      >
        <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-2">
          {/* Author Avatar - Click target sized for touch (min 44px) */}
          <a 
            href={`#/user/${localPost.author.username}`}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
            aria-label={`View ${localPost.author.name}'s profile`}
          >
            <Avatar className="h-11 w-11 ring-2 ring-border hover:ring-primary transition-all cursor-pointer">
              <AvatarImage src={localPost.author.avatar} alt="" />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {localPost.author.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
          </a>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <a 
                href={`#/user/${localPost.author.username}`}
                className="font-semibold text-foreground hover:underline focus:outline-none focus-visible:underline truncate"
              >
                {localPost.author.name}
              </a>
              {/* Verified badge - clear visual indicator */}
              {localPost.author.verified && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary" aria-label="Verified account">
                      <Check className="h-3 w-3 text-primary-foreground" aria-hidden="true" />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Verified account</p>
                  </TooltipContent>
                </Tooltip>
              )}
              <span className="text-muted-foreground">@{localPost.author.username}</span>
              <span className="text-muted-foreground" aria-hidden="true">·</span>
              <time 
                className="text-muted-foreground text-sm"
                dateTime={localPost.timestamp}
                title={new Date(localPost.timestamp).toLocaleString()}
              >
                {formatTimestamp(localPost.timestamp)}
              </time>
            </div>
          </div>

          {/* Post Options - Constraints: Limited, clear options */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon-sm"
                className="text-muted-foreground hover:text-foreground"
                aria-label="Post options"
              >
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="cursor-pointer">
                <Bookmark className="mr-2 h-4 w-4" aria-hidden="true" />
                Save post
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer">
                <UserMinus className="mr-2 h-4 w-4" aria-hidden="true" />
                Unfollow @{localPost.author.username}
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive">
                <Flag className="mr-2 h-4 w-4" aria-hidden="true" />
                Report post
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>

        <CardContent className="pb-3">
          {/* Post Content - Good typography for readability */}
          <p className="text-foreground leading-relaxed whitespace-pre-wrap break-words">
            {localPost.content}
          </p>
          
          {/* Post Image - Maintains aspect ratio, clear visual */}
          {localPost.image && (
            <div className="mt-3 rounded-xl overflow-hidden border border-border">
              <img 
                src={localPost.image} 
                alt="Post attachment"
                className="w-full h-auto max-h-96 object-cover"
                loading="lazy"
              />
            </div>
          )}
        </CardContent>

        {/* Action Buttons - Clear affordances, consistent spacing */}
        <CardFooter className="flex items-center justify-between border-t border-border pt-3">
          <div className="flex items-center gap-1 sm:gap-4">
            {/* Like Button - Clear feedback with animation */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  className={`gap-2 transition-all ${
                    localPost.isLiked 
                      ? "text-red-500 hover:text-red-600 hover:bg-red-500/10" 
                      : "text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                  }`}
                  aria-label={localPost.isLiked ? `Unlike post, ${localPost.likes} likes` : `Like post, ${localPost.likes} likes`}
                  aria-pressed={localPost.isLiked}
                >
                  <Heart 
                    className={`h-5 w-5 transition-transform ${
                      localPost.isLiked ? "fill-current" : ""
                    } ${isLikeAnimating ? "scale-125" : ""}`} 
                    aria-hidden="true"
                  />
                  <span className="text-sm tabular-nums">{formatCount(localPost.likes)}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{localPost.isLiked ? "Unlike" : "Like"}</p>
              </TooltipContent>
            </Tooltip>

            {/* Comment Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onComment(post.id)}
                  className="gap-2 text-muted-foreground hover:text-primary hover:bg-primary/10"
                  aria-label={`Comment on post, ${localPost.comments} comments`}
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span className="text-sm tabular-nums">{formatCount(localPost.comments)}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Comment</p>
              </TooltipContent>
            </Tooltip>

            {/* Share Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onShare(post.id)}
                  className="gap-2 text-muted-foreground hover:text-success hover:bg-success/10"
                  aria-label={`Share post, ${localPost.shares} shares`}
                >
                  <Share2 className="h-5 w-5" aria-hidden="true" />
                  <span className="text-sm tabular-nums hidden sm:inline">{formatCount(localPost.shares)}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Share</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Bookmark Button - Easy reversal with toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleBookmark}
                className={`transition-colors ${
                  localPost.isBookmarked 
                    ? "text-primary hover:text-primary/80" 
                    : "text-muted-foreground hover:text-primary"
                }`}
                aria-label={localPost.isBookmarked ? "Remove bookmark" : "Bookmark post"}
                aria-pressed={localPost.isBookmarked}
              >
                <Bookmark 
                  className={`h-5 w-5 ${localPost.isBookmarked ? "fill-current" : ""}`} 
                  aria-hidden="true"
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{localPost.isBookmarked ? "Remove bookmark" : "Bookmark"}</p>
            </TooltipContent>
          </Tooltip>
        </CardFooter>
      </Card>
    </TooltipProvider>
  )
}
