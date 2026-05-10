"use client"

import { useState } from "react"
import { Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PostCard, type Post } from "@/components/post-card"
import { CreatePost } from "@/components/create-post"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface FeedProps {
  currentUser: {
    name: string
    avatar: string
  }
  initialPosts: Post[]
}

/**
 * Feed Component - Demonstrates HCI Principles:
 * 
 * Norman's Principles:
 * - Visibility: Tab indicators show current view, loading states visible
 * - Feedback: Loading spinners, success states, error messages
 * - Mapping: Tabs map to different content views
 * - Consistency: All posts use same card format
 * 
 * Shneiderman's Golden Rules:
 * - Internal Locus of Control: User chooses feed type
 * - Consistency: Tab behavior matches web conventions
 * - Informative Feedback: New posts indicator, loading states
 * - Permit Easy Reversal: Switch between tabs freely
 * 
 * Mental Models:
 * - Matches social media expectations (For You/Following tabs)
 * - Direct manipulation: Refresh button, tab switching
 * - Form fill-in: Create post at top of feed
 */
export function Feed({ currentUser, initialPosts }: FeedProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts)
  const [activeTab, setActiveTab] = useState("for-you")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [newPostsCount, setNewPostsCount] = useState(0)

  const handlePost = async (content: string) => {
    // Simulate posting
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const newPost: Post = {
      id: `post-${Date.now()}`,
      author: {
        name: currentUser.name,
        username: currentUser.name.toLowerCase().replace(/\s/g, ""),
        avatar: currentUser.avatar,
        verified: false
      },
      content,
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: 0,
      shares: 0,
      isLiked: false,
      isBookmarked: false
    }
    
    setPosts(prev => [newPost, ...prev])
  }

  const handleLike = (postId: string) => {
    setPosts(prev => prev.map(post => 
      post.id === postId 
        ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 }
        : post
    ))
  }

  const handleBookmark = (postId: string) => {
    setPosts(prev => prev.map(post => 
      post.id === postId 
        ? { ...post, isBookmarked: !post.isBookmarked }
        : post
    ))
  }

  const handleComment = (postId: string) => {
    // Would open comment modal/section
    console.log("Comment on post:", postId)
  }

  const handleShare = (postId: string) => {
    // Would open share modal
    console.log("Share post:", postId)
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1500))
    setNewPostsCount(0)
    setIsRefreshing(false)
  }

  const handleShowNewPosts = () => {
    // Would load new posts
    setNewPostsCount(0)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // Simulate new posts arriving
  const simulateNewPosts = () => {
    setNewPostsCount(prev => prev + 1)
  }

  return (
    <TooltipProvider>
      <section className="space-y-4" aria-label="Feed">
        {/* Create Post - Primary action at top */}
        <CreatePost currentUser={currentUser} onPost={handlePost} />

        {/* Feed Tabs - Clear navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between">
            <TabsList className="bg-muted/50">
              <TabsTrigger 
                value="for-you"
                className="data-[state=active]:bg-card data-[state=active]:text-foreground"
              >
                For You
              </TabsTrigger>
              <TabsTrigger 
                value="following"
                className="data-[state=active]:bg-card data-[state=active]:text-foreground"
              >
                Following
              </TabsTrigger>
            </TabsList>

            {/* Refresh Button - Manual control */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label="Refresh feed"
                >
                  <RefreshCw 
                    className={`h-5 w-5 ${isRefreshing ? "animate-spin" : ""}`} 
                    aria-hidden="true"
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Refresh feed</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* New Posts Indicator - Informative feedback */}
          {newPostsCount > 0 && (
            <Button
              variant="secondary"
              className="w-full mt-2 bg-primary/10 text-primary hover:bg-primary/20"
              onClick={handleShowNewPosts}
            >
              Show {newPostsCount} new {newPostsCount === 1 ? "post" : "posts"}
            </Button>
          )}

          <TabsContent value="for-you" className="mt-4 space-y-4">
            {posts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handleLike}
                onBookmark={handleBookmark}
                onComment={handleComment}
                onShare={handleShare}
              />
            ))}
          </TabsContent>

          <TabsContent value="following" className="mt-4 space-y-4">
            {posts
              .filter((_, i) => i % 2 === 0) // Simulated "following" filter
              .map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  onLike={handleLike}
                  onBookmark={handleBookmark}
                  onComment={handleComment}
                  onShare={handleShare}
                />
              ))}
          </TabsContent>
        </Tabs>

        {/* Loading State - Clear feedback */}
        {isRefreshing && (
          <div 
            className="flex items-center justify-center py-8"
            role="status"
            aria-label="Loading new posts"
          >
            <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
            <span className="sr-only">Loading new posts...</span>
          </div>
        )}

        {/* Load More - Supports progressive disclosure */}
        <div className="flex justify-center py-4">
          <Button
            variant="outline"
            className="min-w-[200px]"
            onClick={() => console.log("Load more")}
          >
            Load more posts
          </Button>
        </div>
      </section>
    </TooltipProvider>
  )
}
