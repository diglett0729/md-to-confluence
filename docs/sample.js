window.mdSample = [
  {
    path: "images/점검화면.svg",
    text: '<svg xmlns="http://www.w3.org/2000/svg" width="550" height="148" viewBox="0 0 550 148" role="img" aria-label="예시 설비 EQ-017 점검 결과">\n<rect width="550" height="148" rx="12" fill="#f1f7f4"/><path d="M0 42h550" stroke="#c5d6ce"/>\n<g font-family="sans-serif" fill="#234a3e"><text x="20" y="29" font-size="17">Equipment inspection</text><text x="20" y="90" font-size="30" font-weight="bold">EQ-017</text><text x="21" y="122" font-size="15">A-102 / Daily check</text></g>\n<rect x="408" y="69" width="118" height="40" rx="20" fill="#c7e6d4"/><text x="434" y="95" fill="#234a3e" font-family="sans-serif" font-size="17">Complete</text></svg>\n',
  },
  {
    path: "operations/절차.md",
    text: '# 점검 절차\n\n[[개요|개요로 돌아가기]]\n\n## 현장 점검\n\n설비 식별번호를 확인한 뒤 점검 결과를 선택합니다.\n\n![[점검화면.svg|480]]\n\n## 기록 예시\n\n아래 한 줄은 가로로 스크롤할 수 있습니다.\n\n```json\n{"equipment":"EQ-017","inspection":"daily","location":"A-102","operator":"sample","checkpoints":["identification","operating_status","inspection_result","attachments"],"result":"complete"}\n```\n\n### 참고\n\n점검 결과의 보존 기준은 작업 지침을 따릅니다.[^note]\n\n[^note]: 이 문서는 변환 기능 확인용 예시입니다.\n',
  },
  {
    path: "개요.md",
    text: '# 설비 점검 가이드\n\n점검을 시작할 때는 [[절차#현장 점검|현장 점검 절차]]를 열고, 작업을 마친 뒤 아래 체크리스트를 확인합니다.\n\n## 점검 흐름\n\n```mermaid\nflowchart LR\n  A["설비 선택"] --> B["현장 점검"]\n  B --> C{"이상 발견?"}\n  C -->|예| D["조치 기록"]\n  C -->|아니오| E["점검 완료"]\n  D --> E\n```\n\n## 완료 체크리스트\n\n- [x] 점검 대상과 위치 확인\n- [ ] 결과와 사진 등록\n\n| 구분 | 확인 내용 |\n| --- | --- |\n| 점검자 | 현장 상태 기록 |\n| 검토자 | 등록 결과 확인 |\n\n자세한 입력 방법은 [절차 문서](operations/절차.md)를 참조하세요.\n',
  },
];
