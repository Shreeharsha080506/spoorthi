import { useListPosts, getListPostsQueryKey } from "@workspace/api-client-react";
import { PostCard } from "@/components/post-card";
import { CreatePost } from "@/components/create-post";

export function FeedPage() {
  const { data: posts, isLoading } = useListPosts({
    query: { queryKey: getListPostsQueryKey() }
  });

  return (
    <div className="max-w-2xl mx-auto w-full p-4 sm:p-6 sm:pt-8 animate-in fade-in duration-500">
      <CreatePost />
      
      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-6 mb-4 flex flex-col gap-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary"></div>
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-secondary rounded"></div>
                  <div className="h-3 w-20 bg-secondary rounded"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-secondary rounded"></div>
                <div className="h-4 w-5/6 bg-secondary rounded"></div>
                <div className="h-4 w-4/6 bg-secondary rounded"></div>
              </div>
              <div className="flex justify-between pt-2">
                <div className="flex gap-4">
                  <div className="h-8 w-16 bg-secondary rounded-full"></div>
                  <div className="h-8 w-16 bg-secondary rounded-full"></div>
                </div>
                <div className="h-8 w-8 bg-secondary rounded-full"></div>
              </div>
            </div>
          ))
        ) : posts && posts.length > 0 ? (
          posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        ) : (
          <div className="text-center py-20 bg-card border border-dashed border-border rounded-2xl">
            <h3 className="text-xl font-semibold text-foreground mb-2">No posts yet</h3>
            <p className="text-muted-foreground">Be the first to share a moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
