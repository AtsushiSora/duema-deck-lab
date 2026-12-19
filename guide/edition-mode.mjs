// Keep the crawlable release isolated from both the ad-free build and local ad preview.
export const preview = process.argv.includes('--ads');
export const affiliate = process.argv.includes('--affiliate');
if (affiliate && (preview || process.env.GUIDE_RAKUTEN)) {
  throw Error('広告の本番ビルドにプレビュー用の設定を使用できません');
}
export const adsPath = preview || affiliate
  ? process.env.GUIDE_RAKUTEN || new URL('images.private.json', import.meta.url)
  : null;
export const outputDir = affiliate ? '../tmp/launch/guide-affiliate/public' : preview ? 'preview' : 'public';
