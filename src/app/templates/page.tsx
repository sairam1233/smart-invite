import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Templates — Browse All Invitation Designs",
  description: "Browse our full gallery of premium animated digital invitation templates for weddings, birthdays, baby showers and more.",
};

const CATEGORY_ORDER = ["wedding", "engagement", "birthday", "babyshower", "housewarming"];

export default function TemplatesPage() {
  const grouped = CATEGORY_ORDER.map((cat) => ({
    cat,
    label: cat.charAt(0).toUpperCase() + cat.slice(1).replace(/([a-z])([A-Z])/g, "$1 $2"),
    items: TEMPLATE_CATALOGUE.filter((t) => t.category === cat),
  })).filter((g) => g.items.length > 0);

  const WA = (name: string) =>
    `https://wa.me/910000000000?text=${encodeURIComponent(`Hi, I want to order the *${name}* template.\n\nBride:\nGroom:\nDate:\nVenue:`)}`;

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com"/>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/>
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet"/>
      <link rel="stylesheet" href="/portfolio.css"/>

      <style>{`
        body{font-family:"Outfit",system-ui,sans-serif;background:#f7f2e8;color:#192019;margin:0;}
        .pg-header{background:linear-gradient(160deg,#0a2c24,#0e3b30 60%,#16553f);color:#f7f2e8;padding:72px 22px 56px;text-align:center;}
        .pg-header h1{font-family:"Fraunces",Georgia,serif;font-size:clamp(2.2rem,5vw,3.4rem);margin:.4rem 0 .8rem;color:#fff;}
        .pg-header p{color:rgba(247,242,232,.75);max-width:44ch;margin:0 auto;}
        .wrap{max-width:1160px;margin:0 auto;padding:0 22px;}
        .cat-section{padding:60px 0 0;}
        .cat-label{font-family:"Outfit",sans-serif;font-size:.76rem;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#b6883c;margin-bottom:24px;}
        .cat-h{font-family:"Fraunces",Georgia,serif;font-size:2rem;margin-bottom:32px;}
        .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin-bottom:64px;}
        .card{background:#fff;border-radius:18px;overflow:hidden;border:1px solid #e6ddc9;box-shadow:0 26px 64px -28px rgba(22,60,40,.28);transition:transform .35s,box-shadow .35s;display:flex;flex-direction:column;}
        .card:hover{transform:translateY(-6px);box-shadow:0 34px 72px -24px rgba(22,60,40,.4);}
        .card-img{position:relative;aspect-ratio:3/4;overflow:hidden;background:#e6ddc9;}
        .card-img img{width:100%;height:100%;object-fit:cover;object-position:top;transition:transform .6s;}
        .card:hover .card-img img{transform:scale(1.05);}
        .card-tag{position:absolute;top:12px;left:12px;background:rgba(14,59,48,.9);color:#e7d2a0;font-size:.68rem;font-weight:600;letter-spacing:.14em;text-transform:uppercase;padding:5px 11px;border-radius:999px;}
        .card-body{padding:20px 22px 24px;display:flex;flex-direction:column;flex:1;}
        .card-name{font-family:"Fraunces",Georgia,serif;font-size:1.5rem;margin-bottom:.15rem;}
        .card-desc{font-size:.92rem;color:#6c6657;margin-bottom:.7rem;flex:1;line-height:1.55;}
        .card-price{font-family:"Fraunces",serif;font-size:1.15rem;color:#0e3b30;font-weight:600;margin-bottom:14px;}
        .tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;}
        .tag-pill{font-size:.68rem;font-weight:500;background:#f0ebe0;color:#6c6657;padding:3px 9px;border-radius:999px;}
        .actions{display:flex;gap:10px;}
        .btn{display:inline-flex;align-items:center;justify-content:center;padding:.65rem 1.2rem;border-radius:999px;font-family:"Outfit",sans-serif;font-weight:600;font-size:.84rem;cursor:pointer;transition:transform .2s,box-shadow .2s;text-decoration:none;}
        .btn-primary{background:linear-gradient(135deg,#cfa75a,#b6883c);color:#2a2010;box-shadow:0 8px 20px -10px rgba(182,136,60,.7);}
        .btn-primary:hover{transform:translateY(-2px);box-shadow:0 12px 26px -10px rgba(182,136,60,.85);}
        .btn-ghost{background:transparent;color:#192019;border:1.5px solid #e6ddc9;}
        .btn-ghost:hover{border-color:#cfa75a;color:#b6883c;}
        .back-link{display:inline-flex;align-items:center;gap:6px;color:#b6883c;font-weight:600;font-size:.9rem;padding:22px 0 0;text-decoration:none;}
        .back-link:hover{color:#0e3b30;}
        @media(max-width:900px){.grid{grid-template-columns:repeat(2,1fr);}}
        @media(max-width:560px){.grid{grid-template-columns:1fr;}}
      `}</style>

      <div className="pg-header">
        <div className="wrap">
          <Link href="/" style={{ color: "rgba(247,242,232,.6)", fontSize: ".85rem", marginBottom: "16px", display: "inline-block" }}>← Back to home</Link>
          <h1>All Templates</h1>
          <p>Every design is animated, mobile-first, and customised with your details. Preview live, then order on WhatsApp.</p>
        </div>
      </div>

      <div className="wrap">
        {grouped.map(({ cat, label, items }) => (
          <section key={cat} className="cat-section">
            <p className="cat-label">{label}</p>
            <h2 className="cat-h">{label} Invitations</h2>
            <div className="grid">
              {items.map((tpl) => (
                <article key={tpl.slug} className="card">
                  <div className="card-img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={tpl.previewImage} alt={tpl.name} loading="lazy"
                    />
                    <span className="card-tag">{label}</span>
                  </div>
                  <div className="card-body">
                    <h3 className="card-name">{tpl.name}</h3>
                    <p className="card-desc">{tpl.description}</p>
                    {tpl.tags && (
                      <div className="tags">
                        {tpl.tags.map((tag) => <span key={tag} className="tag-pill">{tag}</span>)}
                      </div>
                    )}
                    <p className="card-price">{tpl.price}</p>
                    <div className="actions">
                      <Link href={`/invite/${tpl.slug}/demo`} className="btn btn-primary">Preview →</Link>
                      <a href={WA(tpl.name)} target="_blank" rel="noopener" className="btn btn-ghost">Order on WhatsApp</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
        <p style={{ textAlign: "center", color: "#6c6657", padding: "16px 0 64px", fontSize: ".9rem" }}>
          Don't see what you need? <a href={WA("Custom")} target="_blank" rel="noopener" style={{ color: "#b6883c", fontWeight: 600 }}>Ask us for a custom design →</a>
        </p>
      </div>
    </>
  );
}
