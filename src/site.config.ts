export const siteConfig = {
	title: 'XQZ的小屋',
	description: '一个小小的个人博客',
	author: 'aleph blanc',
	// Open Graph / 微信朋友圈分享图。可运行 `npm run og:image` 一键替换。
	ogImage: 'https://images.cnblogs.com/cnblogs_com/codingxu/2544596/o_261202084748_Aleph.png',
	rewardImagePath: '/reward.png',
	nav: [
		{ href: '/', label: '首页' },
		{ href: '/posts', label: '文章' },
		{ href: '/categories', label: '分类' },
		{ href: '/search', label: '搜索' },
		{ href: '/about', label: '关于' },
	],
} as const;
