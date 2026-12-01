// archiveExtras.ts — 자료실 게시글 상세의 '읽기 쉬운 층'(12-01, 시안: 통합돌봄 1건)
//
// '요약 먼저, 원문은 근거' 원칙의 상세 화면 확장: 핵심어 강조 요약 · 핵심 숫자 띠 · (선택) 개념 일러스트.
// 게시글 1개 = 보고서 1편이 되지 않도록 요약 2~3문장 + 숫자 3개로 제한한다(사용자 동의).
// 키 = 원문 URL(정규화). DB id는 Postgres를 새로 만들면 바뀌므로 쓰지 않는다.
// 숫자는 원문 문장 그대로만 쓴다. 단서가 필요한 숫자는 desc에 함께 적는다.
//
// 요약 강조 표기: [[…]] = 청록(갖춰진 것·대응), {{…}} = 주황(부족·격차)

export type FigureIcon = 'map' | 'alert' | 'clinic';

export interface KeyFigure {
  icon: FigureIcon;
  value: string;
  label: string;
  desc?: string;
  tone?: 'teal' | 'amber';
}

export interface ArchiveExtra {
  richSummary?: string;
  figures?: KeyFigure[];
  figuresSource?: string;
  image?: { src: string; alt: string; width: number; height: number };
}

export const ARCHIVE_EXTRAS: Record<string, ArchiveExtra> = {
  // 보건복지부 2026.10.13 「지역사회 통합돌봄 실태조사」 — 수치 대조: 보도자료 본문(12-01, 사용자 최종 검수 대상)
  'www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1492210&tag=&npage=1': {
    richSummary:
      '전국 [[229개 시군구]]의 노인·장애인 돌봄 수요와 [[16개 주요 서비스]]의 공급·접근성을 처음으로 함께 분석한 「지역사회 통합돌봄 실태조사」 결과다. 방문요양 같은 일상 돌봄은 기반이 비교적 갖춰졌지만, {{방문진료·재택의료 같은 방문형 보건의료}}는 공급이 낮고 특히 {{인구감소지역}}에서 격차가 컸다.',
    figures: [
      { icon: 'map', value: '229개', label: '시군구 전수 분석', desc: '노인·장애인 돌봄 수요와 16개 서비스의 공급·접근성을 같은 기준으로 비교', tone: 'teal' },
      { icon: 'alert', value: '59곳', label: '수요는 많고 공급은 적은 시군구', desc: '그중 40곳(67.8%)이 인구감소지역', tone: 'amber' },
      {
        icon: 'clinic',
        value: '10.7%',
        label: '인구감소지역 방문진료 충족률',
        desc: '일반지역 25.5%. 충족률은 현재 서비스 미흡이 아니라 재원을 집중할 우선순위를 뜻하는 지표',
        tone: 'amber',
      },
    ],
    figuresSource: '보건복지부 보도자료(2026.10.13) 본문 수치',
    image: {
      src: '/archive/integrated-care-survey.webp',
      alt: '지역 지도 위에 마을·병원·돌봄 인력이 점선으로 이어진 개념 일러스트',
      width: 908,
      height: 639,
    },
  },
};
