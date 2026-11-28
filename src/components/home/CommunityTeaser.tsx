"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Post } from "@/lib/community";
import { PostCard } from "@/views/community/CommunityView";
import { ROUTES } from "@/lib/routes";
import { useLanguage } from "@/context/LanguageContext";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";
import { rich } from "@/lib/rich";

export function CommunityTeaser() {
  const { t } = useLanguage();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const at = useAutoTranslate((posts ?? []).flatMap((p) => [p.title, p.body]));
  useEffect(() => {
    api.get<{ items: Post[] }>("/community/posts?limit=4&sort=recent").then((r) => setPosts(r.items)).catch(() => setPosts([]));
  }, []);

  return (
    <section className="mx-auto max-w-[1800px] px-5 py-24 sm:px-10 xl:px-16">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="kicker">{t("home.forum.kicker")}</p>
          <h2 className="display mt-3 text-[clamp(2.8rem,7vw,5.4rem)]">{rich(t("home.forum.title"), (s, k) => <span key={k} className="text-grad-cool">{s}</span>)}</h2>
        </div>
        <Link href={ROUTES.community} className="btn btn-sm">{t("home.forum.enter")}</Link>
      </div>
      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        {posts === null
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-36" />)
          : posts.length
            ? posts.map((p) => <PostCard key={p.id} post={p} translate={at} />)
            : <p className="panel col-span-full p-8 text-center text-dim">{t("home.forum.empty")} <Link href={ROUTES.community} className="font-bold text-neon-cyan">{t("home.forum.first")}</Link>.</p>}
      </div>
    </section>
  );
}