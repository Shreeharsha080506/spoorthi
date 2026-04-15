import { useGetStats, getGetStatsQueryKey, useGetTopLikedPosts, getGetTopLikedPostsQueryKey } from "@workspace/api-client-react";
import { PostCard } from "@/components/post-card";
import { Heart, MessageCircle, Share2, Bookmark, BarChart3, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function ExplorePage() {
  const { data: stats, isLoading: loadingStats } = useGetStats({
    query: { queryKey: getGetStatsQueryKey() }
  });

  const { data: topPosts, isLoading: loadingTop } = useGetTopLikedPosts({
    query: { queryKey: getGetTopLikedPostsQueryKey() }
  });

  const statCards = [
    { label: "Total Posts", value: stats?.totalPosts || 0, icon: BarChart3, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Total Likes", value: stats?.totalLikes || 0, icon: Heart, color: "text-primary", bg: "bg-primary/10" },
    { label: "Comments", value: stats?.totalComments || 0, icon: MessageCircle, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Saves", value: stats?.totalSaves || 0, icon: Bookmark, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  return (
    <div className="max-w-2xl mx-auto w-full p-4 sm:p-6 sm:pt-8 animate-in fade-in duration-500">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground">Explore</h2>
        <p className="text-muted-foreground mt-2 text-lg">Community activity and trending moments.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {loadingStats ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-4 animate-pulse">
              <div className="h-8 w-8 bg-secondary rounded-lg mb-3"></div>
              <div className="h-8 w-16 bg-secondary rounded mb-1"></div>
              <div className="h-4 w-20 bg-secondary rounded"></div>
            </div>
          ))
        ) : (
          statCards.map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-4 sm:p-5 flex flex-col hover:border-primary/30 transition-colors">
              <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center mb-4", stat.bg)}>
                <stat.icon className={cn("h-5 w-5", stat.color)} />
              </div>
              <span className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">{stat.value}</span>
              <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
            </div>
          ))
        )}
      </div>

      <div>
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h3 className="text-xl font-semibold text-foreground">Trending Posts</h3>
        </div>

        <div className="space-y-2">
          {loadingTop ? (
            Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-6 mb-4 flex flex-col gap-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary"></div>
                  <div className="h-4 w-32 bg-secondary rounded"></div>
                </div>
                <div className="h-24 w-full bg-secondary rounded"></div>
              </div>
            ))
          ) : topPosts && topPosts.length > 0 ? (
            topPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          ) : (
            <div className="text-center py-16 bg-card border border-dashed border-border rounded-2xl">
              <p className="text-muted-foreground">No trending posts yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
