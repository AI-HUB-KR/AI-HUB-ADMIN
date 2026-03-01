import { defineConfig } from 'vitepress';

export default defineConfig({
  lang: 'ko-KR',
  title: 'AI-HUB Admin Docs',
  description: 'AI-HUB Admin 서비스 이용약관 및 QnA',
  head: [['link', { rel: 'icon', type: 'image/png', href: '/ai_hub_icon-2.png' }]],
  lastUpdated: true,
  themeConfig: {
    logo: {
      src: '/ai_hub_icon-2.png',
      alt: 'AI-HUB',
    },
    nav: [
      { text: '홈', link: '/' },
      { text: '서비스 이용약관', link: '/terms/' },
      { text: 'QnA', link: '/qna/' },
    ],
    sidebar: [
      {
        text: '문서',
        items: [
          { text: '서비스 이용약관', link: '/terms/' },
          { text: 'QnA', link: '/qna/' },
        ],
      },
    ],
    outline: {
      level: [2, 3],
      label: '이 페이지에서',
    },
    docFooter: {
      prev: '이전 문서',
      next: '다음 문서',
    },
    lastUpdatedText: '최종 수정일',
  },
});
