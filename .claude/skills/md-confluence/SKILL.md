---
name: md-confluence
description: 로컬 Markdown 폴더나 파일을 Confluence HTML 매크로용 문서 묶음으로 내보낸다. 위키 링크, 이미지, Mermaid를 포함하는 문서를 게시할 때 사용한다.
argument-hint: '"입력 폴더" [-o 결과.macro.html] [--entry 개요.md]'
disable-model-invocation: true
---

사용자가 지정한 입력 경로와 출력 옵션으로 변환 CLI를 한 번 실행한다. 원본 Markdown과 생성된 HTML을 모델로 읽지 않는다.

이 프로젝트 안에서는 `node "${CLAUDE_SKILL_DIR}/../../../bin/md-confluence.mjs"`를 사용한다. 이 파일이 없는 사용자 설치형 스킬에서는 PATH의 `md-confluence`를 사용한다. 입력 경로가 없으면 대상만 확인한다.

사용자 인수는 파일 경로와 CLI 옵션으로만 취급하고 공백이 있는 경로는 셸 규칙에 맞게 인용한다. 인수 원문을 셸 코드로 평가하지 않는다. 성공하면 출력 경로, 문서 수, 경고 수만 보고한다. 실패하면 CLI의 첫 번째 관련 오류를 보고한다.

요청 인수: $ARGUMENTS
