// @ts-check
import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';

// https://astro.build/config
const [repoOwner, repoName] = process.env.GITHUB_REPOSITORY?.split('/') ?? [];
const isUserPagesRepo = Boolean(repoName && /\.github\.io$/i.test(repoName));
const base =
	process.env.ASTRO_BASE ??
	(repoName && !isUserPagesRepo ? `/${repoName}` : '');

let site = 'http://localhost:4321';
if (process.env.SITE_URL) {
	try {
		site = new URL(process.env.SITE_URL).origin;
	} catch {}
} else if (repoOwner) {
	site = `https://${repoOwner}.github.io`;
}

// 单色代码高亮：只使用黑、白、灰，避免语法高亮重新引入彩色。
/** @type {import('@shikijs/types').ThemeRegistration} */
const monochromeCodeTheme = {
	name: 'monochrome',
	type: 'dark',
	colors: {
		'editor.background': '#1c1c1c',
		'editor.foreground': '#f2f2f2',
	},
	tokenColors: [
		{ settings: { foreground: '#f2f2f2' } },
		{
			scope: ['comment', 'punctuation.definition.comment'],
			settings: { foreground: '#7a7a7a', fontStyle: 'italic' },
		},
		{
			scope: ['keyword', 'storage.type', 'storage.modifier', 'keyword.control'],
			settings: { foreground: '#ffffff', fontStyle: 'bold' },
		},
		{
			scope: ['string', 'string.quoted', 'constant.other.symbol'],
			settings: { foreground: '#bdbdbd' },
		},
		{
			scope: ['constant.numeric', 'constant.language', 'support.constant'],
			settings: { foreground: '#a3a3a3' },
		},
		{
			scope: ['entity.name.function', 'support.function', 'meta.function-call'],
			settings: { foreground: '#e8e8e8' },
		},
		{
			scope: ['variable', 'variable.other', 'entity.name.variable'],
			settings: { foreground: '#d4d4d4' },
		},
		{
			scope: ['entity.name.type', 'support.type', 'support.class'],
			settings: { foreground: '#cfcfcf' },
		},
		{
			scope: ['punctuation', 'meta.brace', 'keyword.operator'],
			settings: { foreground: '#9a9a9a' },
		},
	],
};

export default defineConfig({
	site,
	base,
	markdown: {
		remarkPlugins: [remarkMath],
		rehypePlugins: [
			rehypeSlug,
			[
				rehypeAutolinkHeadings,
				{
					behavior: 'append',
					properties: { className: ['heading-anchor'] },
				},
			],
			rehypeKatex,
		],
		shikiConfig: {
			theme: monochromeCodeTheme,
		},
	},
});
