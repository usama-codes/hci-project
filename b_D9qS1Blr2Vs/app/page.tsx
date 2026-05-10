"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Feed } from "@/components/feed"
import { Sidebar } from "@/components/sidebar"
import type { Post } from "@/components/post-card"

/**
 * Nexus Social Community App
 * 
 * This app demonstrates comprehensive HCI principles from the course:
 * 
 * ═══════════════════════════════════════════════════════════════════
 * PACT ANALYSIS
 * ═══════════════════════════════════════════════════════════════════
 * 
 * People:
 * - Primary: Young adults (18-35) familiar with social media
 * - Secondary: Older users who need clear affordances
 * - Skill levels: Novice to expert social media users
 * 
 * Activities:
 * - Browsing feed, creating posts, interacting (like/comment/share)
 * - Following users, discovering trending topics
 * - Searching for content and people
 * 
 * Context:
 * - Desktop and mobile environments
 * - Casual browsing (home) or focused tasks (posting)
 * - Variable attention levels
 * 
 * Technology:
 * - Responsive web app (desktop-first, mobile-friendly)
 * - Modern browsers with JavaScript
 * - Touch and mouse/keyboard input
 * 
 * ═══════════════════════════════════════════════════════════════════
 * NORMAN'S DESIGN PRINCIPLES
 * ═══════════════════════════════════════════════════════════════════
 * 
 * 1. Visibility:
 *    - Navigation always visible in header
 *    - Action buttons clearly displayed on posts
 *    - Character count visible when composing
 *    - Notification badges show unread counts
 * 
 * 2. Feedback:
 *    - Heart fills when liking (color + fill change)
 *    - Buttons have hover/focus states
 *    - Loading spinners during async operations
 *    - Character count changes color near limit
 * 
 * 3. Constraints:
 *    - 280 character limit prevents long posts
 *    - Post button disabled when empty/over limit
 *    - Dropdown menus limit available options
 * 
 * 4. Mapping:
 *    - Left-to-right reading flow matches content layout
 *    - Top-to-bottom feed matches newest-first mental model
 *    - Like count next to like button (spatial proximity)
 * 
 * 5. Consistency:
 *    - All cards use same styling and spacing
 *    - Icons consistent across features (Heart = like everywhere)
 *    - Button styles uniform throughout app
 * 
 * 6. Affordance:
 *    - Buttons look pressable (shadows, colors)
 *    - Text areas invite input (placeholder text)
 *    - Links are underlined/colored
 *    - Avatar rings suggest clickability
 * 
 * ═══════════════════════════════════════════════════════════════════
 * SHNEIDERMAN'S 8 GOLDEN RULES
 * ═══════════════════════════════════════════════════════════════════
 * 
 * 1. Strive for Consistency:
 *    - Consistent color scheme (teal primary, dark bg)
 *    - Uniform button sizes and spacing
 *    - Same interaction patterns throughout
 * 
 * 2. Cater to Universal Usability:
 *    - ARIA labels for screen readers
 *    - Keyboard navigation support
 *    - Tooltips for icon-only buttons
 *    - Focus visible states
 * 
 * 3. Offer Informative Feedback:
 *    - Loading states (spinners, disabled buttons)
 *    - Success indicators (filled heart, count changes)
 *    - Error prevention (disabled states)
 * 
 * 4. Design Dialogs for Closure:
 *    - Post clears after successful submission
 *    - Bookmark state clearly shows saved
 *    - Following button changes to "Following"
 * 
 * 5. Prevent Errors:
 *    - Character limit with visual warning
 *    - Disabled post button when invalid
 *    - Confirmation for destructive actions
 * 
 * 6. Permit Easy Reversal:
 *    - Unlike/unbookmark available
 *    - Clear button to reset post content
 *    - Unfollow option always available
 * 
 * 7. Support Internal Locus of Control:
 *    - Manual refresh button
 *    - Tab selection (For You/Following)
 *    - User chooses what to engage with
 * 
 * 8. Reduce Short-term Memory Load:
 *    - Character count always visible
 *    - Keyboard shortcuts displayed
 *    - Recognition over recall (icons + labels)
 * 
 * ═══════════════════════════════════════════════════════════════════
 * NORMAN'S ACTION MODEL (Gulf of Execution & Evaluation)
 * ═══════════════════════════════════════════════════════════════════
 * 
 * Gulf of Execution (Intention → Action):
 * - Clear buttons with recognizable icons
 * - Familiar social media patterns
 * - Visible call-to-action ("What's happening?")
 * 
 * Gulf of Evaluation (Feedback → Understanding):
 * - Immediate visual feedback (heart fills)
 * - Count updates confirm action
 * - State changes are obvious (color, fill)
 * 
 * ═══════════════════════════════════════════════════════════════════
 * MENTAL MODELS & INTERACTION STYLES
 * ═══════════════════════════════════════════════════════════════════
 * 
 * Mental Models:
 * - Follows Twitter/X conventions users already know
 * - Feed scrolls like expected social media
 * - Profile pictures link to profiles
 * 
 * Interaction Styles:
 * - Direct Manipulation: Like with single click
 * - Form Fill-in: Create post text area
 * - Menu Selection: Dropdown options
 * 
 * ═══════════════════════════════════════════════════════════════════
 * HUMAN CONSTRAINTS (Vision, Memory, Haptics)
 * ═══════════════════════════════════════════════════════════════════
 * 
 * Vision:
 * - High contrast (light text on dark background)
 * - 16px+ font sizes for readability
 * - Clear visual hierarchy
 * - Color not sole indicator (icon + color for likes)
 * 
 * Memory:
 * - Recognition over recall
 * - Visible character count
 * - Keyboard shortcuts displayed
 * - Recent actions visible
 * 
 * Haptics/Touch:
 * - 44px+ touch targets (mobile)
 * - Adequate spacing between interactive elements
 * - Clear hover/active states
 */

// Mock data for demonstration
const currentUser = {
  name: "Alex Johnson",
  username: "alexj",
  avatar: "https://i.pravatar.cc/150?u=alex"
}

const mockPosts: Post[] = [
  {
    id: "1",
    author: {
      name: "Sarah Chen",
      username: "sarahc",
      avatar: "https://i.pravatar.cc/150?u=sarah",
      verified: true
    },
    content: "Just finished reading about Norman's Design Principles in HCI class. The concept of affordances is so fascinating - how visual cues suggest how objects should be used! 📚\n\nWhat design principle do you find most important?",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
    likes: 42,
    comments: 8,
    shares: 3,
    isLiked: false,
    isBookmarked: false
  },
  {
    id: "2",
    author: {
      name: "Marcus Rivera",
      username: "marcus_r",
      avatar: "https://i.pravatar.cc/150?u=marcus",
      verified: false
    },
    content: "The best interfaces are invisible. When users don't notice the design, that means it's working perfectly. ✨",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=400&fit=crop",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    likes: 156,
    comments: 23,
    shares: 12,
    isLiked: true,
    isBookmarked: true
  },
  {
    id: "3",
    author: {
      name: "Emily Watson",
      username: "emilyw",
      avatar: "https://i.pravatar.cc/150?u=emily",
      verified: true
    },
    content: "Working on accessibility features today. Remember: designing for accessibility benefits everyone, not just users with disabilities.\n\n• Screen reader support\n• Keyboard navigation\n• High contrast modes\n• Focus indicators\n\nWhat accessibility features do you prioritize?",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
    likes: 234,
    comments: 45,
    shares: 67,
    isLiked: false,
    isBookmarked: false
  },
  {
    id: "4",
    author: {
      name: "David Park",
      username: "davidp",
      avatar: "https://i.pravatar.cc/150?u=david",
      verified: false
    },
    content: "Shneiderman's 8 Golden Rules are still incredibly relevant today. My favorite: \"Strive for consistency.\" It reduces cognitive load and makes interfaces more learnable.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8 hours ago
    likes: 89,
    comments: 12,
    shares: 5,
    isLiked: false,
    isBookmarked: false
  },
  {
    id: "5",
    author: {
      name: "Lisa Thompson",
      username: "lisat",
      avatar: "https://i.pravatar.cc/150?u=lisa",
      verified: true
    },
    content: "Just completed a user testing session. The difference between what users say they do and what they actually do is always eye-opening! 👀\n\nAlways test with real users, not just assumptions.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    likes: 312,
    comments: 56,
    shares: 28,
    isLiked: true,
    isBookmarked: false
  }
]

const trendingTopics = [
  { id: "1", tag: "HCIDesign", postCount: 12500, category: "Technology" },
  { id: "2", tag: "UserExperience", postCount: 8900, category: "Design" },
  { id: "3", tag: "Accessibility", postCount: 6700, category: "Technology" },
  { id: "4", tag: "DesignThinking", postCount: 5400, category: "Business" },
  { id: "5", tag: "UIPatterns", postCount: 4200, category: "Design" }
]

const suggestedUsers = [
  {
    id: "1",
    name: "Dr. Jane Miller",
    username: "drjanemiller",
    avatar: "https://i.pravatar.cc/150?u=jane",
    bio: "HCI Researcher | Professor at Tech University | Author of 'Human-Centered Design'",
    isFollowing: false
  },
  {
    id: "2",
    name: "Mike Chen",
    username: "mikechen_ux",
    avatar: "https://i.pravatar.cc/150?u=mike",
    bio: "Lead UX Designer @BigTech | Passionate about inclusive design",
    isFollowing: false
  },
  {
    id: "3",
    name: "Anna Rodriguez",
    username: "anna_designs",
    avatar: "https://i.pravatar.cc/150?u=anna",
    bio: "Product Designer | Accessibility advocate | Coffee enthusiast ☕",
    isFollowing: true
  }
]

export default function HomePage() {
  const [users, setUsers] = useState(suggestedUsers)

  const handleFollowUser = (userId: string) => {
    setUsers(prev => prev.map(user => 
      user.id === userId 
        ? { ...user, isFollowing: !user.isFollowing }
        : user
    ))
  }

  const handleTopicClick = (tag: string) => {
    console.log("Navigate to topic:", tag)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header - Fixed, always visible navigation */}
      <Header 
        currentUser={currentUser}
        notificationCount={3}
        messageCount={7}
      />

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex gap-6">
          {/* Feed - Primary content area */}
          <div className="flex-1 max-w-2xl">
            <Feed 
              currentUser={currentUser}
              initialPosts={mockPosts}
            />
          </div>

          {/* Sidebar - Secondary content, hidden on mobile */}
          <div className="hidden lg:block w-80 shrink-0">
            <div className="sticky top-20">
              <Sidebar 
                trendingTopics={trendingTopics}
                suggestedUsers={users}
                onFollowUser={handleFollowUser}
                onTopicClick={handleTopicClick}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Skip to main content link for accessibility */}
      <a 
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-md"
      >
        Skip to main content
      </a>
    </div>
  )
}
