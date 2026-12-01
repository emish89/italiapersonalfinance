import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const BASE_DIR = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(BASE_DIR, 'public', 'ipf-wiki-knowledge-base.md');
const EXTENSIONS = ['.md', '.mdx'];
const PERCORSO_FILE = path.join(BASE_DIR, 'src', 'data', 'percorso.json');
const EXCLUDE_DIRS = [
  'node_modules',
  '.git',
  'dist',
  '.astro',
  '.github',
  '.vscode',
];
const EXCLUDE_FILES = [
  'CODE_OF_CONDUCT.md',
  'SECURITY.md',
  'CONTRIBUTING.md',
  'README.md',
  'old-wiki.mdx',
  'ipf-wiki-knowledge-base.md',
];

function getFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (!EXCLUDE_DIRS.includes(file)) {
        getFiles(filePath, fileList);
      }
    } else {
      if (
        EXTENSIONS.includes(path.extname(file)) &&
        !EXCLUDE_FILES.includes(file)
      ) {
        fileList.push(filePath);
      }
    }
  });
  return fileList;
}

// The step-by-step path shown at /percorso, as Markdown for the knowledge base
function percorsoToMarkdown() {
  const { levels } = JSON.parse(fs.readFileSync(PERCORSO_FILE, 'utf8'));
  let markdown =
    '# Da dove inizio? Il percorso IPF\n\n' +
    'Pagina: https://www.italiapersonalfinance.it/percorso\n';
  levels.forEach((level, index) => {
    markdown += `\n## Livello ${index} - ${level.title}: ${level.tagline}\n\n`;
    for (const step of level.steps) {
      const prefix = step.milestone
        ? 'Traguardo: '
        : step.optional
          ? '(Opzionale) '
          : '';
      const links = (step.links ?? [])
        .map((link) => `[${link.label}](${link.url})`)
        .join(', ');
      markdown += `- ${prefix}${step.text}${links ? ` Approfondisci: ${links}` : ''}\n`;
    }
  });
  return markdown;
}

function mergeFiles() {
  console.log('Searching for files...');
  const allFiles = getFiles(BASE_DIR);
  console.log(`Found ${allFiles.length} files.`);

  // Ordina i file: new-wiki.mdx come indice principale (primo posto), il resto in ordine alfabetico
  allFiles.sort((a, b) => {
    if (a.endsWith('new-wiki.mdx')) return -1;
    if (b.endsWith('new-wiki.mdx')) return 1;
    return a.localeCompare(b);
  });

  let content = '# Italia Personal Finance - Full Content\n\n';
  content += `Generated on: ${new Date().toISOString()}\n\n`;

  allFiles.forEach((file) => {
    const relativePath = path.relative(BASE_DIR, file);
    console.log(`Processing: ${relativePath}`);

    const fileContent = fs.readFileSync(file, 'utf8');

    content += `\n\n--- FILE: ${relativePath} ---\n\n`;

    content += fileContent;
  });

  content += `\n\n--- FILE: ${path.relative(BASE_DIR, PERCORSO_FILE)} ---\n\n`;
  content += percorsoToMarkdown();

  fs.writeFileSync(OUTPUT_FILE, content);
  console.log(`\nSuccessfully merged into: ${OUTPUT_FILE}`);
}

mergeFiles();
