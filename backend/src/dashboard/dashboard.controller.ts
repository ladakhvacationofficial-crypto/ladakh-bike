import { Controller, Get, Headers, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { computeDepartureMetrics } from '../reservations/departure-metrics';

const SECRET = process.env.ADMIN_JWT_SECRET || 'falcon-trails-admin-secret';
function guard(auth: string) {
  const token = (auth || '').replace('Bearer ', '');
  if (!token) throw new UnauthorizedException('No token');
  try { require('jsonwebtoken').verify(token, SECRET); }
  catch { throw new UnauthorizedException('Invalid token'); }
}

const STAGES = ['new', 'contacted', 'qualified', 'converted', 'lost'] as const;
const DAY = 86400000;

/**
 * Lead score (0–100) from signals we actually capture. No black box:
 * contactability + intent + freshness + how far down the pipeline it is.
 */
function scoreLead(b: any): { score: number; band: 'High' | 'Medium' | 'Low'; reasons: string[] } {
  let s = 0;
  const why: string[] = [];

  if (b.phone) { s += 25; why.push('phone given'); }
  if (b.email) { s += 12; why.push('email given'); }
  if (b.destination) { s += 20; why.push('named a destination'); }
  if ((b.message || '').trim().length > 20) { s += 13; why.push('wrote a real message'); }

  const age = Date.now() - new Date(b.createdAt).getTime();
  if (age < DAY) { s += 25; why.push('came in today'); }
  else if (age < 3 * DAY) { s += 16; why.push('under 3 days old'); }
  else if (age < 7 * DAY) { s += 8; why.push('this week'); }
  else if (age > 21 * DAY) { s -= 10; why.push('going cold'); }

  if (b.status === 'contacted') { s += 5; why.push('already contacted'); }
  if (b.status === 'qualified') { s += 15; why.push('qualified'); }
  if (b.status === 'lost') { s = Math.min(s, 15); }

  const score = Math.max(0, Math.min(100, Math.round(s)));
  return { score, band: score >= 70 ? 'High' : score >= 45 ? 'Medium' : 'Low', reasons: why };
}

@Controller('admin')
export class DashboardController {
  constructor(private prisma: PrismaService) {}

  @Get('overview')
  async overview(@Headers('authorization') auth: string) {
    guard(auth);
    const now = new Date();
    const since30 = new Date(now.getTime() - 30 * DAY);
    const since60 = new Date(now.getTime() - 60 * DAY);
    const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);

    const [leads, packages, departures, quotes, paymentRows] = await Promise.all([
      this.prisma.booking.findMany({
        orderBy: { createdAt: 'desc' },
        include: { package: { select: { title: true, slug: true, discountedPrice: true } } },
      }),
      this.prisma.package.findMany({
        where: { isActive: true },
        select: { id: true, title: true, slug: true, discountedPrice: true, coverImage: true },
      }),
      this.prisma.departure.findMany({
        where: { startDate: { gte: todayStart } },
        orderBy: { startDate: 'asc' },
        take: 10,
        include: {
          package: { select: { title: true, slug: true, duration: true, discountedPrice: true, bookingAmount: true, maxGroupSize: true } },
          reservations: { where: { status: 'held', holdExpiresAt: { gt: now } }, select: { seats: true } },
          _count: { select: { interests: true } },
        },
      }),
      this.prisma.quotation.findMany(),
      this.prisma.payment.findMany({ where: { status: 'received' } }),
    ]);

    // Money actually moved, vs money promised on accepted quotes.
    const received = paymentRows.reduce(
      (s: number, p: any) => s + (p.type === 'refund' ? -p.amount : p.amount), 0,
    );
    const acceptedValue = quotes
      .filter((q: any) => q.status === 'accepted')
      .reduce((s: number, q: any) => s + q.total, 0);
    const finance = {
      quotesSent: quotes.filter((q: any) => q.status === 'sent').length,
      quotesAccepted: quotes.filter((q: any) => q.status === 'accepted').length,
      quoteWinRate: quotes.length
        ? Math.round((quotes.filter((q: any) => q.status === 'accepted').length / quotes.length) * 100)
        : 0,
      received,
      acceptedValue,
      outstanding: Math.max(0, acceptedValue - received),
    };

    // Lead value: the linked package price if we have one, otherwise infer it by
    // matching the free-text destination against package titles/routes. Falls back
    // to the average trip price so pipeline value is never misleadingly zero.
    const avgPrice = packages.length
      ? Math.round(packages.reduce((s: number, p: any) => s + (p.discountedPrice || 0), 0) / packages.length)
      : 0;
    const matchPrice = (dest?: string | null) => {
      if (!dest) return 0;
      const d = dest.toLowerCase();
      const hit = packages.find((p: any) => {
        const t = (p.title || '').toLowerCase();
        if (t.includes(d) || d.includes(t)) return true;
        // token overlap, e.g. "Umling La" → "Umling La Premium Expedition"
        const words = d.split(/[^a-z0-9]+/).filter((w: string) => w.length > 3);
        return words.length > 0 && words.every((w: string) => t.includes(w));
      });
      return hit?.discountedPrice || 0;
    };
    const valueOf = (b: any) =>
      b.package?.discountedPrice || matchPrice(b.destination) || avgPrice;

    // ── Pipeline ──────────────────────────────────────────────────────────
    const pipeline = STAGES.map((stage) => {
      const rows = leads.filter((l: any) => (l.status || 'new') === stage);
      return { stage, count: rows.length, value: rows.reduce((s: number, b: any) => s + valueOf(b), 0) };
    });

    // ── KPIs (with 30d vs previous-30d deltas) ────────────────────────────
    const last30 = leads.filter((l: any) => new Date(l.createdAt) >= since30);
    const prev30 = leads.filter((l: any) => new Date(l.createdAt) >= since60 && new Date(l.createdAt) < since30);
    const pct = (a: number, b: number) => (b === 0 ? (a > 0 ? 100 : 0) : Math.round(((a - b) / b) * 100));

    const converted = leads.filter((l: any) => l.status === 'converted');
    const conv30 = last30.filter((l: any) => l.status === 'converted');
    const convPrev = prev30.filter((l: any) => l.status === 'converted');

    const openLeads = leads.filter((l: any) => ['new', 'contacted', 'qualified'].includes(l.status || 'new'));
    const wonValue = converted.reduce((s: number, b: any) => s + valueOf(b), 0);
    const pipelineValue = openLeads.reduce((s: number, b: any) => s + valueOf(b), 0);
    const convRate = leads.length ? Math.round((converted.length / leads.length) * 100) : 0;

    const kpis = {
      wonValue,
      wonValueDelta: pct(
        conv30.reduce((s: number, b: any) => s + valueOf(b), 0),
        convPrev.reduce((s: number, b: any) => s + valueOf(b), 0),
      ),
      pipelineValue,
      openLeads: openLeads.length,
      openLeadsDelta: pct(last30.length, prev30.length),
      newToday: leads.filter((l: any) => new Date(l.createdAt) >= todayStart).length,
      converted: converted.length,
      convRate,
      avgDealValue: converted.length ? Math.round(wonValue / converted.length) : 0,
      totalLeads: leads.length,
      activePackages: packages.length,
    };

    // ── Lead heat map — top open leads worth calling ──────────────────────
    const hot = openLeads
      .map((b: any) => {
        const { score, band, reasons } = scoreLead(b);
        return {
          id: b.id,
          name: [b.firstName, b.lastName].filter(Boolean).join(' ') || 'Guest',
          phone: b.phone, email: b.email,
          destination: b.destination || b.package?.title || null,
          status: b.status || 'new',
          createdAt: b.createdAt,
          value: valueOf(b),
          score, band, reasons,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    // ── Enquiries per day, last 30 days (chart) ──────────────────────────
    const series: { date: string; leads: number; won: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * DAY);
      const key = d.toISOString().slice(0, 10);
      const dayLeads = leads.filter((l: any) => new Date(l.createdAt).toISOString().slice(0, 10) === key);
      series.push({
        date: key,
        leads: dayLeads.length,
        won: dayLeads.filter((l: any) => l.status === 'converted').length,
      });
    }

    // ── Where leads come from ────────────────────────────────────────────
    const bySource = Object.entries(
      leads.reduce((acc: any, l: any) => {
        const k = l.tripType || 'website';
        acc[k] = (acc[k] || 0) + 1;
        return acc;
      }, {}),
    ).map(([source, count]) => ({ source, count: count as number }));

    // ── Departures board (real operations data) ──────────────────────────
    const departureBoard = departures.map((d: any) => {
      const m = computeDepartureMetrics(d, { now });
      return {
        id: m.id,
        title: m.packageTitle || 'Trip',
        slug: m.slug,
        duration: m.duration,
        startDate: m.startDate,
        endDate: m.endDate,
        seats: m.totalSeats,
        minSeats: m.minGroupSize,
        booked: m.confirmedJoined,
        held: m.heldSeats,
        joined: m.joinedTotal,
        shownInterest: m.shownInterest,
        seatsLeft: m.available,
        fill: m.fill,
        daysOut: m.daysOut,
        isConfirmed: m.isConfirmedDeparture,
        price: m.price,
        atRisk: m.daysOut <= 21 && !m.isConfirmedDeparture,
      };
    });

    // ── Demand by package (which trips people actually ask about) ────────
    const demand = packages.map((p: any) => {
      const t = (p.title || '').toLowerCase();
      const n = leads.filter((l: any) => {
        if (l.packageId === p.id) return true;
        const d = (l.destination || '').toLowerCase();
        if (!d) return false;
        if (t.includes(d) || d.includes(t)) return true;
        const words = d.split(/[^a-z0-9]+/).filter((w: string) => w.length > 3);
        return words.length > 0 && words.every((w: string) => t.includes(w));
      }).length;
      return { title: p.title, slug: p.slug, enquiries: n, price: p.discountedPrice, coverImage: p.coverImage };
    }).sort((a, b) => b.enquiries - a.enquiries).slice(0, 5);

    const recent = leads.slice(0, 6).map((b: any) => ({
      id: b.id,
      name: [b.firstName, b.lastName].filter(Boolean).join(' ') || 'Guest',
      destination: b.destination || b.package?.title || null,
      source: b.tripType || 'website',
      status: b.status || 'new',
      createdAt: b.createdAt,
    }));

    // Things that genuinely need attention today.
    const alerts: { level: 'high' | 'med'; text: string }[] = [];
    const stale = openLeads.filter((l: any) => (l.status || 'new') === 'new' && Date.now() - new Date(l.createdAt).getTime() > 2 * DAY);
    if (stale.length) alerts.push({ level: 'high', text: `${stale.length} new lead${stale.length > 1 ? 's have' : ' has'} gone uncontacted for 48h+` });
    const risky = departureBoard.filter((d) => d.atRisk);
    if (risky.length) alerts.push({ level: 'high', text: `${risky.length} departure${risky.length > 1 ? 's are' : ' is'} under 50% full within 3 weeks` });
    if (kpis.newToday === 0) alerts.push({ level: 'med', text: 'No new enquiries yet today' });

    if (finance.outstanding > 0) {
      alerts.push({ level: 'high', text: `${(finance.outstanding).toLocaleString('en-IN')} outstanding across accepted quotations` });
    }

    return { kpis, finance, pipeline, hot, series, bySource, departureBoard, demand, recent, alerts };
  }
}
