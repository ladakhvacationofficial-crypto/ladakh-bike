import { Injectable } from '@nestjs/common';
import * as cheerio from 'cheerio';
import { PrismaService } from '../prisma/prisma.service';

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'na';
export interface Check {
  id: string;
  pillar: Pillar;
  label: string;
  status: CheckStatus;
  weight: number;      // contribution within its pillar
  earned: number;      // 0..weight
  detail: string;      // what we actually found
  fix?: string;        // how to fix it, when not passing
}
export type Pillar = 'technical' | 'content' | 'structured' | 'eeat' | 'linking' | 'authority';

// How much each pillar contributes to the overall 0–100 score.
export const PILLAR_WEIGHTS: Record<Pillar, number> = {
  technical: 0.20,
  content: 0.25,
  structured: 0.15,
  eeat: 0.15,
  linking: 0.10,
  authority: 0.15,
};

const STOP = new Set(['the','a','an','and','or','of','to','in','for','on','with','your','you','is','are','it','at','by','from','this','that','we','our']);

function norm(s: string) { return (s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
function tokens(s: string) { return norm(s).split(' ').filter((w) => w.length > 2 && !STOP.has(w)); }
/** Fraction of the keyword's meaningful words present in `hay`. */
function keywordCoverage(keyword: string, hay: string) {
  const kw = tokens(keyword);
  if (!kw.length) return 0;
  const h = norm(hay);
  const hit = kw.filter((w) => h.includes(w)).length;
  return hit / kw.length;
}

@Injectable()
export class SeoAnalyzerService {
  constructor(private prisma: PrismaService) {}

  private siteUrl() {
    return (process.env.PUBLIC_SITE_URL || 'https://www.welcometoladakh.com').replace(/\/$/, '');
  }

  /** Fetch + score a single path. Persists a SeoAudit row. */
  async auditPath(path: string) {
    const url = `${this.siteUrl()}${path.startsWith('/') ? path : '/' + path}`;
    let html = '';
    let fetchError = '';
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'LadakhSEOBot/1.0' } });
      if (!res.ok) fetchError = `HTTP ${res.status}`;
      html = await res.text();
    } catch (e: any) {
      fetchError = e?.message || 'fetch failed';
    }

    const target = await this.prisma.keywordTarget.findUnique({ where: { path } }).catch(() => null);
    const keyword = target?.keyword || '';

    const backlinks = await this.prisma.backlink.findMany({
      where: { targetPath: path, status: 'live' },
    }).catch(() => [] as any[]);

    if (fetchError && !html) {
      const checks: Check[] = [{
        id: 'reachable', pillar: 'technical', label: 'Page reachable', status: 'fail',
        weight: 100, earned: 0, detail: fetchError, fix: 'Make sure the page is live and publicly accessible.',
      }];
      return this.persist(path, url, checks, keyword, 0);
    }

    const $ = cheerio.load(html);
    const checks: Check[] = [];
    const add = (c: Check) => checks.push(c);

    // ── Extract ────────────────────────────────────────────────────────────
    const title = $('head title').first().text().trim();
    const metaDesc = $('meta[name="description"]').attr('content')?.trim() || '';
    const canonical = $('link[rel="canonical"]').attr('href') || '';
    const robotsMeta = ($('meta[name="robots"]').attr('content') || '').toLowerCase();
    const h1s = $('h1').map((_, e) => $(e).text().trim()).get().filter(Boolean);
    const h2s = $('h2').map((_, e) => $(e).text().trim()).get().filter(Boolean);
    const ogTitle = $('meta[property="og:title"]').attr('content') || '';
    const ogImage = $('meta[property="og:image"]').attr('content') || '';

    $('script, style, noscript').remove();
    const bodyText = $('body').text().replace(/\s+/g, ' ').trim();
    const wordCount = bodyText ? bodyText.split(' ').length : 0;

    const imgs = $('img');
    const imgsWithAlt = imgs.filter((_, e) => !!($(e).attr('alt') || '').trim()).length;

    const links = $('a[href]').map((_, e) => $(e).attr('href') || '').get();
    const internal = links.filter((h) => h.startsWith('/') || h.includes('welcometoladakh.com'));
    const external = links.filter((h) => /^https?:\/\//.test(h) && !h.includes('welcometoladakh.com'));

    const ldTypes: string[] = [];
    cheerio.load(html)('script[type="application/ld+json"]').each((_, e) => {
      try {
        const raw = JSON.parse($(e).text() || '{}');
        const walk = (o: any) => {
          if (!o || typeof o !== 'object') return;
          if (Array.isArray(o)) return o.forEach(walk);
          if (o['@type']) ldTypes.push(String(o['@type']));
          Object.values(o).forEach(walk);
        };
        walk(raw);
      } catch { /* malformed JSON-LD is caught by the check below */ }
    });

    // ── TECHNICAL ──────────────────────────────────────────────────────────
    const tLen = title.length;
    add({ id: 'title', pillar: 'technical', label: 'Title tag length (30–60)', weight: 22,
      status: tLen === 0 ? 'fail' : tLen >= 30 && tLen <= 60 ? 'pass' : 'warn',
      earned: tLen === 0 ? 0 : tLen >= 30 && tLen <= 60 ? 22 : 11,
      detail: tLen ? `${tLen} chars: "${title.slice(0, 70)}"` : 'No <title>',
      fix: 'Aim for 30–60 characters so it is not truncated in results.' });

    const dLen = metaDesc.length;
    add({ id: 'metaDesc', pillar: 'technical', label: 'Meta description (120–160)', weight: 20,
      status: dLen === 0 ? 'fail' : dLen >= 120 && dLen <= 160 ? 'pass' : 'warn',
      earned: dLen === 0 ? 0 : dLen >= 120 && dLen <= 160 ? 20 : 10,
      detail: dLen ? `${dLen} chars` : 'Missing',
      fix: 'Write a 120–160 char description with the target keyword and a reason to click.' });

    add({ id: 'canonical', pillar: 'technical', label: 'Canonical URL set', weight: 14,
      status: canonical ? 'pass' : 'warn', earned: canonical ? 14 : 0,
      detail: canonical || 'None', fix: 'Add a canonical tag to avoid duplicate-content splits.' });

    const noindex = robotsMeta.includes('noindex');
    add({ id: 'indexable', pillar: 'technical', label: 'Indexable (not noindex)', weight: 16,
      status: noindex ? 'fail' : 'pass', earned: noindex ? 0 : 16,
      detail: noindex ? 'noindex is set' : 'Indexable',
      fix: 'Remove noindex so search engines can rank this page.' });

    add({ id: 'h1', pillar: 'technical', label: 'Exactly one H1', weight: 16,
      status: h1s.length === 1 ? 'pass' : 'fail', earned: h1s.length === 1 ? 16 : 0,
      detail: `${h1s.length} H1 tag(s)`, fix: 'Use exactly one H1 that states the page topic.' });

    const altPct = imgs.length ? Math.round((imgsWithAlt / imgs.length) * 100) : 100;
    add({ id: 'imgAlt', pillar: 'technical', label: 'Images have alt text', weight: 12,
      status: imgs.length === 0 ? 'na' : altPct >= 90 ? 'pass' : altPct >= 60 ? 'warn' : 'fail',
      earned: imgs.length === 0 ? 12 : Math.round((altPct / 100) * 12),
      detail: imgs.length ? `${imgsWithAlt}/${imgs.length} (${altPct}%)` : 'No images',
      fix: 'Describe each image in its alt attribute — helps image search and accessibility.' });

    // ── CONTENT ────────────────────────────────────────────────────────────
    add({ id: 'wordCount', pillar: 'content', label: 'Content depth (600+ words)', weight: 26,
      status: wordCount >= 600 ? 'pass' : wordCount >= 300 ? 'warn' : 'fail',
      earned: wordCount >= 600 ? 26 : wordCount >= 300 ? 13 : Math.round((wordCount / 300) * 13),
      detail: `${wordCount} words`,
      fix: 'Thin pages rarely rank. Aim for 600+ words of genuinely useful copy.' });

    if (!keyword) {
      add({ id: 'kwSet', pillar: 'content', label: 'Target keyword assigned', status: 'fail', weight: 74, earned: 0,
        detail: 'No target keyword set for this page',
        fix: 'Set a target keyword in SEO → Keywords so on-page relevance can be scored.' });
    } else {
      const inTitle = keywordCoverage(keyword, title);
      add({ id: 'kwTitle', pillar: 'content', label: 'Keyword in title', weight: 22,
        status: inTitle >= 0.8 ? 'pass' : inTitle >= 0.4 ? 'warn' : 'fail',
        earned: Math.round(inTitle * 22), detail: `${Math.round(inTitle * 100)}% of keyword words present`,
        fix: `Work "${keyword}" naturally into the title tag.` });

      const inH1 = keywordCoverage(keyword, h1s.join(' '));
      add({ id: 'kwH1', pillar: 'content', label: 'Keyword in H1', weight: 20,
        status: inH1 >= 0.8 ? 'pass' : inH1 >= 0.4 ? 'warn' : 'fail',
        earned: Math.round(inH1 * 20), detail: `${Math.round(inH1 * 100)}% present in H1`,
        fix: `Include "${keyword}" in the main headline.` });

      const inUrl = keywordCoverage(keyword, path.replace(/[-/]/g, ' '));
      add({ id: 'kwUrl', pillar: 'content', label: 'Keyword in URL slug', weight: 12,
        status: inUrl >= 0.5 ? 'pass' : 'warn', earned: Math.round(inUrl * 12),
        detail: path, fix: 'Slugs containing the keyword earn a small relevance boost.' });

      const first100 = bodyText.split(' ').slice(0, 100).join(' ');
      const inIntro = keywordCoverage(keyword, first100);
      add({ id: 'kwIntro', pillar: 'content', label: 'Keyword in opening 100 words', weight: 10,
        status: inIntro >= 0.6 ? 'pass' : 'warn', earned: Math.round(inIntro * 10),
        detail: `${Math.round(inIntro * 100)}% present`, fix: 'State the topic early — mention the keyword in the intro.' });

      const inDesc = keywordCoverage(keyword, metaDesc);
      add({ id: 'kwDesc', pillar: 'content', label: 'Keyword in meta description', weight: 10,
        status: inDesc >= 0.6 ? 'pass' : 'warn', earned: Math.round(inDesc * 10),
        detail: `${Math.round(inDesc * 100)}% present`, fix: 'Include the keyword in the meta description.' });
    }

    add({ id: 'subheads', pillar: 'content', label: 'Subheadings (H2) structure', weight: 12,
      status: h2s.length >= 3 ? 'pass' : h2s.length >= 1 ? 'warn' : 'fail',
      earned: h2s.length >= 3 ? 12 : h2s.length >= 1 ? 6 : 0,
      detail: `${h2s.length} H2 heading(s)`, fix: 'Break content into scannable H2 sections.' });

    // ── STRUCTURED DATA ────────────────────────────────────────────────────
    const uniqTypes = [...new Set(ldTypes)];
    add({ id: 'ldPresent', pillar: 'structured', label: 'JSON-LD structured data', weight: 40,
      status: uniqTypes.length ? 'pass' : 'fail', earned: uniqTypes.length ? 40 : 0,
      detail: uniqTypes.length ? uniqTypes.join(', ') : 'None found',
      fix: 'Add schema.org JSON-LD so Google can build rich results.' });

    const hasCrumb = uniqTypes.includes('BreadcrumbList');
    add({ id: 'ldCrumb', pillar: 'structured', label: 'Breadcrumb schema', weight: 20,
      status: hasCrumb ? 'pass' : 'warn', earned: hasCrumb ? 20 : 0,
      detail: hasCrumb ? 'Present' : 'Missing', fix: 'BreadcrumbList shows your site hierarchy in results.' });

    const rich = ['TouristTrip', 'Product', 'FAQPage', 'Article', 'BlogPosting', 'Event', 'Offer'];
    const hasRich = uniqTypes.some((t) => rich.includes(t));
    add({ id: 'ldRich', pillar: 'structured', label: 'Rich-result schema type', weight: 25,
      status: hasRich ? 'pass' : 'warn', earned: hasRich ? 25 : 0,
      detail: hasRich ? uniqTypes.filter((t) => rich.includes(t)).join(', ') : 'None',
      fix: 'Add a type that earns rich snippets (TouristTrip, FAQPage, Article…).' });

    add({ id: 'og', pillar: 'structured', label: 'Open Graph tags', weight: 15,
      status: ogTitle && ogImage ? 'pass' : ogTitle ? 'warn' : 'fail',
      earned: ogTitle && ogImage ? 15 : ogTitle ? 7 : 0,
      detail: `og:title ${ogTitle ? 'yes' : 'no'}, og:image ${ogImage ? 'yes' : 'no'}`,
      fix: 'Add og:title and og:image so shared links look right.' });

    // ── E-E-A-T ────────────────────────────────────────────────────────────
    const lower = html.toLowerCase();
    const hasAuthor = /author|byline|written by|posted by/.test(lower) || !!$('meta[name="author"]').attr('content');
    add({ id: 'author', pillar: 'eeat', label: 'Author / byline present', weight: 22,
      status: hasAuthor ? 'pass' : 'warn', earned: hasAuthor ? 22 : 0,
      detail: hasAuthor ? 'Found' : 'None', fix: 'Named authors signal Experience & Expertise.' });

    const hasDate = /datetime=|datePublished|dateModified|last updated/i.test(html);
    add({ id: 'dates', pillar: 'eeat', label: 'Published / updated date', weight: 18,
      status: hasDate ? 'pass' : 'warn', earned: hasDate ? 18 : 0,
      detail: hasDate ? 'Found' : 'None', fix: 'Show freshness with a visible published/updated date.' });

    const hasContactSignals = /contact|address|phone|\+91/i.test(lower);
    add({ id: 'contactable', pillar: 'eeat', label: 'Contact / business identity', weight: 20,
      status: hasContactSignals ? 'pass' : 'fail', earned: hasContactSignals ? 20 : 0,
      detail: hasContactSignals ? 'Contact details reachable' : 'None on page',
      fix: 'Real contact details are a core Trust signal.' });

    add({ id: 'citations', pillar: 'eeat', label: 'External citations', weight: 20,
      status: external.length >= 2 ? 'pass' : external.length === 1 ? 'warn' : 'fail',
      earned: external.length >= 2 ? 20 : external.length === 1 ? 10 : 0,
      detail: `${external.length} outbound link(s)`,
      fix: 'Cite authoritative sources (official tourism/permit sites) to build trust.' });

    const trustPages = /privacy|terms|cancellation/i.test(lower);
    add({ id: 'trustPages', pillar: 'eeat', label: 'Policy pages linked', weight: 20,
      status: trustPages ? 'pass' : 'warn', earned: trustPages ? 20 : 0,
      detail: trustPages ? 'Linked' : 'Not linked',
      fix: 'Link privacy/terms/cancellation — Google treats these as trust markers.' });

    // ── INTERNAL LINKING ───────────────────────────────────────────────────
    add({ id: 'internalOut', pillar: 'linking', label: 'Internal links out', weight: 60,
      status: internal.length >= 8 ? 'pass' : internal.length >= 3 ? 'warn' : 'fail',
      earned: internal.length >= 8 ? 60 : internal.length >= 3 ? 30 : 0,
      detail: `${internal.length} internal link(s)`,
      fix: 'Link to related trips/guides to spread authority through the site.' });

    add({ id: 'externalOut', pillar: 'linking', label: 'Outbound links present', weight: 40,
      status: external.length >= 1 ? 'pass' : 'warn', earned: external.length >= 1 ? 40 : 0,
      detail: `${external.length} outbound`, fix: 'A few quality outbound links is a positive signal.' });

    // ── AUTHORITY (off-page — from tracked data, never guessed) ─────────────
    const refDomains = new Set(backlinks.map((b: any) => b.sourceDomain)).size;
    const prCount = backlinks.filter((b: any) => b.type === 'pr' || b.type === 'guest_post').length;
    const bestDA = (backlinks as any[]).reduce<number>((m, b) => Math.max(m, b.authority || 0), 0);

    add({ id: 'refDomains', pillar: 'authority', label: 'Referring domains', weight: 45,
      status: refDomains >= 5 ? 'pass' : refDomains >= 1 ? 'warn' : 'fail',
      earned: refDomains >= 5 ? 45 : refDomains >= 1 ? Math.round((refDomains / 5) * 45) : 0,
      detail: `${refDomains} domain(s), ${backlinks.length} link(s)`,
      fix: 'Earn links from distinct domains — the single biggest off-page factor.' });

    add({ id: 'prMentions', pillar: 'authority', label: 'PR / guest-post coverage', weight: 30,
      status: prCount >= 2 ? 'pass' : prCount === 1 ? 'warn' : 'fail',
      earned: prCount >= 2 ? 30 : prCount === 1 ? 15 : 0,
      detail: `${prCount} PR/guest item(s)`,
      fix: 'Pitch travel publications and blogs; log each placement here.' });

    add({ id: 'linkQuality', pillar: 'authority', label: 'Link authority (best DA/DR)', weight: 25,
      status: bestDA >= 40 ? 'pass' : bestDA > 0 ? 'warn' : 'fail',
      earned: bestDA >= 40 ? 25 : Math.round((bestDA / 40) * 25),
      detail: bestDA ? `Best source DA ${bestDA}` : 'No authority data recorded',
      fix: 'One link from a DA40+ travel site beats twenty directory links.' });

    return this.persist(path, url, checks, keyword, wordCount);
  }

  /** Roll checks into pillar scores + overall, then save. */
  private async persist(path: string, url: string, checks: Check[], keyword: string, wordCount: number) {
    const pillarScore = (p: Pillar) => {
      const items = checks.filter((c) => c.pillar === p);
      if (!items.length) return 0;
      const total = items.reduce((s, c) => s + c.weight, 0);
      const earned = items.reduce((s, c) => s + c.earned, 0);
      return total ? Math.round((earned / total) * 100) : 0;
    };

    const pillars = {
      technical: pillarScore('technical'),
      content: pillarScore('content'),
      structured: pillarScore('structured'),
      eeat: pillarScore('eeat'),
      linking: pillarScore('linking'),
      authority: pillarScore('authority'),
    };

    const score = Math.round(
      (Object.keys(pillars) as Pillar[]).reduce((s, p) => s + pillars[p] * PILLAR_WEIGHTS[p], 0),
    );
    const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 45 ? 'D' : 'F';

    const audit = await this.prisma.seoAudit.create({
      data: {
        path, url, score, grade, ...pillars,
        targetKeyword: keyword || null,
        wordCount,
        checks: checks as any,
      },
    });
    return { ...audit, checks };
  }

  /** Audit every known page. */
  async auditAll() {
    const pages = await this.prisma.pageSeo.findMany({ select: { path: true } });
    const results: any[] = [];
    for (const p of pages) {
      try { results.push(await this.auditPath(p.path)); }
      catch (e: any) { results.push({ path: p.path, error: e?.message || 'failed' }); }
    }
    return results;
  }

  /** Latest audit per path + site-wide roll-up. */
  async latest() {
    const all = await this.prisma.seoAudit.findMany({ orderBy: { createdAt: 'desc' } });
    const seen = new Set<string>();
    const latest = all.filter((a) => (seen.has(a.path) ? false : (seen.add(a.path), true)));
    const siteScore = latest.length
      ? Math.round(latest.reduce((s, a) => s + a.score, 0) / latest.length)
      : 0;
    return { siteScore, pages: latest };
  }
}
