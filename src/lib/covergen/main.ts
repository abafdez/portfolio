// The picker page: the site's own fonts, tokens, themes and global CSS, so a cover looks
// as it will on the site, and the page itself.
import '@fontsource-variable/fira-code';
import '#lib/styles/tokens.css';
import '#lib/styles/global.css';
import { mount } from 'svelte';
import Covergen from './Covergen.svelte';

import.meta.glob('/src/lib/styles/themes/*.css', { eager: true });

mount(Covergen, { target: document.body });
