import { siteConfig } from '../site.config';

/**
 * 生成当前页面的规范链接（绝对 URL）。
 * Astro.site 只包含站点 origin，pathname 已包含部署 base，因此直接拼接即可。
 */
export function getCanonicalUrl(url: URL, site?: URL): string {
	if (!site) return url.toString();
	return new URL(url.pathname, site).toString();
}

/**
 * 把配置里的分享图地址解析为绝对 URL。
 * 支持完整 http(s) 链接、协议相对链接和站内相对路径（自动补上部署 base）。
 */
export function resolveOgImageUrl(raw: string, url: URL, site?: URL, base = '/'): string {
	const value = String(raw ?? '').trim();
	if (!value) return '';
	if (/^https?:\/\//i.test(value)) return value;
	if (value.startsWith('//')) return `https:${value}`;

	const origin = (site ?? new URL(url.origin)).toString();
	const path = value.startsWith('/') ? value : `/${value}`;
	const normalizedBase = base.endsWith('/') ? base : `${base}/`;
	const withBasePath =
		normalizedBase === '/' ? path : `${normalizedBase.replace(/\/+$/, '')}${path}`;
	return new URL(withBasePath, origin).toString();
}

export function getOgImageUrl(url: URL, site?: URL, base = '/'): string {
	return resolveOgImageUrl(siteConfig.ogImage, url, site, base);
}
