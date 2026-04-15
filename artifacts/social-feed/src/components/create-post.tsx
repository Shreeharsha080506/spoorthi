import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Image as ImageIcon, Send } from "lucide-react";
import { useCreatePost, getListPostsQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function CreatePost() {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  
  const queryClient = useQueryClient();
  const createPost = useCreatePost();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    createPost.mutate({
      data: {
        authorName: "You",
        content: content.trim(),
        imageUrl: imageUrl.trim() || undefined,
      }
    }, {
      onSuccess: () => {
        setContent("");
        setImageUrl("");
        setShowImageInput(false);
        queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      }
    });
  };

  return (
    <div className="bg-card border border-border sm:rounded-2xl p-4 sm:p-6 mb-6 shadow-sm">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-4">
          <Avatar className="h-10 w-10 shrink-0 hidden sm:flex">
            <AvatarFallback className="bg-primary text-primary-foreground font-semibold">Y</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-3">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind?"
              className="min-h-[100px] text-base sm:text-lg resize-none border-transparent bg-secondary/50 focus-visible:bg-background focus-visible:ring-1 transition-colors rounded-xl"
            />
            
            {showImageInput && (
              <div className="animate-in fade-in slide-in-from-top-2">
                <input 
                  type="url"
                  placeholder="Paste an image URL here..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full text-sm rounded-lg border border-border bg-background px-3 py-2 outline-none focus:ring-1 focus:ring-primary"
                />
                {imageUrl && (
                  <div className="mt-2 relative rounded-lg overflow-hidden h-32 bg-secondary flex items-center justify-center">
                    <img 
                      src={imageUrl} 
                      alt="Preview" 
                      className="w-full h-full object-cover opacity-50"
                      onError={(e) => (e.currentTarget.style.display = 'none')}
                    />
                  </div>
                )}
              </div>
            )}
            
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowImageInput(!showImageInput)}
                className="text-muted-foreground hover:text-primary gap-2 rounded-full"
              >
                <ImageIcon className="h-4 w-4" />
                <span className="hidden sm:inline text-sm">Add Image</span>
              </Button>
              
              <Button 
                type="submit" 
                disabled={!content.trim() || createPost.isPending}
                className="rounded-full px-6 gap-2"
              >
                {createPost.isPending ? "Posting..." : "Post"}
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
