#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configPath = path.join(projectRoot, 'src', 'site.config.ts');
const OG_FIELD = /(ogImage\s*:\s*)(['"])([^'"]*)\2/;

function printUsage() {
	console.log(`用法：
  npm run og:image -- https://example.com/cover.png
  npm run og:image                 # 交互式输入链接

说明：
  脚本会把链接写入 src/site.config.ts 的 ogImage 字段，
  所有页面的 og:image / twitter:image 会自动使用这个链接。`);
}

function normalizeImageUrl(input) {
	const raw = String(input ?? '').trim();
	if (!raw) return '';
	const candidate = raw.startsWith('//') ? `https:${raw}` : raw;
	let parsed;
	try {
		parsed = new URL(candidate);
	} catch {
		throw new Error('链接格式不正确，请填写完整的 http(s) 图片地址。');
	}
	if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
		throw new Error('仅支持 http:// 或 https:// 图片链接。');
	}
	return parsed.toString();
}

async function readNewUrlFromArgv() {
	const args = process.argv.slice(2);
	if (args.includes('--help') || args.includes('-h')) {
		printUsage();
		process.exit(0);
	}
	const inline = args.find((arg) => arg.startsWith('--url='));
	if (inline) return inline.slice('--url='.length);
	return args.find((arg) => !arg.startsWith('-')) ?? '';
}

async function promptForUrl(current) {
	if (!process.stdin.isTTY) {
		printUsage();
		throw new Error('当前环境不支持交互输入，请直接在命令后附带图片链接。');
	}
	const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
	try {
		console.log(`当前分享图：${current || '（未设置）'}`);
		return await rl.question('请输入新的 Open Graph 分享图链接（直接回车取消）：');
	} finally {
		rl.close();
	}
}

async function main() {
	let file;
	try {
		file = await fs.readFile(configPath, 'utf8');
	} catch {
		throw new Error(`未找到配置文件：${configPath}`);
	}

	const match = file.match(OG_FIELD);
	if (!match) {
		throw new Error('未在 src/site.config.ts 中找到 ogImage 字段，请先手动添加。');
	}
	const current = match[3];

	const input = (await readNewUrlFromArgv()) || (await promptForUrl(current));
	if (!String(input ?? '').trim()) {
		console.log('已取消，未做任何修改。');
		return;
	}

	const next = normalizeImageUrl(input);
	if (next === current) {
		console.log(`链接未变化，仍然是：${current}`);
		return;
	}

	const updated = file.replace(OG_FIELD, (_whole, prefix, quote) => {
		const escaped = next.replace(/\\/g, '\\\\').replaceAll(quote, `\\${quote}`);
		return `${prefix}${quote}${escaped}${quote}`;
	});
	await fs.writeFile(configPath, updated, 'utf8');

	console.log(`已更新分享图链接：
  旧：${current || '（空）'}
  新：${next}

下一步：
  1. 运行 npm run build 检查构建；
  2. 提交并推送后等待 GitHub Actions 部署生效；
  3. 微信朋友圈可能缓存旧的分享卡片，必要时更换链接或等待缓存刷新。`);

	if (!/\.(png|jpe?g|webp|gif|bmp|avif)(\?.*)?$/i.test(next)) {
		console.log('\n提示：该链接没有常见的图片扩展名，请确认它能直接返回图片内容（微信对 jpg/png 支持最好）。');
	}
}

main().catch((error) => {
	console.error(`[set-og-image] ${error.message}`);
	process.exitCode = 1;
});
