import {
  type DesignSystem,
  type Page,
  type SlideMeta,
  type SlideTransition,
  useSlidePageNumber,
} from '@open-slide/core';
import type { CSSProperties, ReactNode } from 'react';
import logo from './assets/digitalbee-logo.png';
import interTight from './assets/inter-tight-variable.ttf';
import kolContactSheet from './assets/kol-contact-sheet.png';
import productDreame from './assets/product-dreame.jpg';
import ugcArollVideo from './assets/ugc-aroll.mp4';
import ugcArollFrame from './assets/ugc-aroll-frame.png';
import ugcArollPoster from './assets/ugc-aroll-poster.png';
import ugcBrollBagVideo from './assets/ugc-broll-bag.mp4';
import ugcBrollBagPoster from './assets/ugc-broll-bag-poster.png';
import ugcBrollTravelVideo from './assets/ugc-broll-travel.mp4';
import ugcBrollTravelPoster from './assets/ugc-broll-travel-poster.png';
import ugcHero from './assets/ugc-hero.png';

export const design: DesignSystem = {
  palette: { bg: '#F8F7F2', text: '#111111', accent: '#F6C900' },
  fonts: {
    display: '"Inter Tight", "Arial Narrow", -apple-system, BlinkMacSystemFont, sans-serif',
    body: '"Inter Tight", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  typeScale: { hero: 116, body: 30 },
  radius: 30,
};

const palette = {
  paper: '#F8F7F2',
  white: '#FFFFFF',
  ink: '#111111',
  muted: '#686762',
  line: '#DAD8D0',
  yellow: '#F6C900',
  lavender: '#C8BCFF',
  lavenderLight: '#E8E3FF',
  mint: '#CDEFD8',
  peach: '#F4C9AD',
};

const commercialModel = {
  qualifier: 'Private pilot pricing · For discussion',
  create: {
    name: 'CREATE',
    price: 'RM600 / video',
    commitment: 'Project-based',
    outcome: 'Ready-to-post content',
    purchase: 'You buy content.',
  },
  distribute: {
    name: 'DISTRIBUTE',
    price: 'From RM700 / video',
    commitment: 'Project-based',
    outcome: 'Content + AI KOL posting',
    purchase: 'You buy content and audience access.',
  },
  sell: {
    name: 'SELL',
    price: 'From RM1,500 / month + 5%–25%',
    commitment: '6 months',
    outcome: 'A shared sales programme',
    purchase: 'We pursue sales performance together.',
  },
  grow: {
    name: 'GROW',
    price: 'RM3k · RM6k · RM10k+',
    commitment: '6–12 months',
    outcome: 'A managed growth system',
    purchase: 'We manage the broader system.',
  },
  createBundles: [
    { volume: '1 video', total: 'RM600', unit: 'RM600 each' },
    { volume: '3 videos', total: 'RM1,750', unit: 'RM583 each' },
    { volume: '5 videos', total: 'RM2,750', unit: 'RM550 each' },
    { volume: '10 videos', total: 'RM5,000', unit: 'RM500 each' },
    { volume: '20 videos', total: 'RM9,000', unit: 'RM450 each' },
  ],
  distributionTiers: [
    { account: 'Nano account', addOn: '+ RM100 / post' },
    { account: 'Growing account', addOn: '+ RM200–300 / post' },
    { account: 'Established account', addOn: '+ RM500+ / post' },
  ],
  growthTiers: {
    launch: { name: 'LAUNCH', price: 'RM3k', term: '6 months', setup: 'RM2.5k+' },
    growth: { name: 'GROWTH', price: 'RM6k', term: '6 months', setup: 'RM5k+' },
    scale: { name: 'SCALE', price: 'RM10k+', term: '12 months', setup: 'RM8–15k+' },
  },
  interviewQuestions: [
    'Which problem matters most today: content volume, reach, sales, or managing the whole growth system?',
    'Which model would you realistically test in the next 30 days?',
    'What would stop you: quality, trust, brand safety, price, commitment, or performance uncertainty?',
  ],
  surveyFields: [
    'Business category and sales channels',
    'Current monthly content volume',
    'Most relevant model and pilot budget',
    'Biggest concern and follow-up interest',
  ],
};

const slide: CSSProperties = {
  width: '100%',
  height: '100%',
  position: 'relative',
  overflow: 'hidden',
  boxSizing: 'border-box',
  padding: '90px 112px 76px',
  background: palette.paper,
  color: palette.ink,
  fontFamily: 'var(--osd-font-body)',
};

const title: CSSProperties = {
  margin: 0,
  maxWidth: 1500,
  fontFamily: 'var(--osd-font-display)',
  fontSize: 78,
  fontWeight: 600,
  lineHeight: 0.98,
  letterSpacing: '-0.045em',
};

const smallCaps: CSSProperties = {
  fontSize: 20,
  fontWeight: 700,
  letterSpacing: '0.13em',
  textTransform: 'uppercase',
};

const Pill = ({
  children,
  tone = 'dark',
}: {
  children: ReactNode;
  tone?: 'dark' | 'light' | 'yellow';
}) => (
  <span
    style={{
      ...smallCaps,
      display: 'inline-flex',
      alignItems: 'center',
      minHeight: 46,
      padding: '0 20px',
      borderRadius: 999,
      background:
        tone === 'dark' ? palette.ink : tone === 'yellow' ? palette.yellow : palette.white,
      color: tone === 'dark' ? palette.white : palette.ink,
      border: tone === 'light' ? `1px solid ${palette.line}` : 'none',
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
);

const BeeMark = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }} aria-hidden="true">
    <span style={{ width: 12, height: 12, borderRadius: 99, background: palette.yellow }} />
    <span style={{ width: 5, height: 5, borderRadius: 99, background: palette.ink }} />
  </div>
);

const FontFace = () => (
  <style>{`
    @font-face {
      font-family: "Inter Tight";
      src: url("${interTight}") format("truetype");
      font-style: normal;
      font-weight: 100 900;
      font-display: swap;
    }
  `}</style>
);

const Footer = ({ inverse = false, label }: { inverse?: boolean; label?: string }) => {
  const { current, total } = useSlidePageNumber();
  const color = inverse ? 'rgba(255,255,255,0.72)' : palette.muted;
  return (
    <>
      <FontFace />
      <div
        style={{
          position: 'absolute',
          left: 112,
          right: 112,
          bottom: 32,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color,
          fontSize: 18,
          fontWeight: 650,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <BeeMark />
          <span>{label ?? 'DigitalBee · AI UGC pilot'}</span>
        </div>
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>
          {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>
    </>
  );
};

const SectionHead = ({ eyebrow, children }: { eyebrow: string; children: ReactNode }) => (
  <div>
    <div style={{ ...smallCaps, color: palette.muted, marginBottom: 24 }}>{eyebrow}</div>
    <h1 style={title}>{children}</h1>
  </div>
);

const PainCard = ({
  number,
  title: heading,
  body,
  color,
}: {
  number: string;
  title: string;
  body: string;
  color: string;
}) => (
  <div
    style={{
      minHeight: 230,
      padding: '32px 34px',
      borderRadius: 30,
      background: color,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={smallCaps}>{number}</span>
      <span style={{ width: 12, height: 12, borderRadius: 99, background: palette.ink }} />
    </div>
    <div>
      <div style={{ fontSize: 36, fontWeight: 650, letterSpacing: '-0.025em', marginBottom: 10 }}>
        {heading}
      </div>
      <div style={{ fontSize: 25, lineHeight: 1.2, color: palette.muted }}>{body}</div>
    </div>
  </div>
);

const ModelCard = ({
  name,
  price,
  commitment,
  outcome,
  purchase,
  tone,
}: {
  name: string;
  price: string;
  commitment: string;
  outcome: string;
  purchase: string;
  tone: string;
}) => (
  <div
    style={{
      height: 450,
      borderRadius: 30,
      padding: '30px 30px 28px',
      background: tone,
      border: tone === palette.white ? `1px solid ${palette.line}` : 'none',
      color: tone === palette.ink ? palette.white : palette.ink,
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    <div style={{ ...smallCaps, opacity: 0.7 }}>{name}</div>
    <div
      style={{
        fontSize: 38,
        lineHeight: 1.02,
        fontWeight: 650,
        letterSpacing: '-0.035em',
        marginTop: 30,
      }}
    >
      {price}
    </div>
    <div style={{ marginTop: 18, fontSize: 21, opacity: 0.7 }}>{commitment}</div>
    <div style={{ height: 1, background: 'currentColor', opacity: 0.15, margin: '30px 0 24px' }} />
    <div style={{ fontSize: 27, lineHeight: 1.1, fontWeight: 600 }}>{outcome}</div>
    <div style={{ marginTop: 'auto', fontSize: 22, lineHeight: 1.25, opacity: 0.72 }}>
      {purchase}
    </div>
  </div>
);

const Cover: Page = () => (
  <div style={{ ...slide, padding: '64px 76px 52px 112px' }}>
    <FontFace />
    <div style={{ display: 'grid', gridTemplateColumns: '1.08fr 0.92fr', height: '100%', gap: 70 }}>
      <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 2 }}>
        <img src={logo} alt="DigitalBee" style={{ width: 236, height: 'auto', display: 'block' }} />
        <div style={{ marginTop: 'auto', marginBottom: 120 }}>
          <Pill tone="yellow">Private pilot discussion</Pill>
          <h1
            style={{
              margin: '34px 0 26px',
              fontFamily: 'var(--osd-font-display)',
              fontSize: 112,
              fontWeight: 600,
              lineHeight: 0.88,
              letterSpacing: '-0.06em',
              maxWidth: 980,
            }}
          >
            Content that
            <br />
            looks human.
          </h1>
          <div style={{ fontSize: 40, fontWeight: 560, letterSpacing: '-0.03em' }}>
            A system built to sell.
          </div>
        </div>
        <div style={{ fontSize: 20, color: palette.muted }}>
          AI-generated creator identity · Product proof shown
        </div>
      </div>
      <div style={{ position: 'relative', height: '100%' }}>
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 720,
            height: 970,
            borderRadius: 40,
            background: palette.lavender,
          }}
        />
        <img
          src={ugcHero}
          alt="AI-generated KOL presenting a product"
          style={{
            position: 'absolute',
            top: 44,
            right: 48,
            width: 610,
            height: 916,
            objectFit: 'cover',
            borderRadius: 34,
            boxShadow: '0 28px 70px rgba(40,34,75,0.20)',
          }}
        />
        <div style={{ position: 'absolute', right: 530, top: 820 }}>
          <Pill>AI UGC</Pill>
        </div>
      </div>
    </div>
  </div>
);

const ReelsShift: Page = () => (
  <div style={slide}>
    <SectionHead eyebrow="The market has shifted">
      Native Reels can lower
      <br />
      the cost of action.
    </SectionHead>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '0.88fr 1.12fr',
        gap: 22,
        marginTop: 58,
      }}
    >
      <div
        style={{
          minHeight: 330,
          borderRadius: 32,
          background: palette.yellow,
          padding: '34px 38px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={smallCaps}>Meta split-test result</div>
        <div>
          <div
            style={{
              fontSize: 116,
              lineHeight: 0.88,
              fontWeight: 650,
              letterSpacing: '-0.065em',
            }}
          >
            34.5%
          </div>
          <div style={{ fontSize: 31, lineHeight: 1.05, fontWeight: 650, marginTop: 18 }}>
            lower cost per result
          </div>
        </div>
      </div>
      <div
        style={{
          minHeight: 330,
          borderRadius: 32,
          background: palette.white,
          border: `1px solid ${palette.line}`,
          padding: '38px 42px 34px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ fontSize: 31, lineHeight: 1.16, fontWeight: 600, maxWidth: 700 }}>
          Native 9:16 Reels ads with sound outperformed image ads in Meta split tests.
        </div>
        <div style={{ height: 1, background: palette.line, margin: '30px 0 26px' }} />
        <div style={{ fontSize: 25, lineHeight: 1.25, color: palette.muted, maxWidth: 760 }}>
          Short-form video is no longer just for awareness. It can help turn attention into
          measurable action.
        </div>
        <div style={{ marginTop: 'auto', fontSize: 16, lineHeight: 1.25, color: palette.muted }}>
          Source: Meta global analysis of 15 Reels-only split tests. Results are not a universal
          guarantee.
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

const UgcOpportunity: Page = () => (
  <div style={slide}>
    <SectionHead eyebrow="What people respond to">
      Product stories feel more believable
      <br />
      when they look native to the feed.
    </SectionHead>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '0.82fr 1.18fr',
        gap: 22,
        marginTop: 52,
      }}
    >
      <div
        style={{
          minHeight: 300,
          borderRadius: 32,
          background: palette.lavender,
          padding: '32px 38px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={smallCaps}>TikTok × Dentsu study</div>
        <div>
          <div
            style={{
              fontSize: 110,
              lineHeight: 0.88,
              fontWeight: 650,
              letterSpacing: '-0.065em',
            }}
          >
            70%
          </div>
          <div style={{ fontSize: 31, lineHeight: 1.05, fontWeight: 650, marginTop: 18 }}>
            higher ROI
          </div>
        </div>
      </div>
      <div
        style={{
          minHeight: 300,
          borderRadius: 32,
          background: palette.white,
          border: `1px solid ${palette.line}`,
          padding: '32px 38px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ fontSize: 29, lineHeight: 1.16, fontWeight: 600 }}>
          Creator-led storytelling UGC outperformed tactical UGC in the study.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 34 }}>
          {['Discover', 'Consider', 'Decide'].map((stage, index) => (
            <div key={stage} style={{ display: 'contents' }}>
              {index > 0 ? (
                <span style={{ fontSize: 28, color: palette.muted }} aria-hidden="true">
                  →
                </span>
              ) : null}
              <div
                style={{
                  flex: 1,
                  minHeight: 62,
                  borderRadius: 999,
                  background: index === 2 ? palette.ink : palette.paper,
                  color: index === 2 ? palette.white : palette.ink,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 21,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                {stage}
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 'auto', fontSize: 16, lineHeight: 1.25, color: palette.muted }}>
          Source: TikTok and Dentsu Nordic study. Results are specific to the study context.
        </div>
      </div>
    </div>
    <div style={{ fontSize: 26, lineHeight: 1.2, color: palette.muted, marginTop: 28 }}>
      The opportunity is not one perfect video. It is a steady flow of believable angles you can
      test.
    </div>
    <Footer />
  </div>
);

const Problems: Page = () => (
  <div style={slide}>
    <SectionHead eyebrow="The owner reality">
      Your business doesn’t need one more video.
      <br />
      It needs a repeatable content engine.
    </SectionHead>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginTop: 64 }}>
      <PainCard
        number="01"
        title="Production costs add up"
        body="Every shoot resets the budget."
        color={palette.white}
      />
      <PainCard
        number="02"
        title="Turnaround is slow"
        body="The trend moves before the content does."
        color={palette.lavenderLight}
      />
      <PainCard
        number="03"
        title="Creators vary"
        body="Quality and brand fit are inconsistent."
        color={palette.peach}
      />
      <PainCard
        number="04"
        title="Publishing is the end"
        body="Content stops instead of learning."
        color={palette.mint}
      />
    </div>
    <Footer />
  </div>
);

const PipelineStage = ({
  n,
  label,
  body,
  image,
  tint,
}: {
  n: string;
  label: string;
  body: string;
  image?: string;
  tint: string;
}) => (
  <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
    <div
      style={{
        height: 390,
        borderRadius: 30,
        overflow: 'hidden',
        background: tint,
        padding: image ? 0 : '28px 26px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {image ? (
        <img src={image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : null}
      {!image ? (
        <span style={{ fontSize: 74, fontWeight: 600, letterSpacing: '-0.06em' }}>{n}</span>
      ) : null}
      {!image ? (
        <span style={{ width: 18, height: 18, borderRadius: 99, background: palette.yellow }} />
      ) : null}
    </div>
    <div style={{ ...smallCaps, marginTop: 20 }}>{label}</div>
    <div style={{ fontSize: 20, color: palette.muted, marginTop: 7, lineHeight: 1.2 }}>{body}</div>
  </div>
);

const Transformation: Page = () => (
  <div style={slide}>
    <SectionHead eyebrow="One connected workflow">
      From one product brief to a complete UGC campaign
    </SectionHead>
    <div style={{ display: 'flex', gap: 16, marginTop: 64, alignItems: 'flex-start' }}>
      <PipelineStage
        n="01"
        label="Product"
        body="Information and proof"
        image={productDreame}
        tint={palette.white}
      />
      <PipelineStage
        n="02"
        label="AI KOL"
        body="Choose the brand fit"
        image={ugcHero}
        tint={palette.lavender}
      />
      <PipelineStage n="03" label="Script" body="Hook and message" tint={palette.yellow} />
      <PipelineStage
        n="04"
        label="A-roll"
        body="Voice and delivery"
        image={ugcArollFrame}
        tint={palette.white}
      />
      <PipelineStage
        n="05"
        label="B-roll"
        body="Product moments"
        image={ugcBrollBagPoster}
        tint={palette.peach}
      />
      <PipelineStage n="06" label="Export" body="Ready to post" tint={palette.ink} />
    </div>
    <Footer />
  </div>
);

const WorkflowStage = ({
  n,
  label,
  proof,
  image,
}: {
  n: string;
  label: string;
  proof: string;
  image?: string;
}) => (
  <div
    style={{
      height: 220,
      borderRadius: 26,
      border: `1px solid ${palette.line}`,
      background: palette.white,
      padding: 22,
      display: 'grid',
      gridTemplateRows: 'auto 1fr auto',
      overflow: 'hidden',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ ...smallCaps, color: palette.muted }}>{n}</span>
      <span style={{ width: 11, height: 11, borderRadius: 99, background: palette.yellow }} />
    </div>
    {image ? (
      <img
        src={image}
        alt=""
        style={{ width: 92, height: 92, borderRadius: 18, objectFit: 'cover', alignSelf: 'center' }}
      />
    ) : (
      <div
        style={{
          alignSelf: 'center',
          fontSize: 60,
          fontWeight: 600,
          letterSpacing: '-0.055em',
        }}
      >
        {n}
      </div>
    )}
    <div>
      <div style={{ fontSize: 25, fontWeight: 650 }}>{label}</div>
      <div style={{ fontSize: 18, color: palette.muted, marginTop: 4 }}>{proof}</div>
    </div>
  </div>
);

const Workflow: Page = () => (
  <div style={slide}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
      <SectionHead eyebrow="Working platform">See how DigitalBee creates it</SectionHead>
      <div style={{ maxWidth: 460, fontSize: 27, lineHeight: 1.25, color: palette.muted }}>
        Ten operational steps become six decisions a business owner can follow.
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, marginTop: 58 }}>
      <WorkflowStage n="01" label="Product" proof="Product intake" image={productDreame} />
      <WorkflowStage n="02" label="Choose KOL" proof="Reusable AI identity" image={ugcHero} />
      <WorkflowStage n="03" label="Choose Script" proof="Hook and scene plan" />
      <WorkflowStage
        n="04"
        label="A-roll"
        proof="Voice, gesture, delivery"
        image={ugcArollPoster}
      />
      <WorkflowStage n="05" label="B-roll" proof="Images and video" image={ugcBrollTravelPoster} />
      <WorkflowStage n="06" label="Export" proof="Assembled project output" />
    </div>
    <Footer />
  </div>
);

const CreatorLibrary: Page = () => (
  <div style={{ ...slide, paddingRight: 70 }}>
    <div style={{ display: 'grid', gridTemplateColumns: '0.7fr 1.3fr', height: '100%', gap: 70 }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <SectionHead eyebrow="AI KOL library">A creator for every customer</SectionHead>
        <p
          style={{
            fontSize: 28,
            lineHeight: 1.32,
            color: palette.muted,
            margin: '34px 0 0',
            maxWidth: 560,
          }}
        >
          Match the audience and brand—then keep the identity consistent across the campaign.
        </p>
        <div style={{ marginTop: 'auto', marginBottom: 110, display: 'grid', gap: 14 }}>
          <Pill tone="light">Reusable identities</Pill>
          <Pill tone="light">Private custom KOLs</Pill>
          <Pill tone="light">Consistent brand presentation</Pill>
        </div>
        <div style={{ fontSize: 18, color: palette.muted }}>
          Transparent disclosure: these creator identities are AI-generated.
        </div>
      </div>
      <div
        style={{
          position: 'relative',
          borderRadius: 40,
          overflow: 'hidden',
          background: palette.lavender,
        }}
      >
        <img
          src={kolContactSheet}
          alt="Contact sheet of AI-generated KOL identities"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 10%',
            display: 'block',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 0 12px rgba(255,255,255,0.22)',
            borderRadius: 40,
          }}
        />
        <div style={{ position: 'absolute', left: 24, bottom: 24 }}>
          <Pill>Malaysian · multicultural range</Pill>
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

const VideoFrame = ({ video, poster, label }: { video: string; poster: string; label: string }) => (
  <div
    style={{
      position: 'relative',
      height: 620,
      borderRadius: 30,
      overflow: 'hidden',
      background: palette.ink,
    }}
  >
    <video
      className="db-motion-media"
      src={video}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
    />
    <img
      className="db-static-media"
      src={poster}
      alt=""
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'none' }}
    />
    <div style={{ position: 'absolute', left: 18, bottom: 18 }}>
      <Pill>{label}</Pill>
    </div>
  </div>
);

const ContentDistribution: Page = () => (
  <div style={{ ...slide, paddingTop: 68 }}>
    <style>{`
      @media (prefers-reduced-motion: reduce) {
        .db-motion-media { display: none !important; }
        .db-static-media { display: block !important; }
      }
    `}</style>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '0.68fr 1.32fr',
        gap: 58,
        alignItems: 'stretch',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <SectionHead eyebrow="One system">Built for content—and distribution</SectionHead>
        <div style={{ fontSize: 29, lineHeight: 1.2, color: palette.muted, marginTop: 36 }}>
          Research. Script. AI voice. Edit. Caption. Post.
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            marginTop: 'auto',
            marginBottom: 98,
          }}
        >
          <Pill tone="light">Instagram · scheduled</Pill>
          <Pill tone="light">TikTok · scheduled</Pill>
          <Pill tone="light">YouTube · workflow ready</Pill>
        </div>
        <div style={{ fontSize: 18, color: palette.muted }}>
          Posting workflow evidence · No performance claim
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18 }}>
        <VideoFrame video={ugcArollVideo} poster={ugcArollPoster} label="A-roll" />
        <VideoFrame video={ugcBrollBagVideo} poster={ugcBrollBagPoster} label="Product moment" />
        <VideoFrame
          video={ugcBrollTravelVideo}
          poster={ugcBrollTravelPoster}
          label="Lifestyle B-roll"
        />
      </div>
    </div>
    <Footer />
  </div>
);

const OfferLadder: Page = () => (
  <div style={slide}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <SectionHead eyebrow="Commercial ladder">
        Choose how deeply we work with your business
      </SectionHead>
      <Pill tone="yellow">{commercialModel.qualifier}</Pill>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, marginTop: 60 }}>
      <ModelCard {...commercialModel.create} tone={palette.white} />
      <ModelCard {...commercialModel.distribute} tone={palette.lavenderLight} />
      <ModelCard {...commercialModel.sell} tone={palette.yellow} />
      <ModelCard {...commercialModel.grow} tone={palette.ink} />
    </div>
    <Footer />
  </div>
);

const CreateDistribute: Page = () => (
  <div style={slide}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <SectionHead eyebrow="Start small">
        Start with content. Add reach when you are ready.
      </SectionHead>
      <Pill tone="yellow">{commercialModel.qualifier}</Pill>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, marginTop: 62 }}>
      <div
        style={{
          height: 480,
          borderRadius: 34,
          background: palette.white,
          border: `1px solid ${palette.line}`,
          padding: 40,
        }}
      >
        <div style={smallCaps}>{commercialModel.create.name}</div>
        <div style={{ fontSize: 68, fontWeight: 650, letterSpacing: '-0.05em', marginTop: 34 }}>
          {commercialModel.create.price}
        </div>
        <div style={{ fontSize: 29, lineHeight: 1.3, color: palette.muted, marginTop: 34 }}>
          AI KOL · hook and script · A-roll · B-roll · final edit
        </div>
        <div style={{ marginTop: 68 }}>
          <Pill tone="light">Bundles available from 3 to 20 videos</Pill>
        </div>
      </div>
      <div style={{ height: 480, borderRadius: 34, background: palette.lavender, padding: 40 }}>
        <div style={smallCaps}>{commercialModel.distribute.name}</div>
        <div style={{ fontSize: 68, fontWeight: 650, letterSpacing: '-0.05em', marginTop: 34 }}>
          {commercialModel.distribute.price}
        </div>
        <div style={{ fontSize: 29, lineHeight: 1.3, color: '#494352', marginTop: 34 }}>
          Everything in Create + publishing through the selected AI KOL account
        </div>
        <div style={{ marginTop: 68 }}>
          <Pill>Account-tier pricing applies</Pill>
        </div>
      </div>
    </div>
    <div style={{ marginTop: 24, fontSize: 21, color: palette.muted }}>
      Distribution price depends on the selected AI KOL account tier. Detailed logic is in the
      appendix.
    </div>
    <Footer />
  </div>
);

const CommercePartner: Page = () => (
  <div style={{ ...slide, background: palette.ink, color: palette.white }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <SectionHead eyebrow="Commerce partner">
        When we share the risk, we help drive the sale
      </SectionHead>
      <Pill tone="yellow">{commercialModel.qualifier}</Pill>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: 54, marginTop: 66 }}>
      <div>
        <div style={{ fontSize: 72, fontWeight: 650, lineHeight: 0.98, letterSpacing: '-0.05em' }}>
          RM1,500+
        </div>
        <div style={{ fontSize: 34, marginTop: 12 }}>per month</div>
        <div
          style={{
            width: 110,
            height: 10,
            borderRadius: 99,
            background: palette.yellow,
            margin: '34px 0',
          }}
        />
        <div style={{ fontSize: 43, fontWeight: 600 }}>+ 5%–25% commission</div>
        <div style={{ fontSize: 25, color: 'rgba(255,255,255,0.62)', marginTop: 24 }}>
          Six-month term · Selected products only
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <div style={{ borderRadius: 28, background: '#242424', padding: 30 }}>
          <div style={{ ...smallCaps, color: palette.yellow }}>01 · Select</div>
          <div style={{ fontSize: 31, fontWeight: 600, marginTop: 62 }}>
            Product and commercial fit
          </div>
        </div>
        <div style={{ borderRadius: 28, background: '#242424', padding: 30 }}>
          <div style={{ ...smallCaps, color: palette.yellow }}>02 · Test</div>
          <div style={{ fontSize: 31, fontWeight: 600, marginTop: 62 }}>
            Hooks, formats and creative
          </div>
        </div>
        <div style={{ borderRadius: 28, background: '#242424', padding: 30 }}>
          <div style={{ ...smallCaps, color: palette.yellow }}>03 · Distribute</div>
          <div style={{ fontSize: 31, fontWeight: 600, marginTop: 62 }}>
            AI KOL and affiliate channels
          </div>
        </div>
        <div
          style={{ borderRadius: 28, background: palette.yellow, color: palette.ink, padding: 30 }}
        >
          <div style={smallCaps}>04 · Review</div>
          <div style={{ fontSize: 31, fontWeight: 650, marginTop: 62 }}>
            Learn from sales performance
          </div>
        </div>
      </div>
    </div>
    <div
      style={{
        position: 'absolute',
        left: 112,
        bottom: 76,
        fontSize: 20,
        color: 'rgba(255,255,255,0.52)',
      }}
    >
      A shared sales programme—not a guarantee of sales, revenue or GMV.
    </div>
    <Footer inverse />
  </div>
);

const GrowthCard = ({
  name,
  price,
  term,
  setup,
  body,
  recommended,
}: {
  name: string;
  price: string;
  term: string;
  setup: string;
  body: string;
  recommended?: boolean;
}) => (
  <div
    style={{
      position: 'relative',
      height: recommended ? 500 : 462,
      marginTop: recommended ? 0 : 38,
      borderRadius: 34,
      padding: 38,
      background: recommended ? palette.ink : palette.white,
      color: recommended ? palette.white : palette.ink,
      border: recommended ? 'none' : `1px solid ${palette.line}`,
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    {recommended ? (
      <div style={{ position: 'absolute', right: 22, top: 22 }}>
        <Pill tone="yellow">Recommended</Pill>
      </div>
    ) : null}
    <div style={{ ...smallCaps, opacity: 0.66 }}>{name}</div>
    <div style={{ fontSize: 78, fontWeight: 650, letterSpacing: '-0.06em', marginTop: 28 }}>
      {price}
    </div>
    <div style={{ fontSize: 23, opacity: 0.65, marginTop: 10 }}>per month · {term}</div>
    <div style={{ fontSize: 27, lineHeight: 1.25, marginTop: 44 }}>{body}</div>
    <div style={{ marginTop: 'auto', fontSize: 20, opacity: 0.58 }}>
      Setup scope priced separately · {setup}
    </div>
  </div>
);

const GrowthSystem: Page = () => (
  <div style={slide}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <SectionHead eyebrow="Managed growth">
        For brands that want the whole growth system
      </SectionHead>
      <Pill tone="yellow">{commercialModel.qualifier}</Pill>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.06fr 1fr', gap: 20, marginTop: 46 }}>
      <GrowthCard
        {...commercialModel.growthTiers.launch}
        body="A consistent content and channel foundation."
      />
      <GrowthCard
        {...commercialModel.growthTiers.growth}
        body="Content, campaigns, CRM and conversion tracking."
        recommended
      />
      <GrowthCard
        {...commercialModel.growthTiers.scale}
        body="A broader multi-channel growth operation."
      />
    </div>
    <Footer />
  </div>
);

const Feedback: Page = () => (
  <div style={{ ...slide, background: palette.lavenderLight }}>
    <SectionHead eyebrow="Pilot validation">
      Which model would create the most value for your business?
    </SectionHead>
    <div style={{ display: 'grid', gridTemplateColumns: '0.72fr 1.28fr', gap: 46, marginTop: 56 }}>
      <div>
        <div style={{ ...smallCaps, marginBottom: 18 }}>Choose an outcome</div>
        <div style={{ display: 'grid', gap: 12 }}>
          <Pill tone="light">More content · Create</Pill>
          <Pill tone="light">More reach · Distribute</Pill>
          <Pill tone="light">More sales learning · Sell</Pill>
          <Pill tone="light">Managed growth · Grow</Pill>
        </div>
        <div
          style={{
            marginTop: 48,
            fontSize: 54,
            lineHeight: 0.98,
            fontWeight: 650,
            letterSpacing: '-0.045em',
          }}
        >
          Help us shape
          <br />
          the pilot.
        </div>
      </div>
      <div style={{ display: 'grid', gap: 14 }}>
        <div
          style={{
            borderRadius: 26,
            background: palette.white,
            padding: '24px 30px',
            fontSize: 27,
            lineHeight: 1.22,
          }}
        >
          <strong style={{ marginRight: 14 }}>01</strong>
          {commercialModel.interviewQuestions[0]}
        </div>
        <div
          style={{
            borderRadius: 26,
            background: palette.white,
            padding: '24px 30px',
            fontSize: 27,
            lineHeight: 1.22,
          }}
        >
          <strong style={{ marginRight: 14 }}>02</strong>
          {commercialModel.interviewQuestions[1]}
        </div>
        <div
          style={{
            borderRadius: 26,
            background: palette.white,
            padding: '24px 30px',
            fontSize: 27,
            lineHeight: 1.22,
          }}
        >
          <strong style={{ marginRight: 14 }}>03</strong>
          {commercialModel.interviewQuestions[2]}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginTop: 10,
            fontSize: 20,
            color: palette.muted,
          }}
        >
          <span style={{ width: 14, height: 14, borderRadius: 99, background: palette.yellow }} />
          QR survey intentionally excluded until the final survey URL is supplied.
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

const PricingAppendix: Page = () => (
  <div style={slide}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <SectionHead eyebrow="Appendix 01">Create bundles + distribution account tiers</SectionHead>
      <Pill tone="yellow">{commercialModel.qualifier}</Pill>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', gap: 24, marginTop: 54 }}>
      <div
        style={{
          borderRadius: 32,
          background: palette.white,
          border: `1px solid ${palette.line}`,
          padding: 34,
        }}
      >
        <div style={{ ...smallCaps, marginBottom: 22 }}>Create bundles</div>
        <div style={{ display: 'grid', gap: 0 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              padding: '17px 0',
              borderTop: `1px solid ${palette.line}`,
              fontSize: 25,
            }}
          >
            <strong>{commercialModel.createBundles[0].volume}</strong>
            <span>{commercialModel.createBundles[0].total}</span>
            <span style={{ color: palette.muted }}>{commercialModel.createBundles[0].unit}</span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              padding: '17px 0',
              borderTop: `1px solid ${palette.line}`,
              fontSize: 25,
            }}
          >
            <strong>{commercialModel.createBundles[1].volume}</strong>
            <span>{commercialModel.createBundles[1].total}</span>
            <span style={{ color: palette.muted }}>{commercialModel.createBundles[1].unit}</span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              padding: '17px 0',
              borderTop: `1px solid ${palette.line}`,
              fontSize: 25,
            }}
          >
            <strong>{commercialModel.createBundles[2].volume}</strong>
            <span>{commercialModel.createBundles[2].total}</span>
            <span style={{ color: palette.muted }}>{commercialModel.createBundles[2].unit}</span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              padding: '17px 0',
              borderTop: `1px solid ${palette.line}`,
              fontSize: 25,
            }}
          >
            <strong>{commercialModel.createBundles[3].volume}</strong>
            <span>{commercialModel.createBundles[3].total}</span>
            <span style={{ color: palette.muted }}>{commercialModel.createBundles[3].unit}</span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              padding: '17px 0',
              borderTop: `1px solid ${palette.line}`,
              fontSize: 25,
            }}
          >
            <strong>{commercialModel.createBundles[4].volume}</strong>
            <span>{commercialModel.createBundles[4].total}</span>
            <span style={{ color: palette.muted }}>{commercialModel.createBundles[4].unit}</span>
          </div>
        </div>
      </div>
      <div style={{ borderRadius: 32, background: palette.lavender, padding: 34 }}>
        <div style={{ ...smallCaps, marginBottom: 22 }}>Distribution add-on</div>
        <div style={{ fontSize: 24, lineHeight: 1.3, color: '#4B4653', marginBottom: 22 }}>
          Create price + the selected AI KOL account tier.
        </div>
        <div style={{ display: 'grid', gap: 14 }}>
          <div
            style={{
              borderRadius: 20,
              background: 'rgba(255,255,255,0.68)',
              padding: '20px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 24,
            }}
          >
            <strong>{commercialModel.distributionTiers[0].account}</strong>
            <span>{commercialModel.distributionTiers[0].addOn}</span>
          </div>
          <div
            style={{
              borderRadius: 20,
              background: 'rgba(255,255,255,0.68)',
              padding: '20px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 24,
            }}
          >
            <strong>{commercialModel.distributionTiers[1].account}</strong>
            <span>{commercialModel.distributionTiers[1].addOn}</span>
          </div>
          <div
            style={{
              borderRadius: 20,
              background: 'rgba(255,255,255,0.68)',
              padding: '20px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 24,
            }}
          >
            <strong>{commercialModel.distributionTiers[2].account}</strong>
            <span>{commercialModel.distributionTiers[2].addOn}</span>
          </div>
        </div>
        <div style={{ fontSize: 19, lineHeight: 1.25, color: '#4B4653', marginTop: 24 }}>
          Final pricing depends on the account selected and agreed posting scope.
        </div>
      </div>
    </div>
    <Footer label="DigitalBee · Appendix" />
  </div>
);

const PartnerAppendix: Page = () => (
  <div style={slide}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <SectionHead eyebrow="Appendix 02">Commerce Partner scope + responsibilities</SectionHead>
      <Pill tone="yellow">{commercialModel.qualifier}</Pill>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '0.82fr 1.18fr', gap: 24, marginTop: 50 }}>
      <div style={{ borderRadius: 32, background: palette.yellow, padding: 34 }}>
        <div style={smallCaps}>Eligibility</div>
        <div
          style={{
            fontSize: 46,
            lineHeight: 1.04,
            fontWeight: 650,
            letterSpacing: '-0.035em',
            marginTop: 34,
          }}
        >
          Selected brands and products only
        </div>
        <div style={{ fontSize: 24, lineHeight: 1.35, marginTop: 34 }}>
          We assess category fit, margin, stock readiness, product evidence and offer clarity.
        </div>
        <div
          style={{
            borderTop: '1px solid rgba(0,0,0,0.18)',
            marginTop: 36,
            paddingTop: 26,
            fontSize: 25,
          }}
        >
          RM1,500+ / month
          <br />
          5%–25% commission
          <br />
          6-month term
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <div
          style={{
            borderRadius: 30,
            background: palette.white,
            border: `1px solid ${palette.line}`,
            padding: 32,
          }}
        >
          <div style={smallCaps}>DigitalBee</div>
          <div style={{ fontSize: 26, lineHeight: 1.45, marginTop: 26 }}>
            Product selection
            <br />
            Creative direction and testing
            <br />
            AI KOL distribution
            <br />
            Affiliate coordination
            <br />
            Performance review
          </div>
        </div>
        <div style={{ borderRadius: 30, background: palette.lavenderLight, padding: 32 }}>
          <div style={smallCaps}>Brand</div>
          <div style={{ fontSize: 26, lineHeight: 1.45, marginTop: 26 }}>
            Stock and fulfilment
            <br />
            Pricing and promotion
            <br />
            Claims and approvals
            <br />
            Customer support
            <br />
            Accurate product evidence
          </div>
        </div>
        <div
          style={{
            gridColumn: '1 / -1',
            borderRadius: 24,
            background: palette.ink,
            color: palette.white,
            padding: '22px 28px',
            fontSize: 23,
          }}
        >
          Commission, attribution rules and reporting cadence are agreed before launch. No sales
          guarantee.
        </div>
      </div>
    </div>
    <Footer label="DigitalBee · Appendix" />
  </div>
);

const TierColumn = ({
  name,
  price,
  term,
  setup,
  content,
  channels,
  system,
  highlighted,
}: {
  name: string;
  price: string;
  term: string;
  setup: string;
  content: string;
  channels: string;
  system: string;
  highlighted?: boolean;
}) => (
  <div
    style={{
      borderRadius: 30,
      background: highlighted ? palette.ink : palette.white,
      color: highlighted ? palette.white : palette.ink,
      border: highlighted ? 'none' : `1px solid ${palette.line}`,
      padding: 30,
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={smallCaps}>{name}</div>
      {highlighted ? (
        <span style={{ width: 14, height: 14, borderRadius: 99, background: palette.yellow }} />
      ) : null}
    </div>
    <div style={{ fontSize: 54, fontWeight: 650, letterSpacing: '-0.05em', marginTop: 22 }}>
      {price}
    </div>
    <div style={{ fontSize: 20, opacity: 0.62, marginTop: 8 }}>
      {term} · Setup {setup}
    </div>
    <div style={{ height: 1, background: 'currentColor', opacity: 0.14, margin: '24px 0' }} />
    <div style={{ fontSize: 22, lineHeight: 1.38 }}>
      <strong>Content</strong>
      <br />
      {content}
    </div>
    <div style={{ fontSize: 22, lineHeight: 1.38, marginTop: 18 }}>
      <strong>Channels</strong>
      <br />
      {channels}
    </div>
    <div style={{ fontSize: 22, lineHeight: 1.38, marginTop: 18 }}>
      <strong>System</strong>
      <br />
      {system}
    </div>
  </div>
);

const GrowthAppendix: Page = () => (
  <div style={{ ...slide, paddingTop: 72 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <SectionHead eyebrow="Appendix 03">Growth deliverables, terms + exclusions</SectionHead>
      <Pill tone="yellow">{commercialModel.qualifier}</Pill>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, marginTop: 42 }}>
      <TierColumn
        {...commercialModel.growthTiers.launch}
        content="4 UGC · 8 static"
        channels="1–2 platforms"
        system="Basic WhatsApp AI · template landing · basic analytics"
      />
      <TierColumn
        {...commercialModel.growthTiers.growth}
        content="6 UGC · 8–12 static"
        channels="2–3 platforms · monthly campaign"
        system="WhatsApp AI · basic CRM · one landing · conversion tracking"
        highlighted
      />
      <TierColumn
        {...commercialModel.growthTiers.scale}
        content="10–12 UGC · 12–16 static"
        channels="3–4 platforms · advanced strategy"
        system="CRM segmentation · multiple journeys · advanced automation and reporting"
      />
    </div>
    <div style={{ fontSize: 19, color: palette.muted, marginTop: 20 }}>
      Media spend, platform fees, e-commerce operations and custom integrations are excluded unless
      explicitly scoped. Setup fees are separate.
    </div>
    <Footer label="DigitalBee · Appendix" />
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
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    keyframes: [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

export const notes: (string | undefined)[] = [
  'Purpose: establish that this is a private validation conversation. Talking point: DigitalBee combines believable AI-generated creator content with a system that can extend into distribution and sales support. Feedback cue: ask what the owner expects an AI UGC platform to do.',
  'Purpose: establish the commercial shift toward native short-form video. Talking point: Meta’s global analysis of 15 Reels-only split tests found that native 9:16 Reels ads with sound delivered a 34.5% lower cost per result than image ads; this is a study result, not a universal guarantee. Source: https://www.facebook.com/business/ads/facebook-instagram-reels-ads. Feedback cue: ask, “Are short-form videos already producing better results for your business?”',
  'Purpose: show why creator-led storytelling matters across the buying journey. Talking point: a TikTok and Dentsu Nordic study found that creator-led storytelling UGC delivered 70% higher ROI than tactical UGC; the result is specific to that study context. Source: https://ads.tiktok.com/business/en-US/blog/tiktok-dentsu-from-storytelling-to-sales-nordics. Feedback cue: ask, “What currently stops you from testing more creative angles—ideas, cost, talent, or turnaround time?”',
  'Purpose: frame the problem in the owner’s language. Talking point: the cost is not only a video—it is the repeated reset of production, people and momentum. Feedback cue: ask which of the four problems feels most expensive today.',
  'Purpose: make the product easy to understand. Talking point: one product brief becomes a connected campaign workflow rather than six separate vendors or tools. Feedback cue: ask which stage currently creates the biggest bottleneck.',
  'Purpose: demonstrate operational reality. Talking point: the current platform tracks product, AI KOL, script, A-roll, B-roll and export inside one project. Feedback cue: ask which stage the owner would still want human approval over.',
  'Purpose: show creator range while being transparent. Talking point: these are AI-generated identities that can be reused consistently or developed privately for a brand. Feedback cue: ask what would build trust in an AI creator identity.',
  'Purpose: prove the system produces real media and supports posting. Talking point: the examples are generated campaign assets with static fallbacks; posting workflows have been used for Instagram and TikTok, with YouTube supported. Feedback cue: ask whether content or distribution creates more immediate value.',
  'Purpose: teach the four commercial models. Talking point: responsibility increases from content, to audience access, to shared sales work, to a managed growth system. Feedback cue: ask the owner to repeat the difference in their own words.',
  'Purpose: make the low-commitment entry clear. Talking point: Create buys the asset; Distribute adds publishing through a selected AI KOL account, so the account tier affects price. Feedback cue: ask whether the owner would first test content alone or content plus reach.',
  'Purpose: test appetite for risk sharing. Talking point: selected products enter a six-month programme where DigitalBee tests creative and distribution while commission aligns incentives. Feedback cue: ask what evidence and attribution rules would be required before sharing commission.',
  'Purpose: test the managed-service ladder. Talking point: Launch establishes the foundation, Growth adds the most useful operating system, and Scale broadens it. Setup scope is separate. Feedback cue: ask whether RM6,000 feels credible, high or suspiciously low for the stated scope.',
  'Purpose: end with learning rather than pressure. Talking point: choose the outcome first, then the model. Feedback cue: ask all three questions and record the exact words used. The QR survey is excluded until a real URL is supplied.',
  'Purpose: answer detailed pricing questions without slowing the main story. Talking point: volume lowers the Create unit price; Distribution then adds the chosen account tier. Feedback cue: note the bundle size and account tier that feel easiest to test.',
  'Purpose: make the Commerce Partner boundaries explicit. Talking point: DigitalBee owns creative and distribution work; the brand owns stock, fulfilment, pricing and product claims. Feedback cue: ask which responsibility or eligibility condition creates friction.',
  'Purpose: clarify Growth deliverables and exclusions. Talking point: the RM6k tier is recommended because it connects content, campaigns, CRM and conversion tracking without the operational complexity of Scale. Feedback cue: ask what deliverable is missing, unnecessary or misunderstood.',
];

export const meta: SlideMeta = {
  title: 'DigitalBee AI UGC · Business-Model Validation',
  createdAt: '2026-08-20T16:28:17.695Z',
};

export default [
  Cover,
  ReelsShift,
  UgcOpportunity,
  Problems,
  Transformation,
  Workflow,
  CreatorLibrary,
  ContentDistribution,
  OfferLadder,
  CreateDistribute,
  CommercePartner,
  GrowthSystem,
  Feedback,
  PricingAppendix,
  PartnerAppendix,
  GrowthAppendix,
] satisfies Page[];
