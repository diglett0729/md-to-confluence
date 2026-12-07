# 문서 묶음 · Markdown → Confluence

Markdown 폴더를 옵시디언 방식으로 탐색할 수 있는 HTML로 변환합니다. 왼쪽에서 파일과 폴더를 고르고, 오른쪽 목차에서 제목을 선택하면 해당 위치로 이동해 약 1초간 테마 색상으로 강조합니다. 파일 탐색과 목차는 각 패널의 아이콘으로 접거나 펼칠 수 있습니다. 우하단의 UI 설정 버튼에서 테마 색상을 바꿀 수 있으며 코드 블록은 긴 줄을 가로 스크롤합니다.

## 브라우저 · 사내 GitHub Pages

1. 이 프로젝트를 사내 GitHub 저장소에 넣습니다. 기본 브랜치 이름은 `main`을 가정합니다.
2. 저장소의 **Settings → Pages → Build and deployment → Deploy from a branch**에서 **main /docs**를 고르고 저장합니다. 사내 운영 정책에서 허용하는 공개 범위를 선택하세요.
3. 발급된 페이지를 열고 **예제로 열기**로 동작을 확인합니다. 실제 변환은 **폴더 선택**, 또는 **파일 선택**으로 MD와 이미지를 지정합니다.
4. **개요 문서**를 선택하고 **매크로 HTML 복사**를 누릅니다. Confluence 페이지 편집기에서 **HTML** 매크로를 추가해 붙여 넣고 게시합니다. 클립보드 사용이 제한되면 전체 텍스트를 복사할 수 있는 창이 열립니다.
5. 개별 파일로 보관하려면 **매크로 파일 저장**, 로컬 브라우저에서 읽으려면 **HTML 저장**을 선택합니다.

배포 대상은 `docs/` 전체입니다. 예제 데이터와 렌더링 라이브러리가 포함돼 있으며 빌드 단계, npm 설치, CDN 연결이 필요하지 않습니다. 선택한 실제 문서와 이미지는 작성자의 브라우저에서 처리합니다. 게시 전에 PC에서 시험하려면 이 저장소에서 `python -m http.server 8000 --bind 127.0.0.1 --directory docs`를 실행한 뒤 `http://127.0.0.1:8000`을 엽니다.

[GitHub Pages 게시 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## CLI · Windows, macOS, Linux

Node.js 18.18 이상과 같은 운영체제에서 실행할 수 있는 Chrome, Edge 또는 Chromium이 필요합니다. 별도 npm 설치 없이 압축을 푼 프로젝트 루트에서 다음 명령을 실행합니다.

```shell
node bin/md-confluence.mjs examples/inspection --entry "개요.md" -o result.macro.html --standalone preview.html
```

- `result.macro.html`을 텍스트 편집기로 열고 내용을 복사하면 HTML 매크로에 붙여 넣을 수 있습니다. `preview.html`은 브라우저로 엽니다.
- 폴더를 지정하면 하위 폴더까지 읽습니다. 개별 파일도 여러 개 지정할 수 있습니다. 개별 입력에서는 참조할 이미지 파일이나 이미지 폴더도 함께 지정합니다.
- `--root 경로`는 여러 입력의 공통 기준 폴더를 지정합니다. `--entry`는 이 기준 폴더에서 시작하는 경로입니다. 생략하면 루트의 개요, overview, README, index 순으로 우선하며 해당 파일이 없으면 정렬된 첫 문서를 엽니다.
- `--strict`는 깨진 링크, 누락된 이미지, Mermaid 문법 오류 등 경고가 있을 때 파일을 쓰기 전에 종료합니다. 기본 모드는 정상 문서를 변환하고 문제 위치를 표시합니다. 같은 출력 이름으로 재실행하면 해당 HTML을 갱신합니다.
- 브라우저 검색에 실패하면 `--browser "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"`처럼 실행 파일을 지정하거나 `MD_BROWSER`를 설정합니다. Windows에 설치된 Edge를 이용하려면 Windows Node로 실행하는 것이 간단합니다.
- CLI는 임시 프로필과 로컬 루프백 서버를 열어 브라우저와 동일한 코드를 실행한 뒤 종료합니다. 문서 내용을 모델에 보내는 단계가 없으며 stdout에는 요약과 출력 경로만 기록합니다.

## Claude Code 스킬

**변환기 프로젝트에서** Claude Code를 열면 포함된 `.claude/skills/md-confluence/SKILL.md`로 다음 명령을 사용할 수 있습니다. 원본 MD와 결과 HTML을 모델 컨텍스트로 불러오지 않고 CLI를 한 번 호출하도록 작성했습니다.

```text
/md-confluence "examples/inspection" --entry "개요.md" -o "result.macro.html"
```

**다른 저장소에서도** 쓰려면 변환기 프로젝트 루트에서 `npm link`를 한 번 실행하고, `.claude/skills/md-confluence` 폴더를 사용자 홈의 `.claude/skills/` 아래로 복사하세요. 같은 터미널에서 `md-confluence --help`로 PATH를 확인합니다. 인터넷 패키지 설치나 Anthropic API 키는 변환 CLI에 필요하지 않습니다. Claude Code 자체의 모델 호출은 기존 사내 설정을 사용합니다.

[Claude Code의 스킬 위치와 호출 방법](https://code.claude.com/docs/en/skills)

## 입력과 출력

| 항목 | 처리 |
| --- | --- |
| Markdown | 제목, 목록, 인용, 코드, 표와 정렬, 참조 링크, 취소선, 체크박스, 각주, 접기 영역 및 안전한 인라인 HTML. YAML 속성은 본문에서 생략합니다. |
| 문서 링크 | `[[문서]]`, `[[폴더/문서#제목\|별칭]]`, `[[#현재 제목]]`, `[표시명](../문서.md#제목)`을 처리합니다. 같은 제목이 반복되면 첫 번째와 숫자가 붙은 슬러그를 구분합니다. |
| 경로 | 보통 링크는 작성된 문서가 속한 폴더를 기준으로 해석합니다. 위키 링크는 현재 폴더 → 루트 경로 → 고유한 파일명 순으로 찾습니다. 동명 파일이 여러 개면 대상 경로를 명시하세요. 여러 폴더의 파일과 이미지가 연결될 때는 **폴더 선택**이 경로를 보존합니다. |
| 이미지 | `![[점검화면.png]]`, `![[점검화면.png\|480]]`, `![화면](images/점검화면.png)` 지원. 선택한 로컬 이미지는 HTML에 포함합니다. 외부 HTTP(S) 이미지는 URL을 유지하고 경고에 표시합니다. 작성 화면의 미리보기는 외부 이미지를 요청하지 않습니다. |
| Mermaid | `mermaid` 코드 울타리를 변환 시점에 SVG 이미지로 렌더링합니다. SVG에 제목·레이블과 선이 포함되고 열람 시 Mermaid 실행이 필요 없습니다. 렌더링 오류는 경고와 원본 코드로 남습니다. |
| 범위 | 이미지까지의 임베드를 지원합니다. 다른 노트의 본문 임베드, 블록 참조, Dataview 쿼리 및 플러그인 전용 구문은 지원 범위 밖입니다. Markdown에 삽입된 실행 스크립트·이벤트 속성과 임의 스타일은 제거합니다. |

## 사내 Confluence에서 첫 검증

빠른 테스트는 `examples/inspection.macro.html`을 텍스트 편집기에서 열어 전체 내용을 HTML 매크로에 붙여 넣으세요. 파일럿용 `examples/inspection`에는 MD 2개, 로컬 이미지 1개, Mermaid 1개가 있습니다. 게시한 페이지에서 **현장 점검 절차** 링크가 다른 문서의 해당 제목을 여는지, **파일 탐색**과 **목차**가 각각 접히는지, 일반 이미지와 다이어그램이 표시되는지 확인하세요.

매크로 출력은 문서 전체를 감싸는 `html`, `head`, `body` 태그와 실행 스크립트를 제외합니다. HTML 매크로 활성화와 인라인 CSS, 앵커, 이미지 데이터 URL 허용 여부는 사내 Confluence 설정을 따릅니다. 각 문서만 표시하는 탐색 동작은 CSS `:has()`를 지원하는 브라우저 기준입니다. 사진이 많으면 내장 이미지 때문에 붙여 넣는 HTML 크기가 커집니다.

[Atlassian Data Center HTML 매크로 안내](https://support.atlassian.com/confluence/kb/html-code-in-confluence-html-macro-is-not-working/)

## 배포 파일

- `docs/` 브라우저 UI, 공통 변환기, 미리 빌드된 라이브러리
- `bin/md-confluence.mjs` CLI 진입점
- `.claude/skills/md-confluence/` 프로젝트 단위 Claude Code 스킬
- `examples/inspection/` 두 문서를 연결한 한글 예제

번들에는 markdown-it 14.1.1, markdown-it-footnote 4.0.0, markdown-it-task-lists 2.1.1, DOMPurify 3.4.7, Mermaid 11.12.2가 포함됩니다. 원본 고지와 라이선스는 `docs/vendor/licenses/` 및 각 배포 파일에 있습니다.
