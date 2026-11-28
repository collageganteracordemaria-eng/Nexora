"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { PageHero } from "@/components/ui/PageHero";
import { Spinner } from "@/components/ui/Loaders";
import { ROUTES } from "@/lib/routes";
import { useLanguage } from "@/context/LanguageContext";

const TOPICS = ["soporte", "compra", "bug", "sugerencia", "colaboracion", "otro"] as const;

export function ContactView() {
  const { user, token } = useAuth();
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<string>("soporte");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName((v) => v || user.name);
      setEmail((v) => v || user.email);
    }
  }, [user]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      await api.post("/contact", { name, email, topic, message, website }, { token });
      setSent(true);
      setMessage("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("contact.error"));
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <PageHero kicker={t("contact")} accent="cyan" image="/games/image-songs/gener.webp" title={<>Parlem<span className="text-grad">.</span></>} text={t("contact.text")} />

      <section className="mx-auto grid max-w-[1800px] gap-10 px-5 py-14 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] xl:px-16">
        <aside className="space-y-5">
          {[
            ["⚡", t("contact.a1.title"), t("contact.a1.text")],
            ["💬", t("contact.a2.title"), t("contact.a2.text")],
            ["🛡️", t("contact.a3.title"), t("contact.a3.text")],
          ].map(([icon, title, text]) => (
            <div key={title} className="panel glow-card flex gap-4 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line-2 bg-void/60 text-2xl">{icon}</span>
              <div>
                <h3 className="display text-2xl">{title}</h3>
                <p className="mt-1 text-sm text-dim">{text}</p>
              </div>
            </div>
          ))}
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href={ROUTES.community} className="btn btn-cyan btn-sm">{t("footer.goCommunity")}</Link>
            <Link href={ROUTES.forgot} className="btn btn-sm">{t("contact.forgot")}</Link>
            <Link href={ROUTES.support} className="btn btn-sm">{t("contact.faq")}</Link>
          </div>
        </aside>

        <div className="panel panel-glow p-6 sm:p-9">
          {sent ? (
            <div className="py-10 text-center">
              <p className="text-6xl">📬</p>
              <h2 className="display mt-4 text-5xl">{t("contact.sent.title")}</h2>
              <p className="mx-auto mt-3 max-w-md text-dim">{t("contact.sent.text")}</p>
              <button type="button" onClick={() => setSent(false)} className="btn mt-7">{t("contact.sent.another")}</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5" noValidate={false}>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="label mb-2 block">{t("contact.name")}</span>
                  <input className="field" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder={t("contact.namePh")} autoComplete="name" />
                </label>
                <label className="block">
                  <span className="label mb-2 block">{t("contact.email")}</span>
                  <input className="field" type="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@correu.com" autoComplete="email" />
                </label>
              </div>
              <label className="block">
                <span className="label mb-2 block">{t("contact.topic")}</span>
                <select className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>
                  {TOPICS.map((id) => <option key={id} value={id}>{t(`contact.topic.${id}`)}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="label mb-2 flex justify-between">{t("contact.message")} <span className="tracking-normal text-dim">{message.length}/3000</span></span>
                <textarea className="field min-h-[190px] resize-y" required minLength={10} maxLength={3000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("contact.messagePh")} />
              </label>
              {/* campo trampa para bots: oculto a las personas */}
              <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>Web <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
              </div>
              {error && <p role="alert" className="rounded-xl border border-neon-pink/50 bg-neon-pink/10 px-4 py-3 text-sm font-semibold text-neon-pink">{error}</p>}
              <button type="submit" disabled={sending} className="btn btn-primary btn-block text-xl">
                {sending ? (<><Spinner /> {t("contact.sending")}</>) : t("contact.send")}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}