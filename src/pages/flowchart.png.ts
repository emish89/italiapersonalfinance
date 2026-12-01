import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import percorso from '../data/percorso.json';

// Static image of the /percorso path, for Reddit posts and sharing.
// Generated at build time from the same data as the page.

interface Step {
  text: string;
  optional?: boolean;
  milestone?: boolean;
  links?: { label: string; url: string }[];
}

type Style = Record<string, string | number>;
interface Node {
  type: string;
  props: Record<string, unknown> & { style?: Style };
}

const h = (
  type: string,
  style: Style,
  ...children: (Node | string)[]
): Node => ({
  type,
  props: {
    style: { boxSizing: 'border-box', ...style },
    children: children.length === 1 ? children[0] : children,
  },
});

const font = (file: string) =>
  fs.readFileSync(path.join(process.cwd(), 'public', 'fonts', file));

const svgImage = (svg: string, width: number, height: number): Node => ({
  type: 'img',
  props: {
    src: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    width,
    height,
  },
});

const arrowDown = svgImage(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="34" viewBox="0 0 24 34"><path d="M12 0v28M3 20l9 10 9-10" stroke="#000" stroke-width="4" fill="none"/></svg>',
  24,
  34,
);
const arrowRight = svgImage(
  '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="24" viewBox="0 0 34 24"><path d="M0 12h28M20 3l10 9-10 9" stroke="#000" stroke-width="4" fill="none"/></svg>',
  34,
  24,
);

// **bold** segments become bold spans, the rest stays plain text
const richText = (text: string, style: Style): Node =>
  h(
    'div',
    { display: 'block', ...style },
    ...text
      .split(/(\*\*.+?\*\*)/)
      .filter(Boolean)
      .map((part) =>
        part.startsWith('**')
          ? h('span', { fontWeight: 700 }, part.slice(2, -2))
          : h('span', {}, part),
      ),
  );

const WIDTH = 2400;
const PADDING = 60;
const GAP = 36;
const COLUMN = (WIDTH - PADDING * 2 - GAP * 4) / 5;
const shadow = '5px 5px 0 0 #000';

const stepCard = (step: Step, color: string): Node => {
  const children: Node[] = [
    richText(step.text, {
      fontSize: step.milestone ? 22 : 21,
      lineHeight: 1.4,
    }),
  ];
  if (step.links?.length) {
    children.push(
      h(
        'div',
        { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 },
        ...step.links.map((link) =>
          h(
            'div',
            {
              display: 'flex',
              fontFamily: 'Sanchez',
              fontSize: 17,
              padding: '2px 10px',
              background: '#fff',
              border: '2px solid #000',
              boxShadow: '2px 2px 0 0 #000',
            },
            `Leggi: ${link.label}`,
          ),
        ),
      ),
    );
  }
  if (step.optional) {
    children.push(
      h(
        'div',
        {
          display: 'flex',
          position: 'absolute',
          top: -16,
          right: 16,
          padding: '0 10px',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: 1,
          background: color,
          border: '2px solid #000',
          borderRadius: 4,
        },
        'OPZIONALE',
      ),
    );
  }
  return h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      width: '100%',
      padding: '18px 20px',
      background: step.milestone ? color : step.optional ? '#fafafa' : '#fff',
      border: `3px ${step.optional ? 'dashed' : 'solid'} #000`,
      borderRadius: 10,
      boxShadow: shadow,
    },
    ...children,
  );
};

const levelColumn = (
  level: (typeof percorso.levels)[number],
  index: number,
): Node => {
  const steps = level.steps as Step[];
  const items: Node[] = [];
  steps.forEach((step, stepIndex) => {
    if (stepIndex > 0) items.push(arrowDown);
    items.push(stepCard(step, level.color));
  });

  return h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width: COLUMN,
      gap: 10,
    },
    h(
      'div',
      {
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        width: '100%',
        height: 124,
        padding: '18px 20px',
        marginBottom: 14,
        background: level.color,
        border: '3px solid #000',
        borderRadius: 10,
        boxShadow: shadow,
      },
      h(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          width: 64,
          height: 64,
          fontFamily: 'Righteous',
          fontSize: 38,
          background: '#fff',
          border: '3px solid #000',
          borderRadius: 999,
        },
        String(index),
      ),
      h(
        'div',
        { display: 'flex', flexDirection: 'column' },
        h(
          'div',
          {
            display: 'flex',
            fontFamily: 'DM Serif',
            fontSize: 36,
            lineHeight: 1.1,
          },
          level.title,
        ),
        h('div', { display: 'flex', fontSize: 19 }, level.tagline),
      ),
    ),
    ...items,
  );
};

const columnsWithArrows: Node[] = [];
percorso.levels.forEach((level, index) => {
  if (index > 0) {
    columnsWithArrows.push(
      h(
        'div',
        {
          display: 'flex',
          width: 0,
          marginTop: 38,
          justifyContent: 'center',
        },
        h('div', { display: 'flex', flexShrink: 0 }, arrowRight),
      ),
    );
  }
  columnsWithArrows.push(levelColumn(level, index));
});

const image = h(
  'div',
  {
    display: 'flex',
    flexDirection: 'column',
    width: WIDTH,
    padding: PADDING,
    background: '#fbcfe8',
    fontFamily: 'Poppins',
    color: '#000',
  },
  h(
    'div',
    {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginBottom: 48,
    },
    h(
      'div',
      { display: 'flex', flexDirection: 'column', gap: 8 },
      h(
        'div',
        {
          display: 'flex',
          fontFamily: 'DM Serif',
          fontSize: 104,
          lineHeight: 1,
        },
        'Da dove inizio?',
      ),
      h(
        'div',
        { display: 'flex', fontFamily: 'Outfit', fontSize: 34 },
        'Il percorso di Italia Personal Finance, dalla gestione delle spese agli investimenti di lungo periodo',
      ),
    ),
    h(
      'div',
      {
        display: 'flex',
        fontFamily: 'Sanchez',
        fontSize: 26,
        padding: '8px 20px',
        background: '#facc15',
        border: '3px solid #000',
        borderRadius: 999,
        boxShadow: '3px 3px 0 0 #000',
      },
      'r/ItaliaPersonalFinance',
    ),
  ),
  h(
    'div',
    { display: 'flex', alignItems: 'flex-start', gap: GAP / 2 },
    ...columnsWithArrows,
  ),
  h(
    'div',
    {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 56,
      padding: '22px 28px',
      background: '#000',
      color: '#fff',
      borderRadius: 10,
    },
    richText(
      'Versione interattiva, con i link agli articoli e la checklist: **italiapersonalfinance.it/percorso**',
      { fontSize: 26 },
    ),
    h(
      'div',
      { display: 'flex', fontSize: 20 },
      'Indicazioni generali della community, non consulenza finanziaria',
    ),
  ),
);

export const GET = async () => {
  const svg = await satori(image as unknown as Parameters<typeof satori>[0], {
    width: WIDTH,
    fonts: [
      { name: 'Poppins', data: font('Poppins-Regular.ttf'), weight: 400 },
      { name: 'Poppins', data: font('Poppins-Bold.ttf'), weight: 700 },
      { name: 'DM Serif', data: font('dm-serif.ttf'), weight: 400 },
      { name: 'Outfit', data: font('outfit.ttf'), weight: 400 },
      { name: 'Righteous', data: font('righteous.ttf'), weight: 400 },
      { name: 'Sanchez', data: font('sanchez.ttf'), weight: 400 },
    ],
  });
  const png = new Resvg(svg).render().asPng();
  return new Response(new Uint8Array(png), {
    headers: { 'content-type': 'image/png' },
  });
};
