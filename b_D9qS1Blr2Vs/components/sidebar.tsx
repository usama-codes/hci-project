"use client"

import { TrendingUp, Users, Hash, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface TrendingTopic {
  id: string
  tag: string
  postCount: number
  category: string
}

interface SuggestedUser {
  id: string
  name: string
  username: string
  avatar: string
  bio: string
  isFollowing: boolean
}

interface SidebarProps {
  trendingTopics: TrendingTopic[]
  suggestedUsers: SuggestedUser[]
  onFollowUser: (userId: string) => void
  onTopicClick: (tag: string) => void
}

/**
 * Sidebar Component - Demonstrates HCI Principles:
 * 
 * Norman's Principles:
 * - Visibility: Clear sections with headers, visible trends and suggestions
 * - Mapping: Information organized logically (trends, then people)
 * - Consistency: Card styling matches rest of app
 * 
 * Shneiderman's Golden Rules:
 * - Reduce Memory Load: Shows relevant info without requiring recall
 * - Internal Locus of Control: User chooses what to engage with
 * - Consistency: Uniform interaction patterns
 * 
 * PACT Analysis:
 * - People: Casual browsers looking for content
 * - Activities: Discovery, exploration, following
 * - Context: Desktop sidebar, secondary attention
 * - Technology: Responsive, non-intrusive
 */
export function Sidebar({ trendingTopics, suggestedUsers, onFollowUser, onTopicClick }: SidebarProps) {
  const formatCount = (count: number): string => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  return (
    <aside className="space-y-4" aria-label="Sidebar">
      {/* Trending Topics - High visibility, scannable */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5 text-primary" aria-hidden="true" />
            Trending Now
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 pt-0">
          {trendingTopics.map((topic, index) => (
            <button
              key={topic.id}
              onClick={() => onTopicClick(topic.tag)}
              className="w-full flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`View posts about ${topic.tag}, ${formatCount(topic.postCount)} posts`}
            >
              <span className="text-sm font-medium text-muted-foreground w-5" aria-hidden="true">
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <Hash className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-foreground truncate">{topic.tag}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {formatCount(topic.postCount)} posts · {topic.category}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
            </button>
          ))}
          
          {/* Show More - Clear affordance */}
          <Button
            variant="ghost"
            className="w-full justify-start text-primary hover:text-primary/80 hover:bg-primary/10 mt-2"
          >
            Show more
            <ChevronRight className="ml-auto h-4 w-4" aria-hidden="true" />
          </Button>
        </CardContent>
      </Card>

      {/* Suggested Users - Personalized recommendations */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-primary" aria-hidden="true" />
            Who to Follow
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          {suggestedUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-start gap-3"
            >
              {/* Avatar with hover effect */}
              <a
                href={`#/user/${user.username}`}
                className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
                aria-label={`View ${user.name}'s profile`}
              >
                <Avatar className="h-10 w-10 ring-2 ring-border hover:ring-primary transition-all">
                  <AvatarImage src={user.avatar} alt="" />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {user.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </a>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <a
                      href={`#/user/${user.username}`}
                      className="font-semibold text-foreground hover:underline truncate block focus:outline-none focus-visible:underline"
                    >
                      {user.name}
                    </a>
                    <p className="text-sm text-muted-foreground truncate">@{user.username}</p>
                  </div>
                  
                  {/* Follow Button - Clear action with state */}
                  <Button
                    variant={user.isFollowing ? "outline" : "default"}
                    size="sm"
                    onClick={() => onFollowUser(user.id)}
                    className="shrink-0"
                    aria-label={user.isFollowing ? `Unfollow ${user.name}` : `Follow ${user.name}`}
                    aria-pressed={user.isFollowing}
                  >
                    {user.isFollowing ? "Following" : "Follow"}
                  </Button>
                </div>
                
                {/* Bio - Additional context */}
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {user.bio}
                </p>
              </div>
            </div>
          ))}
          
          <Button
            variant="ghost"
            className="w-full justify-start text-primary hover:text-primary/80 hover:bg-primary/10"
          >
            Show more
            <ChevronRight className="ml-auto h-4 w-4" aria-hidden="true" />
          </Button>
        </CardContent>
      </Card>

      {/* Footer Links - Secondary information */}
      <nav className="px-4 text-xs text-muted-foreground" aria-label="Footer links">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <a href="#" className="hover:underline focus:outline-none focus-visible:underline">Terms</a>
          <a href="#" className="hover:underline focus:outline-none focus-visible:underline">Privacy</a>
          <a href="#" className="hover:underline focus:outline-none focus-visible:underline">Cookies</a>
          <a href="#" className="hover:underline focus:outline-none focus-visible:underline">Accessibility</a>
          <a href="#" className="hover:underline focus:outline-none focus-visible:underline">Help</a>
        </div>
        <p className="mt-2">© 2024 Nexus Community</p>
      </nav>
    </aside>
  )
}
