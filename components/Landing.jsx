import { CATS, CITIES, LIME, VIO, INK, LINE, MUTED, PAL, ui, fmt } from '../lib/theme';
import { SERVICES, CITY, LABELS, homePath, renoPath, hasCombo } from '../lib/seo/pages';
import { content, uiText } from '../lib/seo/content';
import { crumbsLd, jsonLd } from '../lib/seo/meta';
import { fetchJobs } from '../lib/jobs';
import { Logo, LangLinks } from './shared';
import LandingClient from './LandingClient';
import PostMeta from './PostMeta';
import VacancyCard from './VacancyCard';
import { getVacancies } from '../lib/vacancies';
import { VT } from '../lib/vacancyText';

// Pages for people who look for work. The tradespeople pages are for customers, so they show no vacancies.
const WORK_PAGES = ['brigady', 'uklid', 'stehovani', 'stavebni-prace'];

const h2 = { ...ui.h, fontSize: 'clamp(22px, 3vw, 30px)', letterSpacing: -0.5 };
const text = { margin: 0, fontSize: 17, lineHeight: 1.65, color: '#C9CDE0' };
const grid = (min) => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`, gap: 14 });
const section = { display: 'flex', flexDirection: 'column', gap: 18, marginTop: 36 };
const pill = { padding: '12px 16px', borderRadius: 14, border: `1px solid ${LINE}`, color: '#fff', fontWeight: 700, fontSize: 15, textDecoration: 'none' };

/** Search landing page: a service, a city, or a service in a city. Rendered on the server. */
export default async function Landing({ lang, service, city }) {
  const c = content(lang, service || city, service ? city : null);
  const u = uiText(lang), names = LABELS[lang];
  const path = (l) => '/' + [l, service, city].filter(Boolean).join('/');
  const home = homePath(lang);

  const crumbs = [[u.home, home]];
  if (service) crumbs.push([names[service], `/${lang}/${service}`]);
  if (city) crumbs.push([names[city], path(lang)]);

  const filter = [service && `category=in.(${SERVICES[service].join(',')})`, city && `city=eq.${CITY[city]}`].filter(Boolean).join('&');
  const jobs = await fetchJobs(`select=id,title,category,city,budget,per,created_at&${filter}&order=created_at.desc&limit=6`, 3600);

  const vacancies = VT[lang] && (!service || WORK_PAGES.includes(service))
    ? (await getVacancies()).filter((v) => (!service || SERVICES[service].includes(v.cat)) && (!city || v.city === CITY[city])).slice(0, 6)
    : [];

  const services = Object.keys(SERVICES).filter((s) => s !== service)
    .map((s) => ({ label: names[s], href: city && hasCombo(s, city) ? `/${lang}/${s}/${city}` : `/${lang}/${s}` }));
  const cities = Object.keys(CITY).filter((k) => k !== city)
    .map((k) => ({ label: names[k], href: service && hasCombo(service, k) ? `/${lang}/${service}/${k}` : `/${lang}/${k}` }));

  const post = <a href={`${home}?post=1`} style={{ ...ui.btn, background: LIME, color: INK }}>{u.post}</a>;
  const work = <a href={`${home}?auth=worker`} style={{ ...ui.btn, ...ui.ghost }}>{u.work}</a>;

  return (
    <main style={ui.page}>
      <LandingClient lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(crumbsLd(crumbs))} />
      <div style={ui.wrap}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Logo href={home} />
          <LangLinks lang={lang} paths={{ uk: path('uk'), cs: path('cs'), en: path('en') }} />
        </div>

        <nav aria-label="Breadcrumb" style={{ fontSize: 14, color: MUTED, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {crumbs.map(([name, href], i) => (i < crumbs.length - 1
            ? <span key={href}><a href={href} style={{ color: MUTED }}>{name}</a> /</span>
            : <span key={href} aria-current="page">{name}</span>))}
        </nav>

        <header style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 780 }}>
          <h1 style={{ ...ui.h, fontSize: 'clamp(32px, 5.4vw, 56px)', lineHeight: 1.12, letterSpacing: -1.5 }}>{c.h1}</h1>
          {c.intro.map((p) => <p key={p} style={text}>{p}</p>)}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>{service === 'brigady' ? <>{work}{post}</> : <>{post}{work}</>}</div>
        </header>

        {c.tasks && (
          <section style={section}>
            <h2 style={h2}>{u.tasks}</h2>
            <ul style={{ ...grid(280), listStyle: 'none', margin: 0, padding: 0 }}>
              {c.tasks.map((x, i) => (
                <li key={x} style={{ ...ui.card, padding: 18, display: 'flex', gap: 12, alignItems: 'center', fontWeight: 700 }}>
                  <span aria-hidden="true" style={{ flex: 'none', width: 10, height: 10, borderRadius: 3, background: PAL[i % 4] }} />{x}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section style={section}>
          <h2 style={h2}>{u.open}</h2>
          {jobs.length ? (
            <div style={grid(280)}>
              {jobs.map((j) => (
                <a key={j.id} href={`/job/${j.id}`} style={{ ...ui.card, color: '#fff', textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span style={{ color: MUTED, fontSize: 13 }}>{CATS[lang][j.category]} · {CITIES[lang][j.city]}</span>
                  <b style={{ fontSize: 18 }}>{j.title}</b>
                  <span style={{ color: LIME, fontWeight: 800 }}>{fmt(j.budget)} Kč{j.per === 1 ? u.perHour : ''}</span>
                  <PostMeta id={j.id} date={j.created_at} lang={lang} />
                </a>
              ))}
            </div>
          ) : <p style={text}>{u.none}</p>}
        </section>

        {vacancies.length > 0 && (
          <section style={section}>
            <h2 style={h2}>{VT[lang].fresh}</h2>
            <div style={grid(280)}>{vacancies.map((v) => <VacancyCard key={v.id} v={v} lang={lang} />)}</div>
            <a href={`/${lang}/vakance${city ? `?city=${city}` : ''}`} style={{ ...ui.btn, ...ui.ghost, alignSelf: 'flex-start' }}>{VT[lang].all}</a>
          </section>
        )}

        <section style={section}>
          <h2 style={h2}>{c.tipsT || u.tips}</h2>
          <div style={grid(300)}>
            {c.tips.map(([t, s]) => (
              <div key={t} style={ui.card}><h3 style={{ margin: '0 0 8px', fontSize: 18 }}>{t}</h3><p style={{ ...text, fontSize: 15 }}>{s}</p></div>
            ))}
          </div>
        </section>

        <section style={section}>
          <h2 style={h2}>{u.how}</h2>
          <ol style={{ ...grid(300), listStyle: 'none', margin: 0, padding: 0 }}>
            {u.steps.map(([t, s], i) => (
              <li key={t}><h3 style={{ margin: '0 0 8px', fontSize: 18 }}><span style={{ color: LIME }}>{i + 1}.</span> {t}</h3><p style={{ ...text, fontSize: 15 }}>{s}</p></li>
            ))}
          </ol>
        </section>

        {c.faq && (
          <section style={section}>
            <h2 style={h2}>{u.faq}</h2>
            {c.faq.map(([q, a]) => (
              <div key={q} style={{ borderTop: `1px solid ${LINE}`, paddingTop: 16, maxWidth: 780 }}><h3 style={{ margin: '0 0 8px', fontSize: 18 }}>{q}</h3><p style={{ ...text, fontSize: 16 }}>{a}</p></div>
            ))}
          </section>
        )}

        {service !== 'brigady' && (
          <section style={{ ...ui.card, background: VIO, border: 0, marginTop: 36, display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
            <div><h2 style={{ ...h2, fontSize: 22 }}>{u.reno}</h2><p style={{ margin: '8px 0 0', fontSize: 16 }}>{u.renoS}</p></div>
            <a href={renoPath(lang)} style={{ ...ui.btn, background: INK, color: LIME }}>{u.renoB}</a>
          </section>
        )}

        {[[u.more, services], [u.cities, cities]].map(([t, links]) => (
          <nav key={t} aria-label={t} style={section}>
            <h2 style={{ ...h2, fontSize: 20 }}>{t}</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{links.map((l) => <a key={l.href} href={l.href} style={pill}>{l.label}</a>)}</div>
          </nav>
        ))}

        <footer style={{ marginTop: 36, paddingTop: 20, borderTop: `1px solid ${LINE}`, color: MUTED, fontSize: 13, display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }}>
          <span>© 2026 ÚkolHub · Vasyl Feniak, IČO 24585360</span>
          <a href="mailto:pracehub@gmail.com" style={{ color: MUTED }}>pracehub@gmail.com</a>
        </footer>
      </div>
    </main>
  );
}
