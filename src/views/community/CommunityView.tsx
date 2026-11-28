"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";
import { useLanguage } from "@/context/LanguageContext";
import { rich } from "@/lib/rich";
import { PageHero } from "@/components/ui/PageHero";
import { Skeleton, Spinner } from "@/components/ui/Loaders";
import { CATEGORIES, timeAgo, type Post } from "@/lib/community";
import { ROUTES } from "@/lib/routes";

interface ListResponse { items: Post[]; total: number; page: number; pages: number }
const SORTS = ["recent", "new", "top", "unanswered"] as const;

export function PostCard({ post, translate = (s: string) => s }: { post: Post; translate?: (s: string) => string }) {
  const { t, locale } = useLanguage();
  const cat = CATEGORIES[post.category] ?? CATEGORIES.general;
  return (
    <Link href={`/community/${post.id}`} className={`panel glow-card flex gap-4 p-5 sm:p-6 ${post.pinned ? "border-neon-violet/50" : ""}`}>
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line-2 bg-void/60 text-3xl">{post.authorAvatar}</span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {post.pinned && <span className="tag tag-violet">{t("co.pinned")}</span>}
          <span className={`tag ${cat.tag}`}>{t(`co.cat.${post.category in CATEGORIES ? post.category : "general"}`)}</span>
          {post.official && <span className="tag tag-lime">{t("co.team")}</span>}
        </div>
        <h3 className="display mt-2 text-[1.7rem] leading-tight sm:text-3xl">{translate(post.title)}</h3>
        <p className="mt-1 line-clamp-2 text-dim">{translate(post.body)}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold text-dim">
          <span>{post.authorName}</span>
          <span>{timeAgo(post.lastActivityAt, t, locale)}</span>
          <span className={post.liked ? "text-neon-pink" : ""}>♥ {post.likeCount}</span>
          <span>💬 {post.replyCount}</span>
        </p>
      </div>
    </Link>
  );
}

export function CommunityView() {
  const router = useRouter();
  const { token, user } = useAuth();
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<string>("recent");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{ posts: number; replies: number } | null>(null);

  const [composer, setComposer] = useState(false);
  const [cCat, setCCat] = useState("general");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const { t } = useLanguage();
  const at = useAutoTranslate((data?.items ?? []).flatMap((p) => [p.title, p.body]));

  useEffect(() => { const id = setTimeout(() => { setQ(search.trim()); setPage(1); }, 350); return () => clearTimeout(id); }, [search]);
  useEffect(() => { api.get<{ posts: number; replies: number }>("/community/stats").then(setStats).catch(() => undefined); }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ sort, page: String(page) });
    if (category !== "all") params.set("category", category);
    if (q) params.set("q", q);
    try {
      setData(await api.get<ListResponse>(`/community/posts?${params}`, { token }));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t("co.errLoad"));
    } finally {
      setLoading(false);
    }
  }, [category, sort, q, page, token]);
  useEffect(() => { load(); }, [load]);

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setPostError(null);
    setPosting(true);
    try {
      const res = await api.post<{ id: string }>("/community/posts", { category: cCat, title, body }, { token });
      router.push(`/community/${res.id}`);
    } catch (err) {
      setPostError(err instanceof ApiError ? err.message : t("co.errPost"));
      setPosting(false);
    }
  }

  return (
    <div>
      <PageHero kicker={t("co.kicker")} accent="violet" image="/games/image-songs/santes.webp" title={rich(t("co.title"), (s, k) => <span key={k} className="text-grad">{s}</span>)} text={t("co.text")}>
        <button type="button" onClick={() => setComposer((v) => !v)} className="btn btn-primary">{composer ? t("co.close") : t("co.newThread")}</button>
        {stats && <><span className="tag tag-cyan !text-sm">{stats.posts} fils</span><span className="tag tag-pink !text-sm">{stats.replies} respostes</span></>}
      </PageHero>

      <section className="mx-auto max-w-[1800px] px-5 py-10 sm:px-10 xl:px-16">
        {composer && (
          <div className="panel panel-glow mb-10 p-6 sm:p-8">
            {!user ? (
              <div className="text-center">
                <p className="display text-4xl">{t("co.loginTitle")}</p>
                <p className="mt-2 text-dim">{t("co.loginText")}</p>
                <div className="mt-5 flex justify-center gap-3">
                  <Link href={`${ROUTES.login}?next=/community`} className="btn btn-primary">{t("req.login")}</Link>
                  <Link href={`${ROUTES.register}?next=/community`} className="btn">{t("req.register")}</Link>
                </div>
              </div>
            ) : (
              <form onSubmit={publish} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
                  <label className="block"><span className="label mb-2 block">{t("co.category")}</span>
                    <select className="field" value={cCat} onChange={(e) => setCCat(e.target.value)}>
                      {Object.entries(CATEGORIES).map(([id, c]) => <option key={id} value={id}>{t(`co.cat.${id}`)}</option>)}
                    </select>
                  </label>
                  <label className="block"><span className="label mb-2 block">{t("co.titleLabel")}</span>
                    <input className="field" required minLength={4} maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("co.titlePh")} />
                  </label>
                </div>
                <label className="block"><span className="label mb-2 flex justify-between">{t("contact.message")} <span className="tracking-normal text-dim">{body.length}/5000</span></span>
                  <textarea className="field min-h-[160px] resize-y" required minLength={5} maxLength={5000} value={body} onChange={(e) => setBody(e.target.value)} placeholder={t("co.bodyPh")} />
                </label>
                {postError && <p role="alert" className="rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 text-sm font-semibold text-neon-pink">{postError}</p>}
                <button type="submit" disabled={posting} className="btn btn-primary">{posting ? <><Spinner /> {t("co.posting")}</> : t("co.publish")}</button>
              </form>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {[["all", t("shop.all")], ...Object.keys(CATEGORIES).map((id) => [id, t(`co.cat.${id}`)])].map(([id, label]) => (
              <button key={id} type="button" onClick={() => { setCategory(id); setPage(1); }} className={`tag cursor-pointer !px-3.5 !py-1.5 transition ${category === id ? "tag-cyan" : "hover:border-neon-cyan/50"}`}>{label}</button>
            ))}
          </div>
          <div className="ml-auto flex w-full flex-wrap gap-3 sm:w-auto">
            <input className="field !w-full sm:!w-64" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("co.searchPh")} aria-label={t("co.searchAria")} />
            <select className="field !w-full sm:!w-48" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label={t("co.sortAria")}>
              {SORTS.map((id) => <option key={id} value={id}>{t(`co.sort.${id}`)}</option>)}
            </select>
          </div>
        </div>

        {error && <p role="alert" className="mt-8 rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 font-semibold text-neon-pink">{error}</p>}

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {loading ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40" />)
            : data?.items.length ? data.items.map((p) => <PostCard key={p.id} post={p} translate={at} />)
            : <p className="panel col-span-full p-10 text-center text-lg text-dim">{t("co.empty")}</p>}
        </div>

        {data && data.pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-4">
            <button type="button" className="btn btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{t("co.prev")}</button>
            <span className="tech text-dim">{data.page} / {data.pages}</span>
            <button type="button" className="btn btn-sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>{t("co.next")}</button>
          </div>
        )}
      </section>
    </div>
  );
}