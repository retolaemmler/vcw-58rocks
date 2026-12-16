import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { zugerbergSlidesData } from "@/lib/zugerberg-slides-data.functions";
import { invokeServerFn } from "@/lib/legacy-handler";
import { supabase } from "@/integrations/supabase/client";
import zugerbergLogo from "@/assets/zugerberg_logo.svg.asset.json";
import coachesPhoto from "@/assets/coaches-team.png.asset.json";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronLeft, ChevronRight, Maximize } from "lucide-react";
interface CountItem {
  name: string;
  value: number;
}

interface SlideSummary {
  total: number;
  beginners: number;
  ai: CountItem[];
  lovable: CountItem[];
  goals: CountItem[];
  success: CountItem[];
  blocks: CountItem[];
}

const EMPTY_SUMMARY: SlideSummary = {
  total: 0,
  beginners: 0,
  ai: [],
  lovable: [],
  goals: [],
  success: [],
  blocks: [],
};

const TEAL = "hsl(var(--primary))";
const VIOLET = "#8b5cf6";
const CYAN = "#06b6d4";

/* ---------- layout primitives ---------- */

const Slide = ({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) => (
  <div
    className={`w-[1920px] h-[1080px] relative overflow-hidden px-[120px] py-[90px] flex flex-col ${
      dark ? "bg-[#0d1b2a] text-white" : "bg-white text-foreground"
    }`}
  >
    {children}
  </div>
);

const SlideTitle = ({ children, kicker }: { children: React.ReactNode; kicker?: string }) => (
  <div className="mb-[56px]">
    {kicker && (
      <p className="text-[22px] tracking-[0.16em] uppercase font-semibold text-primary mb-4">{kicker}</p>
    )}
    <h2 className="text-[80px] leading-[1.05] font-bold font-display tracking-tight">{children}</h2>
  </div>
);

const RankingBars = ({
  data, color, max, labelWidth = 620, fontSize = 34,
}: { data: { name: string; value: number }[]; color: string; max: number; labelWidth?: number; fontSize?: number }) => (
  <div className="flex flex-col gap-6">
    {data.map((d) => (
      <div key={d.name} className="flex items-center gap-8">
        <div
          className="leading-tight text-right shrink-0"
          style={{ width: labelWidth, fontSize }}
        >{d.name}</div>
        <div className="flex-1 flex items-center gap-6">
          <div
            className="h-[46px] rounded-r-lg"
            style={{ width: `${Math.max((d.value / max) * 100, 3)}%`, background: color }}
          />
          <span className="text-[34px] font-bold tabular-nums">{d.value}</span>
        </div>
      </div>
    ))}
  </div>
);

const Stat = ({ value, label, color }: { value: string; label: string; color: string }) => (
  <div className="flex-1 rounded-3xl border-2 border-border bg-muted/40 px-12 py-14">
    <p className="text-[128px] leading-none font-bold font-display" style={{ color }}>{value}</p>
    <p className="text-[32px] mt-6 text-muted-foreground leading-snug">{label}</p>
  </div>
);

/* ---------- page ---------- */

const ZugerbergSlides = () => {
  const [summary, setSummary] = useState<SlideSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const { data } = await invokeServerFn(zugerbergSlidesData);
      if (data?.summary) setSummary(data.summary as SlideSummary);
      setLoading(false);
    })();
  }, []);

  useLayoutEffect(() => {
    const fit = () => {
      const el = stageRef.current;
      if (!el) return;
      setScale(Math.min(el.clientWidth / 1920, el.clientHeight / 1080));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [loading]);

  const data = summary ?? EMPTY_SUMMARY;
  const total = data.total;
  const beginners = data.beginners;
  const aiData = data.ai;
  const lovableData = data.lovable;
  const goals = data.goals;
  const success = data.success;
  const blocks = data.blocks;

  const slides: React.ReactNode[] = [
    /* 1 — Titel */
    <Slide dark key="title">
      <img
        src={zugerbergLogo.url}
        alt="Zugerberg Finanz"
        className="h-[52px] w-auto self-start brightness-0 invert opacity-90"
      />
      <div className="flex-1 flex flex-col justify-center">
        <p className="text-[26px] tracking-[0.22em] uppercase text-[#4fd1c5] font-semibold mb-10">
          Briefing für Zugerberg Finanz
        </p>
        <h1 className="text-[112px] leading-[1.02] font-bold font-display tracking-tight max-w-[1500px]">
          Vibe Coding Workshop — Standortbestimmung vor der Durchführung
        </h1>
        <p className="text-[40px] mt-12 text-white/70">
          {total} Antworten aus der Vorbereitungs-Umfrage
        </p>
      </div>
      <p className="text-[24px] text-white/50">Auswertung der Teilnehmenden-Befragung · Stand heute</p>
    </Slide>,


    /* 3 — Erfahrung */
    <Slide key="exp">
      <SlideTitle kicker="Erfahrungslevel">Vorkenntnisse im Team</SlideTitle>
      <div className="flex-1 flex gap-24 min-h-0">
        <div className="flex-1">
          <h3 className="text-[36px] font-bold mb-10">AI Coding Erfahrung</h3>
          <RankingBars data={aiData} color={TEAL} max={aiData[0]?.value ?? 1} labelWidth={330} fontSize={26} />
        </div>
        <div className="flex-1">
          <h3 className="text-[36px] font-bold mb-10">Lovable Erfahrung</h3>
          <RankingBars data={lovableData} color={VIOLET} max={lovableData[0]?.value ?? 1} labelWidth={330} fontSize={26} />
        </div>
      </div>
      <p className="text-[34px] mt-10 text-muted-foreground">
        {beginners} von {total} haben AI Coding noch nie ausprobiert — der Einstieg ist entsprechend niederschwellig.
      </p>
    </Slide>,

    /* 4 — Ziele */
    <Slide key="goals">
      <SlideTitle kicker="Erwartungen der Teilnehmenden">Was sich das Team vornimmt</SlideTitle>
      <div className="flex-1 flex items-center">
        <div className="w-full">
          <RankingBars data={goals} color={TEAL} max={goals[0]?.value ?? 1} />
        </div>
      </div>
    </Slide>,

    /* 5 — Erfolg */
    <Slide key="success">
      <SlideTitle kicker="Erfolgskriterien">Woran der Workshop gemessen wird</SlideTitle>
      <div className="flex-1 flex items-center">
        <div className="w-full">
          <RankingBars data={success} color={VIOLET} max={success[0]?.value ?? 1} />
        </div>
      </div>
    </Slide>,

    /* 7 — Building Blocks */
    <Slide key="blocks">
      <SlideTitle kicker="Technische Bausteine">Bausteine, die das Team nutzen möchte</SlideTitle>
      <div className="flex-1 flex items-center">
        <div className="w-full">
          <RankingBars data={blocks} color={CYAN} max={blocks[0]?.value ?? 1} />
        </div>
      </div>
    </Slide>,

    /* 8 — Ableitungen */
    <Slide key="implications">
      <SlideTitle kicker="Unsere Ableitungen">Was das für die Durchführung bedeutet</SlideTitle>
      <div className="grid grid-cols-2 gap-8 flex-1 content-start">
        <div className="rounded-3xl border-2 border-border bg-muted/40 p-9">
          <p className="text-[30px] leading-snug">
            <strong>Einstieg ohne Vorwissen.</strong> Start auf Beginner ausgelegt, Erfahrene erhalten optionale
            Zusatzaufgaben.
          </p>
        </div>
        <div className="rounded-3xl border-2 border-border bg-muted/40 p-9">
          <p className="text-[30px] leading-snug">
            <strong>Ideation vorgeschaltet.</strong> Teilnehmende ohne Idee kommen zeitgleich mit allen anderen ins
            Bauen.
          </p>
        </div>
        <div className="rounded-3xl border-2 border-border bg-muted/40 p-9">
          <p className="text-[30px] leading-snug">
            <strong>Fokus auf gefragte Bausteine.</strong> Demos und Vorlagen richten sich nach den meistgenannten
            Integrationen.
          </p>
        </div>
        <div className="rounded-3xl border-2 border-border bg-muted/40 p-9">
          <p className="text-[30px] leading-snug">
            <strong>Betreuung.</strong> 3 Coaches vor Ort sichern individuelle Unterstützung an beiden Tagen.
          </p>
        </div>
      </div>
    </Slide>,

    /* 9 — Abschluss */
    <Slide dark key="outro">
      <div className="flex-1 flex items-center gap-20 min-h-0">
        <div className="flex-1">
          <h2 className="text-[104px] leading-[1.02] font-bold font-display tracking-tight">
            Wir freuen uns auf euch!
          </h2>
          <p className="text-[40px] mt-8 text-white/70">
            Reto, Valentin & Remy
          </p>
        </div>
        <img
          src={coachesPhoto.url}
          alt="Die drei Coaches des Vibe Coding Workshops"
          className="h-full w-[780px] object-cover rounded-3xl shadow-2xl"
        />
      </div>
    </Slide>,
  ];

  const count = slides.length;
  const go = useCallback((d: number) => {
    setIndex((i) => Math.min(Math.max(i + d, 0), count - 1));
  }, [count]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(1); }
      if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!summary || summary.total === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6 text-center">
        <p className="text-lg text-muted-foreground max-w-md">
          Keine Survey-Daten verfügbar.
        </p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-gradient-to-br from-[#0d1b2a] via-[#102a43] to-[#1b3a5b]">
      <div className="flex items-center justify-end px-4 py-2 text-white/80 text-sm shrink-0">
        <Button
          size="sm"
          variant="outline"
          className="bg-transparent text-white border-white/40 hover:bg-white/10 hover:text-white"
          onClick={() => document.documentElement.requestFullscreen?.()}
        >
          <Maximize className="w-4 h-4 mr-1" /> Vollbild
        </Button>
      </div>

      <div ref={stageRef} className="relative flex-1 overflow-hidden" onClick={() => go(1)}>
        <div
          className="absolute left-1/2 top-1/2 w-[1920px] h-[1080px] -ml-[960px] -mt-[540px] shadow-2xl"
          style={{ transform: `scale(${scale})`, transformOrigin: "center center" }}
        >
          {slides[index]}
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 py-3 text-white/70 shrink-0">
        <Button size="icon" variant="outline" className="bg-transparent text-white border-white/40 hover:bg-white/10 hover:text-white" onClick={() => go(-1)} disabled={index === 0}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="tabular-nums text-sm">{index + 1} / {count}</span>
        <Button size="icon" variant="outline" className="bg-transparent text-white border-white/40 hover:bg-white/10 hover:text-white" onClick={() => go(1)} disabled={index === count - 1}>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default ZugerbergSlides;
