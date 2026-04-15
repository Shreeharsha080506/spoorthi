import React, { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { Heart, MessageCircle, Bookmark, Trash2, Send } from "lucide-react";
import {
  useToggleLike,
  useToggleSave,
  useListComments,
  useCreateComment,
  useDeletePost,
  getListPostsQueryKey,
  getGetPostQueryKey,
  getListSavedPostsQueryKey,
  getListCommentsQueryKey,
  getGetStatsQueryKey,
  getGetTopLikedPostsQueryKey
} from "@workspace/api-client-react";
import { Post } from "@workspace/api-client-react/src/generated/api.schemas";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";

export function PostCard({ post }: { post: Post }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  
  const queryClient = useQueryClient();
  const toggleLike = useToggleLike();
  const toggleSave = useToggleSave();
  const deletePost = useDeletePost();
  
  const { data: comments, isLoading: loadingComments } = useListComments(post.id, {
    query: { enabled: showComments, queryKey: getListCommentsQueryKey(post.id) }
  });
  const createComment = useCreateComment();

  const handleLike = () => {
    // Optimistic-ish approach for snappy feel
    toggleLike.mutate({ id: post.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(post.id) });
        queryClient.invalidateQueries({ queryKey: getGetTopLikedPostsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      }
    });
  };

  const handleSave = () => {
    toggleSave.mutate({ id: post.id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(post.id) });
        queryClient.invalidateQueries({ queryKey: getListSavedPostsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      }
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this post?")) {
      deletePost.mutate({ id: post.id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListSavedPostsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetTopLikedPostsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        }
      });
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    
    createComment.mutate({
      id: post.id,
      data: {
        authorName: "You",
        content: commentText.trim(),
      }
    }, {
      onSuccess: () => {
        setCommentText("");
        queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey(post.id) });
        queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(post.id) });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      }
    });
  };

  const isLiked = post.isLiked;
  const isSaved = post.isSaved;

  return (
    <article className="bg-card border border-border sm:rounded-2xl p-4 sm:p-6 mb-4 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border border-border">
            <AvatarImage src={post.authorAvatar || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-medium">
              {post.authorName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-foreground">{post.authorName}</h3>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
        
        {post.authorName === "You" && (
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="mb-4">
        <p className="text-foreground whitespace-pre-wrap leading-relaxed text-[15px] sm:text-base">
          {post.content}
        </p>
        {post.imageUrl && (
          <div className="mt-4 rounded-xl overflow-hidden bg-secondary">
            <img src={post.imageUrl} alt="Post attachment" className="w-full h-auto object-cover max-h-[500px]" loading="lazy" />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border/50">
        <div className="flex items-center gap-1 sm:gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleLike}
            className={cn(
              "rounded-full gap-2 transition-all active:scale-95 group",
              isLiked ? "text-primary hover:text-primary hover:bg-primary/10" : "text-muted-foreground hover:text-primary hover:bg-primary/5"
            )}
          >
            <Heart 
              className={cn("h-5 w-5 transition-transform group-active:scale-110", isLiked && "fill-current animate-like-pop")} 
            />
            <span className="font-medium">{post.likesCount > 0 ? post.likesCount : ''}</span>
          </Button>

          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowComments(!showComments)}
            className="rounded-full gap-2 text-muted-foreground hover:text-foreground hover:bg-secondary active:scale-95"
          >
            <MessageCircle className="h-5 w-5" />
            <span className="font-medium">{post.commentsCount > 0 ? post.commentsCount : ''}</span>
          </Button>
        </div>

        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleSave}
          className={cn(
            "rounded-full gap-2 transition-all active:scale-95",
            isSaved ? "text-foreground bg-secondary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
          )}
        >
          <Bookmark className={cn("h-5 w-5", isSaved && "fill-current")} />
        </Button>
      </div>

      {showComments && (
        <div className="mt-4 pt-4 border-t border-border space-y-4 animate-in fade-in slide-in-from-top-4">
          {loadingComments ? (
            <div className="flex items-center justify-center p-4">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : comments && comments.length > 0 ? (
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage src={comment.authorAvatar || undefined} />
                    <AvatarFallback className="text-xs bg-secondary">{comment.authorName.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="bg-secondary rounded-2xl rounded-tl-none px-4 py-2 flex-1">
                    <div className="flex items-baseline justify-between gap-2 mb-1">
                      <span className="font-semibold text-sm">{comment.authorName}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0">
                        {formatDistanceToNow(new Date(comment.createdAt))}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground text-sm bg-secondary/50 rounded-xl">
              No comments yet. Be the first to start the conversation!
            </div>
          )}

          <form onSubmit={handleCommentSubmit} className="flex gap-2 items-end pt-2">
            <Avatar className="h-8 w-8 shrink-0 hidden sm:block">
              <AvatarFallback className="text-xs bg-primary text-primary-foreground">Y</AvatarFallback>
            </Avatar>
            <div className="relative flex-1">
              <Textarea 
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="min-h-[44px] h-[44px] resize-none rounded-2xl py-3 pr-12 text-sm bg-secondary/50 border-transparent focus-visible:bg-background custom-scrollbar"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleCommentSubmit(e);
                  }
                }}
              />
              <Button 
                type="submit" 
                size="icon" 
                variant="ghost" 
                disabled={!commentText.trim() || createComment.isPending}
                className="absolute right-1 bottom-1 h-9 w-9 text-primary hover:text-primary hover:bg-primary/10 rounded-xl"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      )}
    </article>
  );
}
