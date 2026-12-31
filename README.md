# Woo Lab · KENTECH

[공식 홈페이지](https://woolab-kentech.github.io/) · [미리보기](https://woolab-kentech.github.io/preview/) · [배포 기록](https://github.com/WooLab-Kentech/WooLab-Kentech.github.io/actions) · [버전](https://github.com/WooLab-Kentech/WooLab-Kentech.github.io/tags)

## 수정 순서

1. 일반 수정은 [develop](https://github.com/WooLab-Kentech/WooLab-Kentech.github.io/tree/develop)에서 시작합니다. 큰 개편은 develop에서 feature/작업명 브랜치를 만듭니다.
2. feature 브랜치는 빌드만 검사합니다. 검토 후 develop으로 병합하면 미리보기가 갱신됩니다. 미리보기는 공개 주소이며 활성 탭에서 20초마다 새 버전을 확인합니다.
3. 공식 반영 요청이 있을 때만 develop에서 main으로 [변경 내역](https://github.com/WooLab-Kentech/WooLab-Kentech.github.io/compare/main...develop)을 검토한 뒤 병합합니다. 주요 버전은 병합 전에 VERSION을 올립니다. main 배포 작업에서 새 버전 태그를 생성하며 기존 태그는 유지합니다.
4. GitHub Actions가 main을 루트에, develop을 /preview/에 빌드하여 하나의 GitHub Pages 배포로 게시합니다. 배포 전용 브랜치는 사용하지 않습니다. Actions에서 Publish Woo Lab Pages를 main 기준으로 수동 실행하면 두 화면을 다시 배포합니다.

## 파일 안내

|경로|역할|
|---|---|
|content/site.json|구성원, 논문, 연구 소개, 소식, 연락처|
|figures/|논문 그림|
|src/public.html|페이지 구조, 스타일, 메뉴와 상호작용|
|src/layout.js|배치와 표시 방식|
|scripts/build.mjs|공식 또는 미리보기 페이지 생성|
|scripts/refresh.js|미리보기 자동 갱신|
|.github/workflows/site.yml|브랜치와 PR 빌드 검사|
|.github/workflows/pages.yml|공식 및 미리보기 통합 배포, 버전 태그 생성|
|VERSION|주요 버전 번호|

Node.js 22 이상에서 `node scripts/build.mjs --preview` 또는 `node scripts/build.mjs`를 실행하고 dist/index.html을 확인합니다. 빌드할 때 dist가 교체됩니다.

## 복구

develop에서 복구 브랜치를 만든 뒤 예전 디자인만 가져오려면 `git restore --source=v0.1.0 -- src`를 사용합니다. content와 figures는 유지됩니다. 데이터 형식 호환성을 확인하고 미리보기 검토 후 공식 반영합니다. 전체 복구 시에는 원하는 커밋에서 콘텐츠와 그림도 함께 복원하고 새 커밋을 남깁니다.

## 미리보기 편집기

[화면 편집](https://woolab-kentech.github.io/preview/admin/) · [콘텐츠 관리](https://woolab-kentech.github.io/preview/admin/content.html)

텍스트를 두 번 클릭하거나 원하는 위치로 끌어 보세요. 편집 화면을 전환하기 전에 초안을 저장합니다. 이 브라우저의 저장 공간만 사용하며 다른 사람이 볼 수 없습니다. 공유 PC에서는 작업 후 초안을 지워 주세요.

GitHub 반영을 누른 뒤 변경 내용을 복사합니다. GitHub 열기를 누르고 파일 편집 영역에서 전체 선택 후 붙여넣고 develop에 커밋합니다. 승인된 계정만 저장할 수 있습니다. 저장소와 미리보기는 공개됩니다. 다른 사람이 콘텐츠를 변경했다면 덮어쓰지 말고 먼저 초안을 다운로드하세요. 자동 배포 후 새로고침해 확인합니다. 다운로드한 site.json에는 이미지와 배치 정보가 포함됩니다.
