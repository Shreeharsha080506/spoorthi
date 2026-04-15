import { useListSavedPosts, getListSavedPostsQueryKey } from "@workspace/api-client-react";
import { PostCard } from "@/components/post-card";
import { BookmarkIcon } from "lucide-react";

export function SavedPage() {
  const { data: savedPosts, isLoading } = useListSavedPosts({
    query: { queryKey: getListSavedPostsQueryKey() }
  });

  return (
    <div className="max-w-2xl mx-auto w-full p-4 sm:p-6 sm:pt-8 animate-in fade-in duration-500">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground">Saved Moments</h2>
        <p className="text-muted-foreground mt-2 text-lg">Your personal collection of favorite posts.</p>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-6 mb-4 flex flex-col gap-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary"></div>
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-secondary rounded"></div>
                  <div className="h-3 w-20 bg-secondary rounded"></div>
                </div>
              </div>
              <div className="h-20 w-full bg-secondary rounded"></div>
            </div>
          ))
        ) : savedPosts && savedPosts.length > 0 ? (
          savedPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-24 bg-card/50 border border-dashed border-border rounded-3xl text-center px-4">
            <div className="h-16 w-16 bg-secondary text-muted-foreground rounded-full flex items-center justify-center mb-4">
              <BookmarkIcon className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Nothing saved yet</h3>
            <p className="text-muted-foreground max-w-sm">
              When you find a post you want to come back to, tap the bookmark icon to save it here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
