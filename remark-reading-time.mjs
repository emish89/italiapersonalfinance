import { toString as mdastToString } from 'mdast-util-to-string';
import getReadingTime from 'reading-time';

export function remarkReadingTime() {
  return (tree, vfile) => {
    const textOnPage = mdastToString(tree);
    const readingTime = getReadingTime(textOnPage);

    // Add `minutesRead` to frontmatter (via VFile)
    if (!vfile.data.astro) vfile.data.astro = {};
    if (!vfile.data.astro.frontmatter) vfile.data.astro.frontmatter = {};
    vfile.data.astro.frontmatter.minutesRead = readingTime.minutes;
  };
}
