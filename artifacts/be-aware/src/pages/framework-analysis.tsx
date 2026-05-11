import { useEffect, useState, useRef, type ReactNode } from "react";
import { Link, useParams } from "wouter";
import { Layout } from "@/components/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import {
  ArrowUp, Paperclip,
  ShieldCheck, ListChecks, Target, Map,
  BookOpen, FileText, Layers, AlertTriangle,
} from "lucide-react";

// ── Types ───────────────────────────────────────────────────────────────────
type Coverage = "full" | "partial" | "gap" | "implicit";
type Lang = "ar" | "en";

interface FaAnalysis {
  id: number; slug: string;
  titleEn: string; titleAr: string;
  frameworkANameEn: string; frameworkANameAr: string;
  frameworkBNameEn: string; frameworkBNameAr: string;
  badgeEn: string; badgeAr: string;
  versionDate: string;
  tocTitleEn: string; tocTitleAr: string;
  backToTocEn: string; backToTocAr: string;
  backToHubEn: string; backToHubAr: string;
  footerTitleEn: string; footerTitleAr: string;
  footerWarnEn: string; footerWarnAr: string;
  isPublished: boolean;
}
interface FaStat {
  id: number; analysisId: number;
  value: string; labelEn: string; labelAr: string;
  tone: "blue" | "green" | "amber" | "rose";
  groupKey: string; sortOrder: number;
}
interface FaSection {
  id: number; analysisId: number;
  parentSectionId: number | null;
  anchorId: string;
  titleEn: string; titleAr: string;
  tocLabelEn: string; tocLabelAr: string;
  isTocSub: boolean;
  introEn: string; introAr: string;
  noteEn: string; noteAr: string;
  conclusionEn: string; conclusionAr: string;
  sectionType: "text" | "mapping_table" | "roadmap" | "wrapper" | "methodology";
  colHeadersEn: string[]; colHeadersAr: string[];
  isVisible: boolean; sortOrder: number;
  rows: FaMappingRow[];
  steps: FaRoadmapStep[];
}
interface FaMappingRow {
  id: number; sectionId: number;
  rowType: "data" | "group" | "mini_heading" | "sub_heading";
  col1En: string; col1Ar: string;
  col2En: string; col2Ar: string;
  col3En: string; col3Ar: string;
  col4En: string; col4Ar: string;
  coverage: string;
  coverageLabelEn: string; coverageLabelAr: string;
  isVisible: boolean; sortOrder: number;
}
interface FaRoadmapStep {
  id: number; sectionId: number;
  stepNumEn: string; stepNumAr: string;
  titleEn: string; titleAr: string;
  bulletsEn: string[]; bulletsAr: string[];
  isVisible: boolean; sortOrder: number;
}
interface FaFull {
  analysis: FaAnalysis;
  stats: FaStat[];
  sections: FaSection[];
}

// ── NCA file links ───────────────────────────────────────────────────────────
type NcaFileMap = Record<string, { url: string; fileName: string }>;
function useNcaFiles(): NcaFileMap {
  const [map, setMap] = useState<NcaFileMap>({});
  const fetched = useRef(false);
  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    fetch("/api/hub/nca-files").then(r => r.ok ? r.json() : {}).then(setMap).catch(() => {});
  }, []);
  return map;
}

// ── Sub-components ───────────────────────────────────────────────────────────
function CoverageBadge({ level, children }: { level: string; children?: ReactNode }) {
  const styles: Record<string, string> = {
    full:     "bg-emerald-50 text-emerald-700 border-emerald-200",
    partial:  "bg-amber-50 text-amber-700 border-amber-200",
    gap:      "bg-rose-50 text-rose-700 border-rose-200",
    implicit: "bg-sky-50 text-sky-700 border-sky-200",
  };
  return (
    <span className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold whitespace-nowrap border ${styles[level] ?? styles.implicit}`}>
      {children}
    </span>
  );
}

function StatCard({ value, label, tone }: { value: string; label: string; tone: string }) {
  const tones: Record<string, string> = {
    blue:  "bg-sky-50 border-sky-200 text-[#0F4C81]",
    green: "bg-emerald-50 border-emerald-200 text-emerald-700",
    amber: "bg-amber-50 border-amber-200 text-amber-700",
    rose:  "bg-rose-50 border-rose-200 text-rose-700",
  };
  return (
    <div className={`rounded-xl border p-5 text-center ${tones[tone] ?? tones.blue} transition hover:-translate-y-0.5 hover:shadow-md`}>
      <div className="text-3xl md:text-4xl font-black leading-none">{value}</div>
      <div className="mt-2 text-xs md:text-sm font-medium text-slate-600">{label}</div>
    </div>
  );
}

function SectionCard({ id, icon: Icon, title, backLabel, children }: {
  id: string; icon: typeof ShieldCheck; title: string; backLabel: string; children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <Card className="p-6 md:p-9 bg-white border-border/60 shadow-sm">
        <h2 className="flex items-center gap-3 text-xl md:text-2xl font-extrabold text-[#0F4C81] pb-3 mb-5 border-b-[3px] border-[#2E86C1]">
          <Icon className="w-6 h-6 shrink-0" />
          <span>{title}</span>
        </h2>
        <div className="space-y-4 text-slate-700 leading-relaxed text-[15px] md:text-base">
          {children}
        </div>
        <div className="mt-7">
          <a href="#toc" className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#0F4C81]/5 text-[#0F4C81] border border-[#0F4C81]/20 text-sm font-bold hover:bg-[#0F4C81] hover:text-white transition-colors">
            <ArrowUp className="w-4 h-4" />
            {backLabel}
          </a>
        </div>
      </Card>
    </section>
  );
}

function SubHeading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="scroll-mt-24 mt-7 mb-3 px-4 py-2.5 rounded-md bg-sky-50/70 border-s-4 border-[#2E86C1] text-[#0F4C81] font-bold text-base md:text-lg">
      {children}
    </h3>
  );
}

function MiniHeading({ children }: { children: ReactNode }) {
  return (
    <h4 className="mt-5 mb-2 ps-3 border-s-[3px] border-amber-300 text-[#0F4C81] font-bold text-[15px] md:text-base">
      {children}
    </h4>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 rounded-md border-s-4 border-[#2E86C1] bg-sky-50/60 px-4 py-3 text-slate-700 text-sm md:text-[15px] leading-relaxed">
      {children}
    </div>
  );
}

function ScrollTable({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-border/70 shadow-sm [-webkit-overflow-scrolling:touch]">
      <table className="w-full border-collapse text-sm min-w-[520px]">{children}</table>
    </div>
  );
}

function THead({ cols }: { cols: string[] }) {
  return (
    <thead>
      <tr>
        {cols.map((c, i) => (
          <th key={i} className="bg-gradient-to-r from-[#0F4C81] to-[#2E86C1] text-white text-start font-bold text-[13px] md:text-sm px-3 py-3 whitespace-nowrap">
            {c}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function GroupRow({ children, span }: { children: ReactNode; span: number }) {
  return (
    <tr>
      <td colSpan={span} className="bg-gradient-to-r from-sky-100 to-sky-50 text-[#0F4C81] font-extrabold text-[13px] md:text-sm px-4 py-2.5 border-s-4 border-[#2E86C1]">
        {children}
      </td>
    </tr>
  );
}

function TableRow({ cells }: { cells: ReactNode[] }) {
  return (
    <tr className="even:bg-sky-50/40 hover:bg-sky-50">
      {cells.map((c, i) => (
        <td key={i} className="px-3 py-2.5 border-b border-border/60 align-top text-slate-700 leading-relaxed">{c}</td>
      ))}
    </tr>
  );
}

function RoadmapStep({ numEn, numAr, titleEn, titleAr, bulletsEn, bulletsAr, lang }: {
  numEn: string; numAr: string; titleEn: string; titleAr: string;
  bulletsEn: string[]; bulletsAr: string[]; lang: Lang;
}) {
  const num   = lang === "ar" ? numAr : numEn;
  const title = lang === "ar" ? titleAr : titleEn;
  const items = lang === "ar" ? bulletsAr : bulletsEn;
  return (
    <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 my-4 p-5 rounded-xl border-s-[5px] border-[#2E86C1] bg-gradient-to-e from-sky-50/60 to-white shadow-sm hover:shadow-md transition-shadow">
      <div className="shrink-0 w-11 h-11 rounded-full bg-gradient-to-br from-[#0F4C81] to-[#2E86C1] text-white font-extrabold text-lg flex items-center justify-center shadow-md">
        {num}
      </div>
      <div className="flex-1">
        <h4 className="text-[#0F4C81] font-bold text-[15px] md:text-base mb-2"
          dangerouslySetInnerHTML={{ __html: title.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") }}
        />
        <ul className="list-disc ps-5 space-y-1 text-slate-700 text-sm md:text-[15px]">
          {items.map((it, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: it.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") }} />
          ))}
        </ul>
      </div>
    </div>
  );
}

// ── Render markdown bold in text ─────────────────────────────────────────────
function RichText({ text }: { text: string }) {
  const html = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br/>");
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

// ── Section icon picker ───────────────────────────────────────────────────────
const SECTION_ICONS = [ShieldCheck, BookOpen, Layers, FileText, Target, ListChecks, Map, AlertTriangle];
function sectionIcon(idx: number) { return SECTION_ICONS[idx % SECTION_ICONS.length]; }

// ── Coverage badge cell for mapping rows ─────────────────────────────────────
function CoverageCell({ row, lang }: { row: FaMappingRow; lang: Lang }) {
  if (!row.coverage) return null;
  const label = lang === "ar" ? row.coverageLabelAr : row.coverageLabelEn;
  const defaults: Record<string, Record<Lang, string>> = {
    full:     { ar: "كامل",  en: "Full" },
    partial:  { ar: "جزئي",  en: "Partial" },
    gap:      { ar: "فجوة",  en: "Gap" },
    implicit: { ar: "ضمني",  en: "Implicit" },
  };
  const text = label || defaults[row.coverage]?.[lang] || row.coverage;
  return <CoverageBadge level={row.coverage}>{text}</CoverageBadge>;
}

// ── Mapping table renderer ────────────────────────────────────────────────────
function MappingTable({ section, lang }: { section: FaSection; lang: Lang }) {
  const headers = lang === "ar" ? section.colHeadersAr : section.colHeadersEn;
  const colCount = headers.length;
  const isMethodology = section.sectionType === "methodology";

  return (
    <ScrollTable>
      <THead cols={headers} />
      <tbody>
        {section.rows.filter(r => r.isVisible !== false).map(row => {
          if (row.rowType === "mini_heading") {
            return (
              <tr key={row.id}>
                <td colSpan={colCount}>
                  <MiniHeading>{lang === "ar" ? row.col1Ar : row.col1En}</MiniHeading>
                </td>
              </tr>
            );
          }
          if (row.rowType === "group") {
            return <GroupRow key={row.id} span={colCount}>{lang === "ar" ? row.col1Ar : row.col1En}</GroupRow>;
          }
          if (row.rowType === "sub_heading") {
            return (
              <tr key={row.id}>
                <td colSpan={colCount}>
                  <SubHeading>{lang === "ar" ? row.col1Ar : row.col1En}</SubHeading>
                </td>
              </tr>
            );
          }

          // data row
          const cells: ReactNode[] = [];
          const cols = [
            [row.col1En, row.col1Ar],
            [row.col2En, row.col2Ar],
            [row.col3En, row.col3Ar],
            [row.col4En, row.col4Ar],
          ];

          if (isMethodology && !row.col1En && row.coverage) {
            // First cell is coverage badge
            cells.push(<CoverageCell key="cov" row={row} lang={lang} />);
            for (let i = 1; i < colCount - 1; i++) {
              cells.push(<span key={i}>{lang === "ar" ? cols[i][1] : cols[i][0]}</span>);
            }
            cells.push(<span key="last">{lang === "ar" ? cols[colCount - 1][1] : cols[colCount - 1][0]}</span>);
          } else {
            for (let i = 0; i < colCount; i++) {
              const isLastCol = i === colCount - 1;
              // Check if last col is a coverage indicator
              const isCoverageCol = isLastCol && row.coverage &&
                (headers[i]?.toLowerCase().includes("coverage") ||
                 headers[i]?.includes("التغطية"));
              if (isCoverageCol) {
                cells.push(<CoverageCell key={i} row={row} lang={lang} />);
              } else {
                const text = lang === "ar" ? cols[i][1] : cols[i][0];
                cells.push(<span key={i}>{text}</span>);
              }
            }
          }

          return <TableRow key={row.id} cells={cells} />;
        })}
      </tbody>
    </ScrollTable>
  );
}

// ── Section renderer ─────────────────────────────────────────────────────────
function SectionRenderer({
  section, allSections, lang, backLabel, iconIdx,
}: {
  section: FaSection; allSections: FaSection[]; lang: Lang; backLabel: string; iconIdx: number;
}) {
  const title = lang === "ar" ? section.titleAr : section.titleEn;
  const intro = lang === "ar" ? section.introAr : section.introEn;
  const note  = lang === "ar" ? section.noteAr  : section.noteEn;
  const conc  = lang === "ar" ? section.conclusionAr : section.conclusionEn;
  const Icon  = sectionIcon(iconIdx);

  const children = allSections.filter(s => s.parentSectionId === section.id);

  if (section.sectionType === "wrapper") {
    return (
      <SectionCard id={section.anchorId} icon={Icon} title={title} backLabel={backLabel}>
        {intro && <p><RichText text={intro} /></p>}
        {note  && <Note><RichText text={note} /></Note>}
        {children.filter(c => c.isVisible !== false).map(child => (
          <div key={child.id}>
            <SubHeading id={child.anchorId}>{lang === "ar" ? child.titleAr : child.titleEn}</SubHeading>
            {(lang === "ar" ? child.introAr : child.introEn) && (
              <p><RichText text={lang === "ar" ? child.introAr : child.introEn} /></p>
            )}
            {(lang === "ar" ? child.noteAr : child.noteEn) && (
              <Note><RichText text={lang === "ar" ? child.noteAr : child.noteEn} /></Note>
            )}
            {child.sectionType === "mapping_table" && child.rows.length > 0 && (
              <MappingTable section={child} lang={lang} />
            )}
            {(lang === "ar" ? child.conclusionAr : child.conclusionEn) && (
              <Note><RichText text={lang === "ar" ? child.conclusionAr : child.conclusionEn} /></Note>
            )}
          </div>
        ))}
        {conc && <Note><RichText text={conc} /></Note>}
      </SectionCard>
    );
  }

  if (section.sectionType === "roadmap") {
    return (
      <SectionCard id={section.anchorId} icon={Icon} title={title} backLabel={backLabel}>
        {intro && <p><RichText text={intro} /></p>}
        {section.steps.filter(s => s.isVisible !== false).map(step => (
          <RoadmapStep key={step.id} {...step} lang={lang} />
        ))}
        {note && <Note><RichText text={note} /></Note>}
      </SectionCard>
    );
  }

  if (section.sectionType === "text" || section.sectionType === "methodology" || section.sectionType === "mapping_table") {
    return (
      <SectionCard id={section.anchorId} icon={Icon} title={title} backLabel={backLabel}>
        {intro && <p><RichText text={intro} /></p>}
        {note  && <Note><RichText text={note} /></Note>}
        {section.rows.length > 0 && <MappingTable section={section} lang={lang} />}
        {conc  && <Note><RichText text={conc} /></Note>}
      </SectionCard>
    );
  }

  return null;
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function FrameworkAnalysisPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();
  const lang: Lang = language === "ar" ? "ar" : "en";
  const isRtl = lang === "ar";

  const [data, setData] = useState<FaFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/framework-analyses/${slug}/full`)
      .then(r => { if (!r.ok) throw new Error(r.status === 404 ? "not_found" : "error"); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [slug]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-4 border-[#2E86C1] border-t-transparent animate-spin" />
        </div>
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <AlertTriangle className="w-12 h-12 text-amber-500" />
          <p className="text-slate-600 text-lg font-semibold">
            {error === "not_found"
              ? (isRtl ? "المحتوى غير موجود" : "Content not found")
              : (isRtl ? "حدث خطأ في التحميل" : "Failed to load content")}
          </p>
          <Link href="/knowledge-hub" className="text-[#2E86C1] underline text-sm">
            {isRtl ? "العودة لمركز المعرفة" : "Back to Knowledge Hub"}
          </Link>
        </div>
      </Layout>
    );
  }

  const { analysis, stats, sections } = data;
  const t = {
    title:    lang === "ar" ? analysis.titleAr    : analysis.titleEn,
    badge:    lang === "ar" ? analysis.badgeAr    : analysis.badgeEn,
    tocTitle: lang === "ar" ? analysis.tocTitleAr : analysis.tocTitleEn,
    backToToc: lang === "ar" ? analysis.backToTocAr : analysis.backToTocEn,
    backToHub: lang === "ar" ? analysis.backToHubAr : analysis.backToHubEn,
    footerTitle: lang === "ar" ? analysis.footerTitleAr : analysis.footerTitleEn,
    footerWarn:  lang === "ar" ? analysis.footerWarnAr  : analysis.footerWarnEn,
  };

  // Top-level sections only (no children)
  const topSections = sections.filter(s => !s.parentSectionId && s.isVisible !== false);

  // Stats groups
  const primaryStats  = stats.filter(s => s.groupKey === "primary").sort((a, b) => a.sortOrder - b.sortOrder);
  const secondaryStats = stats.filter(s => s.groupKey === "secondary").sort((a, b) => a.sortOrder - b.sortOrder);

  // TOC entries
  type TocEntry = { href: string; label: string; sub: boolean };
  const tocEntries: TocEntry[] = [];
  for (const sec of topSections) {
    tocEntries.push({
      href: `#${sec.anchorId}`,
      label: lang === "ar" ? (sec.tocLabelAr || sec.titleAr) : (sec.tocLabelEn || sec.titleEn),
      sub: false,
    });
    const children = sections.filter(s => s.parentSectionId === sec.id && s.isVisible !== false && s.isTocSub);
    for (const child of children) {
      tocEntries.push({
        href: `#${child.anchorId}`,
        label: lang === "ar" ? (child.tocLabelAr || child.titleAr) : (child.tocLabelEn || child.titleEn),
        sub: true,
      });
    }
  }

  return (
    <Layout>
      <article dir={isRtl ? "rtl" : "ltr"} className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">

        {/* Back link */}
        <Link
          href="/knowledge-hub"
          className="inline-flex items-center gap-2 text-[#2E86C1] text-sm font-semibold hover:underline"
        >
          {isRtl ? <span>→</span> : <span>←</span>}
          {t.backToHub}
        </Link>

        {/* Hero */}
        <header className="rounded-2xl bg-gradient-to-br from-[#0F4C81] to-[#2E86C1] px-8 py-10 text-white text-center shadow-xl">
          <span className="inline-block mb-3 px-4 py-1 rounded-full bg-white/20 text-white text-xs font-bold tracking-wide uppercase">
            {t.badge}
          </span>
          <h1 className="text-2xl md:text-3xl font-black leading-tight">{t.title}</h1>
          <p className="mt-3 text-white/70 text-sm">{analysis.versionDate}</p>

          {/* Primary stats */}
          {primaryStats.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
              {primaryStats.map(s => (
                <StatCard key={s.id} value={s.value} label={lang === "ar" ? s.labelAr : s.labelEn} tone={s.tone} />
              ))}
            </div>
          )}
          {secondaryStats.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
              {secondaryStats.map(s => (
                <StatCard key={s.id} value={s.value} label={lang === "ar" ? s.labelAr : s.labelEn} tone={s.tone} />
              ))}
            </div>
          )}
        </header>

        {/* TOC */}
        <nav id="toc" aria-label={t.tocTitle} className="scroll-mt-8">
          <Card className="p-6 md:p-8 bg-white border-border/60 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0F4C81] mb-4">{t.tocTitle}</h2>
            <ul className="space-y-1.5">
              {tocEntries.map((entry, i) => (
                <li key={i} className={entry.sub ? "ps-6" : ""}>
                  <a
                    href={entry.href}
                    className={`flex items-center gap-2 text-sm font-${entry.sub ? "medium" : "semibold"} text-[#2E86C1] hover:text-[#0F4C81] hover:underline`}
                  >
                    {!entry.sub && <span className="w-1.5 h-1.5 rounded-full bg-[#2E86C1] shrink-0" />}
                    {entry.sub && <span className="w-1 h-1 rounded-full bg-slate-400 shrink-0" />}
                    {entry.label}
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        </nav>

        {/* Sections */}
        {topSections.map((sec, i) => (
          <SectionRenderer
            key={sec.id}
            section={sec}
            allSections={sections}
            lang={lang}
            backLabel={t.backToToc}
            iconIdx={i}
          />
        ))}

        {/* Footer disclaimer */}
        <div className="text-center pt-4 pb-2 text-slate-500 text-sm leading-relaxed">
          <p className="font-semibold text-slate-600">{t.footerTitle}</p>
          <p className="mt-2 text-amber-700 font-semibold">{t.footerWarn}</p>
        </div>

      </article>

      {/* Back to top */}
      {showTop && (
        <Button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          size="icon"
          className="fixed bottom-6 left-6 z-40 rounded-full w-12 h-12 bg-[#0F4C81] hover:bg-[#2E86C1] text-white shadow-lg"
          aria-label={isRtl ? "العودة للأعلى" : "Back to top"}
        >
          <ArrowUp className="w-5 h-5" />
        </Button>
      )}
    </Layout>
  );
}
