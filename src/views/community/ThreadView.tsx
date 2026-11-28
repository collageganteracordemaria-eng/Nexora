"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";
import { useLanguage } from "@/context/LanguageContext";
import { Skeleton, Spinner } from "@/components/ui/Loaders";
import { CATEGORIES, timeAgo, type Post, type Reply } from "@/lib/community";
import { ROUTES } from "@/lib/routes";

export function ThreadView() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { token, user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { t, locale } = useLanguage();
  const at = useAutoTranslate([post?.title, post?.body, ...replies.map((r) => r.body)]);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const res = await api.get<{ post: Post; replies: Reply[] }>(`/community/posts/${id}`, { token });
      setPost(res.post);
      setReplies(res.replies);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t("co.errThread"));
    } finally {
      setLoading(false);
    }
  }, [id, token]);
  useEffect(() => { load(); }, [load]);

  async function reply(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setFormError(null);
    setSending(true);
    try {
      await api.post(`/community/posts/${id}/replies`, { body: text }, { token });
      setText("");
      await load();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : t("co.errReply"));
    } finally {
      setSending(false);
    }
  }

  async function like() {
    if (!token || !post) return;
    try {
      const res = await api.post<{ liked: boolean; likeCount: number }>(`/community/posts/${post.id}/like`, undefined, { token });
      setPost({ ...post, liked: res.liked, likeCount: res.likeCount });
    } catch { /* sin acción */ }
  }

  async function removePost() {
    if (!token || !post || !window.confirm(t("co.confirmDelete"))) return;
    try { await api.delete(`/community/posts/${post.id}`, { token }); router.push(ROUTES.community); } catch (e) { setFormError(e instanceof ApiError ? e.message : t("co.errDelete")); }
  }
  async function removeReply(rid: string) {
    if (!token || !window.confirm(t("co.confirmDeleteReply"))) return;
    try { await api.delete(`/community/replies/${rid}`, { token }); await load(); } catch (e) { setFormError(e instanceof ApiError ? e.message : t("co.errDelete")); }
  }

  const cat = post ? CATEGORIES[post.category] ?? CATEGORIES.general : null;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-12 sm:px-10">
      <Link href={ROUTES.community} className="btn btn-sm">{t("co.back")}</Link>

      {loading ? <Skeleton className="mt-8 h-72" /> : error ? (
        <p role="alert" className="mt-8 rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 font-semibold text-neon-pink">{error}</p>
      ) : post && cat ? (
        <>
          <article className="panel panel-glow mt-8 p-6 sm:p-9">
            <div className="flex flex-wrap items-center gap-2">
              {post.pinned && <span className="tag tag-violet">{t("co.pinned")}</span>}
              <span className={`tag ${cat.tag}`}>{t(`co.cat.${post.category in CATEGORIES ? post.category : "general"}`)}</span>
              {post.official && <span className="tag tag-lime">{t("co.team")}</span>}
            </div>
            <h1 className="display mt-3 text-[clamp(2.4rem,6vw,4.4rem)] leading-[0.95]">{at(post.title)}</h1>
            <div className="mt-4 flex items-center gap-3 text-dim">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-line-2 bg-void/60 text-2xl">{post.authorAvatar}</span>
              <span className="font-bold text-fg">{post.authorName}</span>
              <span>· {timeAgo(post.createdAt, t, locale)}</span>
            </div>
            <p className="prose-post mt-6 text-lg leading-relaxed text-fg/90">{at(post.body)}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-5">
              <button type="button" onClick={like} disabled={!user} title={user ? t("co.like") : t("co.likeLogin")} className={`btn btn-sm ${post.liked ? "!border-neon-pink !text-neon-pink" : ""}`}>♥ {post.likeCount}</button>
              <span className="tag">💬 {post.replyCount}</span>
              {post.mine && <button type="button" onClick={removePost} className="btn btn-sm ml-auto !text-neon-pink">{t("co.deleteThread")}</button>}
            </div>
          </article>

          <h2 className="display mt-12 text-4xl">{t("co.replies")} <span className="text-dim">({replies.length})</span></h2>
          <ul className="mt-5 space-y-4">
            {replies.map((r) => (
              <li key={r.id} className="panel flex gap-4 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line-2 bg-void/60 text-2xl">{r.authorAvatar}</span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm text-dim">
                    <b className="text-fg">{r.authorName}</b>{r.official && <span className="tag tag-lime">{t("co.team")}</span>}<span>· {timeAgo(r.createdAt, t, locale)}</span>
                    {r.mine && <button type="button" onClick={() => removeReply(r.id)} className="ml-auto text-xs font-bold uppercase tracking-widest text-neon-pink hover:underline">{t("co.deleteReply")}</button>}
                  </p>
                  <p className="prose-post mt-2 text-fg/90">{at(r.body)}</p>
                </div>
              </li>
            ))}
            {!replies.length && <li className="panel p-6 text-center text-dim">{t("co.noReplies")}</li>}
          </ul>

          <div className="panel mt-8 p-6">
            {user ? (
              <form onSubmit={reply} className="space-y-4">
                <label className="block"><span className="label mb-2 flex justify-between">{t("co.yourReply")} <span className="tracking-normal text-dim">{text.length}/3000</span></span>
                  <textarea className="field min-h-[120px] resize-y" required minLength={2} maxLength={3000} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("co.replyPh")} />
                </label>
                {formError && <p role="alert" className="rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 text-sm font-semibold text-neon-pink">{formError}</p>}
                <button type="submit" disabled={sending} className="btn btn-primary">{sending ? <><Spinner /> {t("contact.sending")}</> : t("co.reply")}</button>
              </form>
            ) : (
              <div className="text-center">
                <p className="text-dim">{t("co.replyLogin")}</p>
                <div className="mt-4 flex justify-center gap-3">
                  <Link href={`${ROUTES.login}?next=/community/${id}`} className="btn btn-primary">{t("req.login")}</Link>
                  <Link href={`${ROUTES.register}?next=/community/${id}`} className="btn">{t("req.register")}</Link>
                </div>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}