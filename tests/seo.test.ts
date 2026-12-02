import test from 'node:test';
import assert from 'node:assert/strict';
import { getCanonicalUrl, resolveOgImageUrl } from '../src/utils/seo';

test('SEO: 规范链接使用站点 origin 与当前 pathname', () => {
	const url = new URL('https://example.com/blog/posts/hello?from=wechat#top');
	assert.equal(
		getCanonicalUrl(url, new URL('https://example.com')),
		'https://example.com/blog/posts/hello'
	);
	assert.equal(getCanonicalUrl(url), url.toString());
});

test('SEO: 分享图支持完整链接与协议相对链接', () => {
	const url = new URL('https://example.com/posts/hello');
	assert.equal(
		resolveOgImageUrl('https://cdn.example.com/cover.png', url, new URL('https://example.com')),
		'https://cdn.example.com/cover.png'
	);
	assert.equal(
		resolveOgImageUrl('//cdn.example.com/cover.png', url, new URL('https://example.com')),
		'https://cdn.example.com/cover.png'
	);
});

test('SEO: 站内分享图自动补上部署 base', () => {
	const url = new URL('https://example.com/blog/posts/hello');
	const site = new URL('https://example.com');
	assert.equal(
		resolveOgImageUrl('/og-image.png', url, site, '/blog/'),
		'https://example.com/blog/og-image.png'
	);
	assert.equal(
		resolveOgImageUrl('og-image.png', url, site, '/blog/'),
		'https://example.com/blog/og-image.png'
	);
	assert.equal(
		resolveOgImageUrl('/og-image.png', url, site, '/'),
		'https://example.com/og-image.png'
	);
	assert.equal(resolveOgImageUrl('', url, site, '/blog/'), '');
});
