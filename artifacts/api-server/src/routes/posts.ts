import { Router, type IRouter } from "express";
import { eq, desc, sql, and } from "drizzle-orm";
import { db, postsTable, likesTable, savesTable, commentsTable } from "@workspace/db";
import {
  CreatePostBody,
  GetPostParams,
  DeletePostParams,
  ToggleLikeParams,
  ToggleSaveParams,
  ListCommentsParams,
  CreateCommentParams,
  CreateCommentBody,
  DeleteCommentParams,
  GetTopLikedPostsResponse,
  GetStatsResponse,
  GetPostResponse,
  ListPostsResponse,
  ListSavedPostsResponse,
  ListCommentsResponse,
  ToggleLikeResponse,
  ToggleSaveResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const SESSION_ID = "default-session";

async function getPostWithInteractions(postId: number) {
  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, postId));
  if (!post) return null;

  const [liked] = await db
    .select()
    .from(likesTable)
    .where(and(eq(likesTable.postId, postId), eq(likesTable.sessionId, SESSION_ID)));

  const [saved] = await db
    .select()
    .from(savesTable)
    .where(and(eq(savesTable.postId, postId), eq(savesTable.sessionId, SESSION_ID)));

  return {
    ...post,
    isLiked: !!liked,
    isSaved: !!saved,
  };
}

async function getPostsWithInteractions() {
  const posts = await db.select().from(postsTable).orderBy(desc(postsTable.createdAt));

  const likes = await db
    .select()
    .from(likesTable)
    .where(eq(likesTable.sessionId, SESSION_ID));

  const saves = await db
    .select()
    .from(savesTable)
    .where(eq(savesTable.sessionId, SESSION_ID));

  const likedPostIds = new Set(likes.map((l) => l.postId));
  const savedPostIds = new Set(saves.map((s) => s.postId));

  return posts.map((post) => ({
    ...post,
    isLiked: likedPostIds.has(post.id),
    isSaved: savedPostIds.has(post.id),
  }));
}

router.get("/posts", async (_req, res): Promise<void> => {
  const posts = await getPostsWithInteractions();
  res.json(ListPostsResponse.parse(posts));
});

router.get("/posts/top-liked", async (_req, res): Promise<void> => {
  const posts = await db
    .select()
    .from(postsTable)
    .orderBy(desc(postsTable.likesCount))
    .limit(10);

  const likes = await db
    .select()
    .from(likesTable)
    .where(eq(likesTable.sessionId, SESSION_ID));

  const saves = await db
    .select()
    .from(savesTable)
    .where(eq(savesTable.sessionId, SESSION_ID));

  const likedPostIds = new Set(likes.map((l) => l.postId));
  const savedPostIds = new Set(saves.map((s) => s.postId));

  const result = posts.map((post) => ({
    ...post,
    isLiked: likedPostIds.has(post.id),
    isSaved: savedPostIds.has(post.id),
  }));

  res.json(GetTopLikedPostsResponse.parse(result));
});

router.post("/posts", async (req, res): Promise<void> => {
  const parsed = CreatePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [post] = await db
    .insert(postsTable)
    .values(parsed.data)
    .returning();

  res.status(201).json(GetPostResponse.parse({ ...post, isLiked: false, isSaved: false }));
});

router.get("/posts/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetPostParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const post = await getPostWithInteractions(params.data.id);
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.json(GetPostResponse.parse(post));
});

router.delete("/posts/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeletePostParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [post] = await db
    .delete(postsTable)
    .where(eq(postsTable.id, params.data.id))
    .returning();

  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/posts/:id/like", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ToggleLikeParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(likesTable)
    .where(and(eq(likesTable.postId, params.data.id), eq(likesTable.sessionId, SESSION_ID)));

  let liked: boolean;

  if (existing) {
    await db.delete(likesTable).where(eq(likesTable.id, existing.id));
    await db
      .update(postsTable)
      .set({ likesCount: sql`${postsTable.likesCount} - 1` })
      .where(eq(postsTable.id, params.data.id));
    liked = false;
  } else {
    await db.insert(likesTable).values({ postId: params.data.id, sessionId: SESSION_ID });
    await db
      .update(postsTable)
      .set({ likesCount: sql`${postsTable.likesCount} + 1` })
      .where(eq(postsTable.id, params.data.id));
    liked = true;
  }

  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, params.data.id));

  res.json(ToggleLikeResponse.parse({ liked, likesCount: post?.likesCount ?? 0 }));
});

router.post("/posts/:id/save", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ToggleSaveParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(savesTable)
    .where(and(eq(savesTable.postId, params.data.id), eq(savesTable.sessionId, SESSION_ID)));

  let saved: boolean;

  if (existing) {
    await db.delete(savesTable).where(eq(savesTable.id, existing.id));
    await db
      .update(postsTable)
      .set({ savesCount: sql`${postsTable.savesCount} - 1` })
      .where(eq(postsTable.id, params.data.id));
    saved = false;
  } else {
    await db.insert(savesTable).values({ postId: params.data.id, sessionId: SESSION_ID });
    await db
      .update(postsTable)
      .set({ savesCount: sql`${postsTable.savesCount} + 1` })
      .where(eq(postsTable.id, params.data.id));
    saved = true;
  }

  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, params.data.id));

  res.json(ToggleSaveResponse.parse({ saved, savesCount: post?.savesCount ?? 0 }));
});

router.get("/posts/:id/comments", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ListCommentsParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const comments = await db
    .select()
    .from(commentsTable)
    .where(eq(commentsTable.postId, params.data.id))
    .orderBy(commentsTable.createdAt);

  res.json(ListCommentsResponse.parse(comments));
});

router.post("/posts/:id/comments", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = CreateCommentParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = CreateCommentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [comment] = await db
    .insert(commentsTable)
    .values({ postId: params.data.id, ...body.data })
    .returning();

  await db
    .update(postsTable)
    .set({ commentsCount: sql`${postsTable.commentsCount} + 1` })
    .where(eq(postsTable.id, params.data.id));

  res.status(201).json(comment);
});

router.delete("/comments/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteCommentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [comment] = await db
    .delete(commentsTable)
    .where(eq(commentsTable.id, params.data.id))
    .returning();

  if (!comment) {
    res.status(404).json({ error: "Comment not found" });
    return;
  }

  await db
    .update(postsTable)
    .set({ commentsCount: sql`${postsTable.commentsCount} - 1` })
    .where(eq(postsTable.id, comment.postId));

  res.sendStatus(204);
});

router.get("/saved-posts", async (_req, res): Promise<void> => {
  const saves = await db
    .select()
    .from(savesTable)
    .where(eq(savesTable.sessionId, SESSION_ID));

  const savedPostIds = saves.map((s) => s.postId);

  if (savedPostIds.length === 0) {
    res.json(ListSavedPostsResponse.parse([]));
    return;
  }

  const posts = await db
    .select()
    .from(postsTable)
    .where(sql`${postsTable.id} = ANY(${savedPostIds})`)
    .orderBy(desc(postsTable.createdAt));

  const likedPosts = await db
    .select()
    .from(likesTable)
    .where(eq(likesTable.sessionId, SESSION_ID));

  const likedPostIds = new Set(likedPosts.map((l) => l.postId));
  const savedPostIdsSet = new Set(savedPostIds);

  const result = posts.map((post) => ({
    ...post,
    isLiked: likedPostIds.has(post.id),
    isSaved: savedPostIdsSet.has(post.id),
  }));

  res.json(ListSavedPostsResponse.parse(result));
});

router.get("/stats", async (_req, res): Promise<void> => {
  const [totalPosts] = await db.select({ count: sql<number>`count(*)::int` }).from(postsTable);
  const [totalLikes] = await db.select({ count: sql<number>`coalesce(sum(likes_count), 0)::int` }).from(postsTable);
  const [totalComments] = await db.select({ count: sql<number>`coalesce(sum(comments_count), 0)::int` }).from(postsTable);
  const [totalSaves] = await db.select({ count: sql<number>`coalesce(sum(saves_count), 0)::int` }).from(postsTable);

  res.json(GetStatsResponse.parse({
    totalPosts: totalPosts?.count ?? 0,
    totalLikes: totalLikes?.count ?? 0,
    totalComments: totalComments?.count ?? 0,
    totalSaves: totalSaves?.count ?? 0,
  }));
});

export default router;
