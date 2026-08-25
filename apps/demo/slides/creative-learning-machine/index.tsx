import {
  type DesignSystem,
  type Page,
  type SlideMeta,
  type SlideTransition,
  useSlidePageNumber,
} from '@open-slide/core';
import type { CSSProperties, ReactNode } from 'react';
import caseAdobe from './assets/case-adobe.png';
import caseAirArabia from './assets/case-air-arabia.jpg';
import caseAlibaba from './assets/case-alibaba.png';
import caseAporia from './assets/case-aporia.png';
import caseFaye from './assets/case-faye.png';
import caseJd from './assets/case-jd.png';
import caseKeyzar from './assets/case-keyzar.jpg';
import caseKlarna from './assets/case-klarna.png';
import caseMira from './assets/case-mira.png';
import caseNewRate from './assets/case-new-rate.jpg';
import caseStJohn from './assets/case-st-john.png';
import caseVoggs from './assets/case-voggs.png';
import seaBioEssenceLive from './assets/sea-bio-essence-live.png';
import seaGrab from './assets/sea-grab.webp';
import seaTresemmeVideo from './assets/sea-tresemme-video.jpg';

export const design: DesignSystem = {
  palette: { bg: '#ffffff', text: '#202124', accent: '#1a73e8' },
  fonts: {
    display: "'Inter Tight', 'Inter', -apple-system, system-ui, sans-serif",
    body: "'Inter', -apple-system, system-ui, sans-serif",
  },
  typeScale: { hero: 132, body: 32 },
  radius: 24,
};

const palette = {
  surface: '#f7f9fc',
  text: '#202124',
  blue: '#1a73e8',
  blueSoft: '#e8f0fe',
  red: '#ea4335',
  redSoft: '#fce8e6',
  yellow: '#fbbc04',
  yellowSoft: '#fef7e0',
  green: '#34a853',
  greenSoft: '#e6f4ea',
  muted: '#5f6368',
  hairline: '#e8eaed',
  white: '#ffffff',
};

const page: CSSProperties = {
  width: '100%',
  height: '100%',
  position: 'relative',
  overflow: 'hidden',
  boxSizing: 'border-box',
  padding: '100px 120px',
  background: 'var(--osd-bg)',
  color: 'var(--osd-text)',
  fontFamily: 'var(--osd-font-body)',
};

const eyebrowColors = {
  blue: { fill: palette.blue, ink: palette.white },
  red: { fill: palette.red, ink: palette.white },
  yellow: { fill: palette.yellow, ink: palette.text },
  green: { fill: palette.green, ink: palette.white },
};

const Eyebrow = ({
  children,
  tone = 'blue',
}: {
  children: ReactNode;
  tone?: keyof typeof eyebrowColors;
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '8px 18px',
      borderRadius: 999,
      background: eyebrowColors[tone].fill,
      color: eyebrowColors[tone].ink,
      fontSize: 16,
      fontWeight: 600,
      letterSpacing: '0.04em',
    }}
  >
    {children}
  </span>
);

const Footer = ({
  label = 'Creative performance · Business owner briefing',
}: {
  label?: string;
}) => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={{
        position: 'absolute',
        left: 120,
        right: 120,
        bottom: 52,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: 18,
        color: palette.muted,
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
        <span
          aria-hidden="true"
          style={{ width: 10, height: 10, borderRadius: '50%', background: palette.blue }}
        />
        {label}
      </span>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>
        {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </span>
    </div>
  );
};

const Title = ({ children }: { children: ReactNode }) => (
  <h1
    style={{
      margin: 0,
      fontFamily: 'var(--osd-font-display)',
      fontSize: 'var(--osd-size-hero)',
      fontWeight: 600,
      lineHeight: 1.02,
      letterSpacing: '-0.035em',
    }}
  >
    {children}
  </h1>
);

const PageHeading = ({ children }: { children: ReactNode }) => (
  <h1
    style={{
      margin: '28px 0 0',
      maxWidth: 1420,
      fontFamily: 'var(--osd-font-display)',
      fontSize: 64,
      fontWeight: 600,
      lineHeight: 1.06,
      letterSpacing: '-0.03em',
    }}
  >
    {children}
  </h1>
);

const Card = ({
  children,
  fill = palette.surface,
  style,
}: {
  children: ReactNode;
  fill?: string;
  style?: CSSProperties;
}) => (
  <div
    style={{
      borderRadius: 'var(--osd-radius)',
      border: `1px solid ${palette.hairline}`,
      background: fill,
      padding: 36,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

const Arrow = () => (
  <span style={{ fontSize: 34, color: palette.muted, flex: '0 0 auto' }} aria-hidden="true">
    →
  </span>
);

const VisualMetricCard = ({
  company,
  label,
  metric,
  detail,
  value,
  fill,
  mediaSrc,
  mediaAlt,
  mediaHref,
  mediaBadge,
  mediaFit = 'cover',
  sourceLabel,
  sourceHref,
}: {
  company: string;
  label: string;
  metric: string;
  detail: string;
  value: string;
  fill: string;
  mediaSrc: string;
  mediaAlt: string;
  mediaHref: string;
  mediaBadge: string;
  mediaFit?: 'cover' | 'contain';
  sourceLabel: string;
  sourceHref: string;
}) => (
  <Card
    fill={fill}
    style={{
      height: 500,
      display: 'flex',
      flexDirection: 'column',
      padding: 0,
      overflow: 'hidden',
    }}
  >
    <a
      href={mediaHref}
      target="_blank"
      rel="noreferrer"
      style={{ position: 'relative', display: 'block', height: 190, background: palette.white }}
    >
      <img
        src={mediaSrc}
        alt={mediaAlt}
        style={{ width: '100%', height: '100%', objectFit: mediaFit, display: 'block' }}
      />
      <span
        style={{
          position: 'absolute',
          left: 18,
          bottom: 16,
          padding: '7px 12px',
          borderRadius: 999,
          background: 'rgba(32, 33, 36, 0.88)',
          color: palette.white,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: '0.04em',
        }}
      >
        {mediaBadge} ↗
      </span>
    </a>
    <div style={{ padding: '22px 26px 20px', display: 'flex', flex: 1, flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
        <div style={{ fontSize: 24, fontWeight: 650 }}>{company}</div>
        <div
          style={{
            maxWidth: 170,
            fontSize: 13,
            lineHeight: 1.2,
            fontWeight: 700,
            color: palette.muted,
            textAlign: 'right',
          }}
        >
          {label}
        </div>
      </div>
      <div
        style={{
          marginTop: 18,
          fontSize: 82,
          fontWeight: 650,
          lineHeight: 0.88,
          letterSpacing: '-0.055em',
        }}
      >
        {metric}
      </div>
      <div style={{ marginTop: 10, fontSize: 21, lineHeight: 1.15, fontWeight: 600 }}>{detail}</div>
      <div style={{ marginTop: 10, fontSize: 16, lineHeight: 1.28, color: palette.muted }}>
        {value}
      </div>
      <a
        href={sourceHref}
        target="_blank"
        rel="noreferrer"
        style={{
          alignSelf: 'flex-start',
          marginTop: 'auto',
          color: palette.blue,
          fontSize: 15,
          fontWeight: 700,
          textDecoration: 'none',
        }}
      >
        {sourceLabel} ↗
      </a>
    </div>
  </Card>
);

const Cover: Page = () => (
  <div style={{ ...page, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <div style={{ maxWidth: 1540, marginTop: -40 }}>
      <Eyebrow>Business owner briefing · AI creative economics</Eyebrow>
      <div style={{ marginTop: 38 }}>
        <Title>
          From one perfect ad
          <br />
          to a learning machine.
        </Title>
      </div>
      <p
        style={{
          margin: '38px 0 0',
          maxWidth: 1220,
          fontSize: 34,
          lineHeight: 1.4,
          color: palette.muted,
        }}
      >
        Build a growth system that finds winners faster—before committing premium production and
        media budgets.
      </p>
    </div>
    <Footer />
  </div>
);

const WhatYouBuy: Page = () => (
  <div style={page}>
    <Eyebrow>Start with the outcome</Eyebrow>
    <PageHeading>When you spend RM20,000 on one video, what are you actually buying?</PageHeading>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        marginTop: 70,
      }}
    >
      <Card fill={palette.blueSoft} style={{ flex: 1, minHeight: 210 }}>
        <div style={{ fontSize: 22, color: palette.muted }}>The invoice says</div>
        <div style={{ fontSize: 48, fontWeight: 600, marginTop: 40 }}>RM20,000 → 1 video</div>
      </Card>
      <Arrow />
      <Card fill={palette.greenSoft} style={{ flex: 1.36, minHeight: 210 }}>
        <div style={{ fontSize: 22, color: palette.muted }}>The business needs</div>
        <div style={{ fontSize: 45, fontWeight: 600, marginTop: 40 }}>
          Attention → Sales → Revenue
        </div>
      </Card>
    </div>
    <div style={{ marginTop: 42, fontSize: 30, color: palette.muted }}>
      Video is not the outcome. It is an experiment used to find growth.
    </div>
    <Footer />
  </div>
);

const ProcessStage = ({ label, last = false }: { label: string; last?: boolean }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
    <div
      style={{
        flex: 1,
        minHeight: 90,
        padding: '0 16px',
        borderRadius: 20,
        border: `1px solid ${palette.hairline}`,
        background: last ? palette.yellowSoft : palette.surface,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        fontSize: 21,
        fontWeight: 500,
      }}
    >
      {label}
    </div>
    {last ? null : <Arrow />}
  </div>
);

const BigBet: Page = () => (
  <div style={page}>
    <Eyebrow tone="red">The hidden assumption</Eyebrow>
    <PageHeading>Traditional production commits the budget before feedback arrives.</PageHeading>
    <div style={{ display: 'flex', alignItems: 'center', marginTop: 58 }}>
      <ProcessStage label="Research" />
      <ProcessStage label="Idea" />
      <ProcessStage label="Script" />
      <ProcessStage label="Shoot" />
      <ProcessStage label="Edit" />
      <ProcessStage label="Approve" />
      <ProcessStage label="Launch + learn" last />
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1.28fr 0.72fr', gap: 22, marginTop: 34 }}>
      <Card fill={palette.redSoft} style={{ minHeight: 186 }}>
        <div style={{ fontSize: 22, color: palette.red, fontWeight: 600 }}>Commercial risk</div>
        <div style={{ fontSize: 47, lineHeight: 1.08, fontWeight: 600, marginTop: 30 }}>
          Big bet before learning.
        </div>
      </Card>
      <Card fill={palette.yellowSoft} style={{ minHeight: 186 }}>
        <div style={{ fontSize: 22, color: palette.muted }}>Typical delay</div>
        <div style={{ fontSize: 54, fontWeight: 600, marginTop: 26 }}>2–6 weeks</div>
      </Card>
    </div>
    <Footer />
  </div>
);

const PolishVsPerformance: Page = () => (
  <div style={page}>
    <Eyebrow tone="yellow">A common owner mistake</Eyebrow>
    <PageHeading>Production quality does not equal marketing effectiveness.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, marginTop: 50 }}>
      <Card style={{ minHeight: 354 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>CREATIVE A · RM20K</div>
        <div style={{ fontSize: 44, fontWeight: 600, marginTop: 24 }}>Polished hero film</div>
        <div style={{ fontSize: 28, lineHeight: 1.55, color: palette.muted, marginTop: 24 }}>
          Professional camera
          <br />
          Cinematic lighting
          <br />
          Premium talent
        </div>
      </Card>
      <Card fill={palette.blueSoft} style={{ minHeight: 354 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>CREATIVE B · RM500–1K</div>
        <div style={{ fontSize: 44, fontWeight: 600, marginTop: 24 }}>Creator-native video</div>
        <div style={{ fontSize: 28, lineHeight: 1.55, color: palette.muted, marginTop: 24 }}>
          Phone-camera feel
          <br />
          Direct hook
          <br />
          Simple proof
        </div>
      </Card>
    </div>
    <div style={{ textAlign: 'center', fontSize: 35, fontWeight: 600, marginTop: 34 }}>
      Which one has the lower CPA? The market decides.
    </div>
    <Footer />
  </div>
);

const EconomicsShift: Page = () => (
  <div style={page}>
    <Eyebrow>AI changes the economics</Eyebrow>
    <PageHeading>The value is not “more videos.” It is more chances to find a winner.</PageHeading>
    <div
      style={{ display: 'grid', gridTemplateColumns: '0.76fr 0.24fr 1fr', gap: 24, marginTop: 70 }}
    >
      <Card style={{ minHeight: 292 }}>
        <div style={{ fontSize: 22, color: palette.muted }}>Traditional RM20,000</div>
        <div style={{ fontSize: 92, fontWeight: 600, lineHeight: 0.95, marginTop: 52 }}>1–3</div>
        <div style={{ fontSize: 30, marginTop: 18 }}>creative bets</div>
      </Card>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 68,
          color: palette.blue,
        }}
      >
        →
      </div>
      <Card fill={palette.blueSoft} style={{ minHeight: 292 }}>
        <div style={{ fontSize: 22, color: palette.muted }}>AI-native RM20,000</div>
        <div style={{ fontSize: 92, fontWeight: 600, lineHeight: 0.95, marginTop: 52 }}>30–100</div>
        <div style={{ fontSize: 30, marginTop: 18 }}>creative experiments</div>
      </Card>
    </div>
    <Footer />
  </div>
);

const LearningCost: Page = () => (
  <div style={page}>
    <Eyebrow tone="green">A better scorecard</Eyebrow>
    <PageHeading>Move from cost per video to cost of learning.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: '0.72fr 1.28fr', gap: 24, marginTop: 54 }}>
      <Card fill={palette.surface} style={{ minHeight: 388 }}>
        <div style={{ fontSize: 21, color: palette.muted }}>OLD KPI</div>
        <div style={{ fontSize: 52, lineHeight: 1.05, fontWeight: 600, marginTop: 90 }}>
          Cost per video
        </div>
      </Card>
      <Card fill={palette.greenSoft} style={{ minHeight: 388 }}>
        <div style={{ fontSize: 21, color: palette.green }}>AI-NATIVE KPI</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, marginTop: 46 }}>
          <div style={{ fontSize: 34, fontWeight: 600 }}>Cost / experiment</div>
          <div style={{ fontSize: 34, fontWeight: 600 }}>Cost / learning</div>
          <div style={{ fontSize: 34, fontWeight: 600 }}>Cost / winner</div>
          <div style={{ fontSize: 34, fontWeight: 600 }}>Time to winner</div>
        </div>
        <div style={{ fontSize: 23, color: palette.muted, marginTop: 54 }}>
          AI may cost more in total—and still cost less per learning opportunity.
        </div>
      </Card>
    </div>
    <Footer />
  </div>
);

const TestDimension = ({ title, items, fill }: { title: string; items: string; fill: string }) => (
  <Card fill={fill} style={{ height: 242 }}>
    <div style={{ fontSize: 20, fontWeight: 600 }}>{title}</div>
    <div
      style={{
        fontSize: 25,
        lineHeight: 1.45,
        color: palette.muted,
        marginTop: 24,
        whiteSpace: 'pre-line',
      }}
    >
      {items}
    </div>
  </Card>
);

const SearchSpace: Page = () => (
  <div style={page}>
    <Eyebrow>What the system tests</Eyebrow>
    <PageHeading>One product can contain hundreds of meaningful creative hypotheses.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginTop: 48 }}>
      <TestDimension
        title="HOOK"
        items={'Save money\nPain point\nCuriosity'}
        fill={palette.blueSoft}
      />
      <TestDimension
        title="ANGLE"
        items={'Family\nConvenience\nLifestyle'}
        fill={palette.redSoft}
      />
      <TestDimension
        title="PERSONA"
        items={'Young adult\nParent\nExpert'}
        fill={palette.yellowSoft}
      />
      <TestDimension
        title="FORMAT"
        items={'Review\nDemo\nProblem → solution'}
        fill={palette.greenSoft}
      />
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 26, marginTop: 40 }}>
      <div style={{ fontSize: 74, fontWeight: 600, color: palette.blue }}>180</div>
      <div style={{ fontSize: 31, color: palette.muted }}>
        possible combinations from a modest test matrix
      </div>
    </div>
    <Footer />
  </div>
);

const SystemLoop: Page = () => (
  <div style={page}>
    <Eyebrow tone="blue">The real advantage</Eyebrow>
    <PageHeading>AI video is a tool. The feedback loop is the moat.</PageHeading>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 18,
        marginTop: 64,
      }}
    >
      <Card fill={palette.blueSoft} style={{ height: 168 }}>
        <div style={{ fontSize: 20, color: palette.muted }}>01</div>
        <div style={{ fontSize: 30, fontWeight: 600, marginTop: 34 }}>Hypotheses</div>
      </Card>
      <Card fill={palette.yellowSoft} style={{ height: 168 }}>
        <div style={{ fontSize: 20, color: palette.muted }}>02</div>
        <div style={{ fontSize: 30, fontWeight: 600, marginTop: 34 }}>AI creatives</div>
      </Card>
      <Card fill={palette.redSoft} style={{ height: 168 }}>
        <div style={{ fontSize: 20, color: palette.muted }}>03</div>
        <div style={{ fontSize: 30, fontWeight: 600, marginTop: 34 }}>Media tests</div>
      </Card>
      <Card fill={palette.greenSoft} style={{ height: 168 }}>
        <div style={{ fontSize: 20, color: palette.muted }}>04</div>
        <div style={{ fontSize: 30, fontWeight: 600, marginTop: 34 }}>Winner signals</div>
      </Card>
    </div>
    <div
      style={{
        marginTop: 26,
        borderRadius: 24,
        background: palette.text,
        color: palette.white,
        padding: '30px 38px',
        fontSize: 34,
        fontWeight: 600,
        textAlign: 'center',
      }}
    >
      Learn → refine → generate → test again
    </div>
    <div style={{ fontSize: 27, color: palette.muted, marginTop: 30 }}>
      Creative intelligence + AI production + media distribution + performance learning
    </div>
    <Footer />
  </div>
);

const CompanyComparison: Page = () => (
  <div style={page}>
    <Eyebrow tone="yellow">A positioning decision</Eyebrow>
    <PageHeading>Production ends at delivery. Performance creative starts at launch.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, marginTop: 52 }}>
      <Card style={{ minHeight: 398 }}>
        <div style={{ fontSize: 23, fontWeight: 600 }}>TRADITIONAL PRODUCTION</div>
        <div style={{ fontSize: 29, lineHeight: 1.75, color: palette.muted, marginTop: 32 }}>
          Deliver video
          <br />
          One hero creative
          <br />
          Approval decides
          <br />
          Cost per video
          <br />
          Finish → deliver
        </div>
      </Card>
      <Card fill={palette.blueSoft} style={{ minHeight: 398 }}>
        <div style={{ fontSize: 23, fontWeight: 600, color: palette.blue }}>
          AI + DIGITAL MARKETING
        </div>
        <div style={{ fontSize: 29, lineHeight: 1.75, color: palette.text, marginTop: 32 }}>
          Deliver learning
          <br />
          Creative portfolio
          <br />
          Market decides
          <br />
          Cost per winner
          <br />
          Test → learn → iterate
        </div>
      </Card>
    </div>
    <Footer />
  </div>
);

const Phase = ({
  number,
  name,
  action,
  fill,
}: {
  number: string;
  name: string;
  action: string;
  fill: string;
}) => (
  <Card fill={fill} style={{ height: 250 }}>
    <div style={{ fontSize: 18, color: palette.muted }}>{number}</div>
    <div style={{ fontSize: 38, fontWeight: 600, marginTop: 34 }}>{name}</div>
    <div style={{ fontSize: 23, color: palette.muted, lineHeight: 1.3, marginTop: 22 }}>
      {action}
    </div>
  </Card>
);

const ExploreToPremium: Page = () => (
  <div style={page}>
    <Eyebrow tone="green">Premium production still matters</Eyebrow>
    <PageHeading>Use AI UGC to discover what deserves premium investment.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22, marginTop: 62 }}>
      <Phase
        number="01"
        name="Explore"
        action="50 AI UGC tests across hooks, personas and offers."
        fill={palette.blueSoft}
      />
      <Phase
        number="02"
        name="Validate"
        action="Fund the top five and confirm repeatable signals."
        fill={palette.yellowSoft}
      />
      <Phase
        number="03"
        name="Exploit"
        action="Turn the top one or two into premium hero campaigns."
        fill={palette.greenSoft}
      />
    </div>
    <div style={{ fontSize: 34, lineHeight: 1.3, fontWeight: 600, marginTop: 52, maxWidth: 1420 }}>
      Before spending RM100k on a TVC, spend RM10k learning which message deserves RM100k.
    </div>
    <Footer />
  </div>
);

const SpeedRisk: Page = () => (
  <div style={page}>
    <Eyebrow tone="red">Speed is risk management</Eyebrow>
    <PageHeading>
      Shorten the distance between a question and an evidence-backed answer.
    </PageHeading>
    <div style={{ display: 'flex', alignItems: 'stretch', gap: 14, marginTop: 62 }}>
      <Card fill={palette.surface} style={{ flex: 1, height: 224 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>DAY 1</div>
        <div style={{ fontSize: 28, fontWeight: 600, marginTop: 34 }}>Choose a hypothesis</div>
      </Card>
      <Arrow />
      <Card fill={palette.blueSoft} style={{ flex: 1, height: 224 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>DAY 2–3</div>
        <div style={{ fontSize: 28, fontWeight: 600, marginTop: 34 }}>Generate + launch</div>
      </Card>
      <Arrow />
      <Card fill={palette.yellowSoft} style={{ flex: 1, height: 224 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>DAY 5–10</div>
        <div style={{ fontSize: 28, fontWeight: 600, marginTop: 34 }}>Read signals + iterate</div>
      </Card>
      <Arrow />
      <Card fill={palette.greenSoft} style={{ flex: 1, height: 224 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>DAY 14</div>
        <div style={{ fontSize: 28, fontWeight: 600, marginTop: 34 }}>Scale the winner</div>
      </Card>
    </div>
    <div style={{ marginTop: 48, fontSize: 31, color: palette.muted }}>
      In the old model, the first video may only be reaching final approval.
    </div>
    <Footer />
  </div>
);

const WesternEvidence: Page = () => (
  <div style={page}>
    <Eyebrow>Evidence · Western companies</Eyebrow>
    <PageHeading>Faster production becomes more testing—and better outcomes.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 36 }}>
      <VisualMetricCard
        company="Klarna"
        label="PRODUCTION"
        metric="$10m"
        detail="annual AI marketing savings"
        value="Image cycle: 6 weeks → 7 days · output increased"
        fill={palette.blueSoft}
        mediaSrc={caseKlarna}
        mediaAlt="Klarna AI-generated marketing imagery from its press release"
        mediaHref="https://kommunikasjon.ntb.no/pressemelding/18116308/ai-hjelper-klarna-med-a-redusere-kostnadene-til-markedsforing-med-100-millioner-kroner?lang=no&publisherId=17846973"
        mediaBadge="VIEW AI ASSETS"
        sourceLabel="Proof: Klarna release"
        sourceHref="https://kommunikasjon.ntb.no/pressemelding/18116308/ai-hjelper-klarna-med-a-redusere-kostnadene-til-markedsforing-med-100-millioner-kroner?lang=no&publisherId=17846973"
      />
      <VisualMetricCard
        company="Adobe"
        label="PRODUCTION + PERFORMANCE"
        metric="+84%"
        detail="email CTR quarter over quarter"
        value="Creation: 27 days → 1 day · localised paid assets cut CPA 7%"
        fill={palette.yellowSoft}
        mediaSrc={caseAdobe}
        mediaAlt="Official Adobe brand visual from Adobe's media reference"
        mediaHref="https://news.adobe.com/media-assets"
        mediaBadge="ADOBE MEDIA ASSET"
        mediaFit="contain"
        sourceLabel="Proof: Adobe customer story"
        sourceHref="https://business.adobe.com/uk/customer-success-stories/customer-zero-adobe-genstudio-for-performance-marketing.html"
      />
      <VisualMetricCard
        company="St John Ambulance"
        label="PERFORMANCE"
        metric="+30%"
        detail="return on ad spend"
        value="GenAI tests: +22% CTR · 50%+ more clicks"
        fill={palette.greenSoft}
        mediaSrc={caseStJohn}
        mediaAlt="St John Ambulance generative AI advertising case-study visual"
        mediaHref="https://about.ads.microsoft.com/en/resources/discover/case-studies/st-john-ambulance-increases-creative-agility-and-scale-with-generative-ai"
        mediaBadge="VIEW CASE CREATIVE"
        sourceLabel="Proof: Microsoft Ads"
        sourceHref="https://about.ads.microsoft.com/en/resources/discover/case-studies/st-john-ambulance-increases-creative-agility-and-scale-with-generative-ai"
      />
    </div>
    <div style={{ fontSize: 17, color: palette.muted, marginTop: 18 }}>
      Company- and platform-reported case studies; results are context-specific, not guarantees.
    </div>
    <Footer label="Creative performance · Evidence" />
  </div>
);

const AiVideoPerformance: Page = () => (
  <div style={page}>
    <Eyebrow tone="green">AI video · Performance evidence</Eyebrow>
    <PageHeading>AI-generated video can outperform the creative it extends.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 36 }}>
      <VisualMetricCard
        company="Keyzar"
        label="PRODUCT-TO-VIDEO + AVATARS"
        metric="+21%"
        detail="return on ad spend"
        value="+88% CTR · −40% cost per add-to-cart"
        fill={palette.greenSoft}
        mediaSrc={caseKeyzar}
        mediaAlt="Keyzar AI product-to-video and avatar campaign creative"
        mediaHref="https://ads.tiktok.com/business/en-GB/inspiration/keyzar-symphony-ai-creatives-q4-performance"
        mediaBadge="VIEW AI VIDEO"
        sourceLabel="Proof: TikTok case study"
        sourceHref="https://ads.tiktok.com/business/en-GB/inspiration/keyzar-symphony-ai-creatives-q4-performance"
      />
      <VisualMetricCard
        company="Mira’s Kitchen"
        label="AI VIDEO REFRESH"
        metric="5.4×"
        detail="higher click-through rate"
        value="3.5× CVR · −60% CPA"
        fill={palette.blueSoft}
        mediaSrc={caseMira}
        mediaAlt="Mira's Kitchen AI-generated performance video case-study visual"
        mediaHref="https://ads.tiktok.com/business/en-US/inspiration/mira-kitchen-case-study"
        mediaBadge="VIEW AI VIDEO"
        sourceLabel="Proof: TikTok case study"
        sourceHref="https://ads.tiktok.com/business/en-US/inspiration/mira-kitchen-case-study"
      />
      <VisualMetricCard
        company="Faye"
        label="IMAGE-TO-VIDEO"
        metric="+300%"
        detail="return on ad spend"
        value="−52% cost per purchase · −53% cost per registration"
        fill={palette.yellowSoft}
        mediaSrc={caseFaye}
        mediaAlt="Faye travel insurance AI image-to-video campaign visual"
        mediaHref="https://ads.tiktok.com/business/en-US/inspiration/faye-travel-insurance"
        mediaBadge="VIEW AI VIDEO"
        sourceLabel="Proof: TikTok case study"
        sourceHref="https://ads.tiktok.com/business/en-US/inspiration/faye-travel-insurance"
      />
    </div>
    <div style={{ fontSize: 17, color: palette.muted, marginTop: 18 }}>
      Platform-reported comparisons; see each linked case for test periods and baselines.
    </div>
    <Footer label="Creative performance · AI video evidence" />
  </div>
);

const AiUgcScale: Page = () => (
  <div style={page}>
    <Eyebrow tone="yellow">AI UGC · Scale + localisation</Eyebrow>
    <PageHeading>AI avatars and dubbing turn one idea into market-ready variations.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 36 }}>
      <VisualMetricCard
        company="Aporia LTD"
        label="AI AVATAR UGC"
        metric="12.3×"
        detail="increase in creative output"
        value="+19% CTR · +6.2% ROAS"
        fill={palette.redSoft}
        mediaSrc={caseAporia}
        mediaAlt="Aporia multilingual AI avatar UGC campaign visual"
        mediaHref="https://ads.tiktok.com/business/en-US/inspiration/aporialtd-tiktok-avatar-api-case-study"
        mediaBadge="VIEW AI AVATAR"
        sourceLabel="Proof: TikTok case study"
        sourceHref="https://ads.tiktok.com/business/en-US/inspiration/aporialtd-tiktok-avatar-api-case-study"
      />
      <VisualMetricCard
        company="Air Arabia"
        label="TEXT-TO-VIDEO + AI DUBBING"
        metric="44"
        detail="AI videos across 12 markets"
        value="2× ROAS · +77% checkout rate for the best creator format"
        fill={palette.blueSoft}
        mediaSrc={caseAirArabia}
        mediaAlt="Air Arabia localized creator-style AI video campaign"
        mediaHref="https://ads.tiktok.com/business/en/inspiration/airarabia-case-study"
        mediaBadge="VIEW LOCALISED VIDEO"
        sourceLabel="Proof: TikTok case study"
        sourceHref="https://ads.tiktok.com/business/en/inspiration/airarabia-case-study"
      />
      <VisualMetricCard
        company="VOGGSMEDIA"
        label="AI DUBBING"
        metric="2×"
        detail="conversion volume"
        value="English → Spanish localisation · −50% CPA"
        fill={palette.greenSoft}
        mediaSrc={caseVoggs}
        mediaAlt="VOGGSMEDIA AI-dubbed creator video example"
        mediaHref="https://ads.tiktok.com/business/hu-HU/blog/creative-integrity-generative-ai"
        mediaBadge="VIEW DUBBED VIDEO"
        sourceLabel="Proof: TikTok article"
        sourceHref="https://ads.tiktok.com/business/hu-HU/blog/creative-integrity-generative-ai"
      />
    </div>
    <div style={{ fontSize: 17, color: palette.muted, marginTop: 18 }}>
      Platform-reported results; AI UGC still requires human review for claims, culture and brand
      fit.
    </div>
    <Footer label="Creative performance · AI UGC evidence" />
  </div>
);

const SeaEvidence: Page = () => (
  <div style={page}>
    <Eyebrow tone="green">Evidence · Southeast Asia</Eyebrow>
    <PageHeading>Familiar SEA brands. Visual proof. Big operating gains.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 36 }}>
      <VisualMetricCard
        company="TRESemmé · Thailand"
        label="AI-ENHANCED SOCIAL CONTENT"
        metric="−87%"
        detail="content creation cost"
        value="200+ assets · 2× faster · 4× consideration · 5× purchase intent"
        fill={palette.blueSoft}
        mediaSrc={seaTresemmeVideo}
        mediaAlt="TRESemmé Thailand campaign video thumbnail"
        mediaHref="https://www.youtube.com/watch?v=aNX4EH8fDCo"
        mediaBadge="WATCH BRAND VIDEO"
        sourceLabel="Proof: Unilever transcript"
        sourceHref="https://www.unilever.com/files/unilever-investor-event-2024-transcript.pdf"
      />
      <VisualMetricCard
        company="Bio-Essence · Malaysia"
        label="AI AVATAR LIVE COMMERCE"
        metric="+299%"
        detail="GMV per livestream hour"
        value="Under 90 days · 300+ streaming hours · 15× coverage"
        fill={palette.greenSoft}
        mediaSrc={seaBioEssenceLive}
        mediaAlt="Bio-Essence Malaysia AI avatar livestream shown on three phones"
        mediaHref="https://anymindgroup.com/case-study/bioessence-anylive-my0726"
        mediaBadge="VIEW AI LIVESTREAM"
        mediaFit="contain"
        sourceLabel="Proof: AnyMind case study"
        sourceHref="https://anymindgroup.com/case-study/bioessence-anylive-my0726"
      />
      <VisualMetricCard
        company="Grab · 6 SEA markets"
        label="GENERATIVE AI LOCALISATION"
        metric="16,000+"
        detail="local story permutations"
        value="Location · occasion · cast · AI persona · platform format"
        fill={palette.yellowSoft}
        mediaSrc={seaGrab}
        mediaAlt="Three examples from Grab's AI-localized Group Order content campaign"
        mediaHref="https://vaynermedia.com/vaynermedia-creaitors-ai/"
        mediaBadge="VIEW AI CREATIVE"
        sourceLabel="Proof: VaynerMedia APAC"
        sourceHref="https://vaynermedia.com/vaynermedia-creaitors-ai/"
      />
    </div>
    <div style={{ fontSize: 17, color: palette.muted, marginTop: 18 }}>
      Company- and partner-reported results. Grab disclosed production scale, not campaign ROI.
    </div>
    <Footer label="Creative performance · SEA evidence" />
  </div>
);

const ChinaEvidence: Page = () => (
  <div style={page}>
    <Eyebrow tone="red">Evidence · China companies</Eyebrow>
    <PageHeading>AI video is already connected to conversion, sales and ROAS.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 36 }}>
      <VisualMetricCard
        company="JD.com"
        label="AI LIVESTREAM"
        metric="RMB50m"
        detail="sales from one AI-hosted livestream"
        value="20m views in hour one · +30% off-peak conversion"
        fill={palette.redSoft}
        mediaSrc={caseJd}
        mediaAlt="JD.com founder Richard Liu's AI digital representative"
        mediaHref="https://jdcorporateblog.com/jd-com-debuts-ai-digital-representative-of-founder-richard-liu-during-livestream-drawing-20-million-views-in-under-one-hour/"
        mediaBadge="VIEW DIGITAL HUMAN"
        sourceLabel="Proof: JD.com"
        sourceHref="https://jdcorporateblog.com/jd-com-debuts-ai-digital-representative-of-founder-richard-liu-during-livestream-drawing-20-million-views-in-under-one-hour/"
      />
      <VisualMetricCard
        company="Alibaba · Tmall"
        label="AI PRODUCT VIDEO"
        metric="5m"
        detail="AI-generated videos every month"
        value="+10% product CTR · +12% marketing ROI"
        fill={palette.yellowSoft}
        mediaSrc={caseAlibaba}
        mediaAlt="Alibaba Group AI marketing case-study visual"
        mediaHref="https://home.alibabagroup.com/en-US/document-1915930722120499200"
        mediaBadge="VIEW AIGC SYSTEM"
        mediaFit="contain"
        sourceLabel="Proof: Alibaba Group"
        sourceHref="https://home.alibabagroup.com/en-US/document-1915930722120499200"
      />
      <VisualMetricCard
        company="New Rate Technology"
        label="PERFORMANCE AUTOMATION"
        metric="+60%"
        detail="ROAS versus market average"
        value="18 e-commerce clients · 10× ad-spend scale"
        fill={palette.blueSoft}
        mediaSrc={caseNewRate}
        mediaAlt="New Rate Technology TikTok performance case-study visual"
        mediaHref="https://ads.tiktok.com/business/en/inspiration/new-rate-tiktok"
        mediaBadge="VIEW CASE STUDY"
        sourceLabel="Proof: TikTok For Business"
        sourceHref="https://ads.tiktok.com/business/en/inspiration/new-rate-tiktok"
      />
    </div>
    <div style={{ fontSize: 17, color: palette.muted, marginTop: 18 }}>
      Company- and platform-reported case studies; results are context-specific, not guarantees.
    </div>
    <Footer label="Creative performance · Evidence" />
  </div>
);

const HumanValue: Page = () => (
  <div style={page}>
    <Eyebrow tone="green">Human value moves upstream</Eyebrow>
    <PageHeading>Reduce human execution. Increase human judgment.</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.64fr 1fr', gap: 26, marginTop: 60 }}>
      <Card fill={palette.blueSoft} style={{ height: 390 }}>
        <div style={{ fontSize: 21, color: palette.blue, fontWeight: 600 }}>HUMAN</div>
        <div style={{ fontSize: 31, lineHeight: 1.65, marginTop: 36 }}>
          Customer insight
          <br />
          Creative strategy
          <br />
          Hypothesis selection
          <br />
          Brand + cultural QA
        </div>
      </Card>
      <Card fill={palette.surface} style={{ height: 390, textAlign: 'center' }}>
        <div style={{ fontSize: 21, color: palette.muted }}>SYSTEM</div>
        <div style={{ fontSize: 30, lineHeight: 1.6, fontWeight: 600, marginTop: 48 }}>
          AI production
          <br />
          ↓
          <br />
          Media testing
          <br />
          ↓
          <br />
          Data
        </div>
      </Card>
      <Card fill={palette.greenSoft} style={{ height: 390 }}>
        <div style={{ fontSize: 21, color: palette.green, fontWeight: 600 }}>HUMAN</div>
        <div style={{ fontSize: 47, lineHeight: 1.15, fontWeight: 600, marginTop: 70 }}>
          Interpret.
          <br />
          Decide.
          <br />
          Improve.
        </div>
      </Card>
    </div>
    <Footer />
  </div>
);

const OwnerFramework: Page = () => (
  <div style={page}>
    <Eyebrow tone="yellow">A new investment framework</Eyebrow>
    <PageHeading>Stop asking only: “How much per video?”</PageHeading>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginTop: 58 }}>
      <Card fill={palette.blueSoft} style={{ height: 248 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>01</div>
        <div style={{ fontSize: 27, lineHeight: 1.25, fontWeight: 600, marginTop: 42 }}>
          Hypotheses tested
        </div>
      </Card>
      <Card fill={palette.redSoft} style={{ height: 248 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>02</div>
        <div style={{ fontSize: 27, lineHeight: 1.25, fontWeight: 600, marginTop: 42 }}>
          Time to feedback
        </div>
      </Card>
      <Card fill={palette.yellowSoft} style={{ height: 248 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>03</div>
        <div style={{ fontSize: 27, lineHeight: 1.25, fontWeight: 600, marginTop: 42 }}>
          Cost per learning
        </div>
      </Card>
      <Card fill={palette.greenSoft} style={{ height: 248 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>04</div>
        <div style={{ fontSize: 27, lineHeight: 1.25, fontWeight: 600, marginTop: 42 }}>
          Time to winner
        </div>
      </Card>
      <Card style={{ height: 248 }}>
        <div style={{ fontSize: 19, color: palette.muted }}>05</div>
        <div style={{ fontSize: 27, lineHeight: 1.25, fontWeight: 600, marginTop: 42 }}>
          Efficiency at scale
        </div>
      </Card>
    </div>
    <div
      style={{
        marginTop: 38,
        padding: '27px 34px',
        borderRadius: 24,
        background: palette.text,
        color: palette.white,
        fontSize: 31,
        fontWeight: 600,
        textAlign: 'center',
      }}
    >
      Creative economics = total creative + media cost ÷ business outcome
    </div>
    <Footer />
  </div>
);

const Closing: Page = () => (
  <div style={{ ...page, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <div style={{ maxWidth: 1500, marginTop: -40 }}>
      <Eyebrow>Explore → validate → exploit → scale</Eyebrow>
      <h1
        style={{
          margin: '40px 0 0',
          fontFamily: 'var(--osd-font-display)',
          fontSize: 104,
          fontWeight: 600,
          lineHeight: 1.02,
          letterSpacing: '-0.04em',
        }}
      >
        Don’t spend more
        <br />
        to guess better.
        <br />
        <span style={{ color: palette.blue }}>Spend smarter to learn faster.</span>
      </h1>
      <p style={{ margin: '42px 0 0', fontSize: 31, lineHeight: 1.42, color: palette.muted }}>
        AI UGC is not merely a cheaper way to make videos. It is a faster, scalable way to discover
        what makes customers buy.
      </p>
    </div>
    <Footer />
  </div>
);

export const transition: SlideTransition = {
  duration: 200,
  exit: {
    duration: 140,
    easing: 'cubic-bezier(0.4, 0, 1, 1)',
    keyframes: [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-4px)' },
    ],
  },
  enter: {
    duration: 200,
    delay: 80,
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    keyframes: [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

export const notes: (string | undefined)[] = [
  'Open with the business outcome, not the technology. The core promise is a repeatable learning system that discovers winning messages faster.',
  'Ask the owner what the RM20,000 must ultimately produce. Reinforce that the video is an experiment; revenue is the outcome.',
  'The commercial risk is committing production budget to one creative hypothesis before receiving market feedback. The two-to-six-week range is an illustrative traditional workflow estimate, not a benchmark guarantee.',
  'Do not ask the room to choose A or B. The point is that taste cannot determine CPA before the market sees both creatives.',
  'The numbers are an illustrative economics comparison, not a quote or performance promise. The value is wider search coverage and more opportunities to identify a winner.',
  'AI-native marketing can increase total spend while lowering cost per validated learning. Agree on the learning KPI before discussing production volume.',
  'The 180 combinations are illustrative: five hooks × four angles × three personas × three formats. A real test plan should prioritize combinations instead of generating all permutations blindly.',
  'Position DigitalBee above AI video production. The durable value is the feedback loop and the creative performance database that compounds with every campaign.',
  'The distinction is operating model, not aesthetic style. Performance creative starts when media data arrives and informs the next iteration.',
  'AI UGC does not eliminate premium production. It helps identify which message, offer and persona deserve premium production and larger media budgets.',
  'Speed means reducing the delay between assumption and evidence. The day-by-day example is illustrative and depends on approvals, media volume and conversion latency.',
  'Klarna reports roughly US$10 million in annual AI-attributed marketing savings and an image-development cycle reduced from six weeks to seven days: https://kommunikasjon.ntb.no/pressemelding/18116308/ai-hjelper-klarna-med-a-redusere-kostnadene-til-markedsforing-med-100-millioner-kroner?lang=no&publisherId=17846973. Adobe reports content creation falling from 27 days to one day, 84% higher email CTR quarter over quarter, and 7% lower CPA for localised paid assets: https://business.adobe.com/uk/customer-success-stories/customer-zero-adobe-genstudio-for-performance-marketing.html. Microsoft reports St John Ambulance lifted ROAS 30%, CTR 22%, and clicks by more than 50% after testing Copilot-generated backgrounds: https://about.ads.microsoft.com/en/resources/discover/case-studies/st-john-ambulance-increases-creative-agility-and-scale-with-generative-ai. Results are company- or vendor-reported and context-specific.',
  'These cases directly used AI-generated video creative. Keyzar used Product to Video, TikTok Avatars, video remixing and text-to-speech, reporting 88% higher CTR, 21% higher ROAS and 40% lower cost per add-to-cart: https://ads.tiktok.com/business/en-GB/inspiration/keyzar-symphony-ai-creatives-q4-performance. Mira’s Kitchen used AI-generated video refresh to alter hooks, music, pacing and edits, reporting 5.4 times higher CTR, 3.5 times higher CVR and 60% lower CPA versus campaigns without AIGC during the same test period: https://ads.tiktok.com/business/en-US/inspiration/mira-kitchen-case-study. Faye used Symphony Image to Video, reporting 300% higher ROAS, 52% lower cost per purchase and 53% lower cost per registration: https://ads.tiktok.com/business/en-US/inspiration/faye-travel-insurance. Results are platform-reported and context-specific.',
  'These cases focus on AI UGC-style production and localisation. Aporia LTD used TikTok’s Avatar API for multilingual UGC-style content and reported a 12.3 times increase in creative output, 19% higher CTR and 6.2% higher ROAS: https://ads.tiktok.com/business/en-US/inspiration/aporialtd-tiktok-avatar-api-case-study. Air Arabia used automated text-to-video and AI dubbing to create 44 localised assets across 12 markets; TikTok reports 2 times higher ROAS for Travel Ads, while the top creator-talking format delivered a 77% higher checkout rate than other tested formats: https://ads.tiktok.com/business/en/inspiration/airarabia-case-study. VOGGSMEDIA used Symphony AI Dubbing to translate English content into Spanish, doubling conversions and reducing CPA 50%: https://ads.tiktok.com/business/hu-HU/blog/creative-integrity-generative-ai. Results are platform-reported and context-specific.',
  'These are the most SEA-relevant documented cases in the deck. Unilever reports that TRESemmé Thailand created more than 200 always-on assets with AI support, reducing content creation cost by up to 87%, producing assets twice as fast, and delivering four times consideration, five times purchase intent and 23% brand lift versus norms: https://www.unilever.com/files/unilever-investor-event-2024-transcript.pdf. The card visual links to an official TRESemmé Thailand campaign video: https://www.youtube.com/watch?v=aNX4EH8fDCo. AnyMind reports that Bio-Essence Malaysia used a customised AI avatar for 24/7 Shopee Live consultations, increasing broadcast coverage 15 times and GMV per hour 299% in under 90 days; the AI-host interface visual is from the same case study: https://anymindgroup.com/case-study/bioessence-anylive-my0726. VaynerMedia APAC reports that its generative-AI content system created more than 16,000 culturally tailored storytelling permutations for Grab across Singapore, Malaysia, the Philippines, Vietnam, Thailand and Indonesia; the creative collage is from the same article: https://vaynermedia.com/vaynermedia-creaitors-ai/. Grab disclosed production scale rather than campaign ROI; all results are company- or partner-reported and context-specific.',
  'JD.com reports an AI-hosted livestream generated RMB50 million in sales, attracted 20 million views in its first hour, and its digital-human solution improved off-peak conversion 30%: https://jdcorporateblog.com/jd-com-debuts-ai-digital-representative-of-founder-richard-liu-during-livestream-drawing-20-million-views-in-under-one-hour/. Alibaba reports its AIGC suite creates five million videos monthly with a greater-than-10% product CTR lift, while AI bidding improves marketing ROI 12%: https://home.alibabagroup.com/en-US/document-1915930722120499200. TikTok reports China-based New Rate Technology lifted client ROAS by almost 60% versus the market average and scaled spend 10 times: https://ads.tiktok.com/business/en/inspiration/new-rate-tiktok. Results are company- or platform-reported and context-specific.',
  'Human value shifts toward insight, strategy, judgment and brand or cultural quality assurance. AI handles execution volume; people interpret evidence and choose the next bet.',
  'Use these five questions to evaluate any creative partner or internal proposal. The denominator is business outcome—not the number of exported files.',
  'Close on the operating model: more experiments, faster feedback, earlier winner discovery and greater budget concentration behind validated winners.',
];

export const meta: SlideMeta = {
  title: 'From One Perfect Ad to a Learning Machine',
  createdAt: '2026-08-25T07:59:19.267Z',
  theme: 'bright-sans',
};

export default [
  Cover,
  WhatYouBuy,
  BigBet,
  PolishVsPerformance,
  EconomicsShift,
  LearningCost,
  SearchSpace,
  SystemLoop,
  CompanyComparison,
  ExploreToPremium,
  SpeedRisk,
  WesternEvidence,
  AiVideoPerformance,
  AiUgcScale,
  SeaEvidence,
  ChinaEvidence,
  HumanValue,
  OwnerFramework,
  Closing,
] satisfies Page[];
