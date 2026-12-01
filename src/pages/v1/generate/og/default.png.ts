import { Resvg, type ResvgRenderOptions } from '@resvg/resvg-js';
import type { APIRoute } from 'astro';
import satori from 'satori';
import { html as toReactElement } from 'satori-html';

const fontFile = await fetch(
  'https://og-playground.vercel.app/inter-latin-ext-700-normal.woff',
);

const fontData: ArrayBuffer = await fontFile.arrayBuffer();

const height = 630;
const width = 1200;

export const GET: APIRoute = async () => {
  const link = 'https://www.italiapersonalfinance.it';
  const html = toReactElement(`
  <div style="background-color: white; display: flex; flex-direction: column; height: 100%; padding: 3rem; width: 100%; box-sizing: border-box">
    <div style="display:flex; height: 100%; width: 100%; background-color: white; border: 6px solid black; border-radius: 0.5rem; padding: 2rem; box-sizing: border-box; filter: drop-shadow(6px 6px 0 rgb(0 0 0 / 1));">
      <div style="display: flex; flex-direction: column; justify-content: space-between; width: 100%">
        <div style="display: flex; flex-direction: column; gap: 1.75rem;">  
          <p style="font-size: 48px; margin: 0;">Italia Personal Finance</p>
          <p style="font-size: 38px; margin: 0;">Wiki della community italiana di Italia Personal Finance su Reddit.</p>
          <p style="font-size: 38px; margin: 0;">Informazioni e link utili per districarsi nel mondo degli investimenti e della personal finance Italiana</p>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; padding-top: -2rem;">
          <p style="font-size: 32px">${link}</p>
          <img src="https://www.italiapersonalfinance.it/ipf.jpg" style="width: 200px; height: 200px; border: 3px solid black; border-radius: 0.5rem;" />
        </div>
      </div>
    </div>
  </div>
  `);

  // satori-html returns a VNode: satori renders it, but its type is not a ReactNode
  const svg = await satori(html as unknown as Parameters<typeof satori>[0], {
    fonts: [
      {
        name: 'Inter Latin',
        data: fontData,
        style: 'normal',
      },
    ],

    height,
    width,
  });

  const opts: ResvgRenderOptions = {
    fitTo: {
      mode: 'width',
      value: width,
    },
  };
  const resvg = new Resvg(svg, opts);
  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();
  const pngBytes = Uint8Array.from(pngBuffer);

  return new Response(pngBytes, {
    headers: {
      'content-type': 'image/png',
    },
  });
};
