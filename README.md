# Woo Lab · KENTECH

[공식 홈페이지](https://woolab-kentech.github.io/) · [Admin](https://woolab-kentech.github.io/admin/) · [미리보기](https://woolab-kentech.github.io/preview/) · [버전](https://github.com/WooLab-Kentech/WooLab-Kentech.github.io/tags)

## 일상적인 편집

공식 홈페이지 하단의 Admin에서 화면 편집 또는 콘텐츠 관리를 선택합니다. 초안 저장은 해당 브라우저에만 적용됩니다. 두 화면을 오갈 때 먼저 저장하세요. GitHub 반영을 누르고 변경 내용을 복사한 뒤 GitHub 열기에서 파일 편집 영역을 전체 선택해 붙여넣고 커밋합니다. main에 커밋하면 공식 홈페이지가 바뀝니다. 관리자 화면과 저장소는 공개되며 실제 저장에는 GitHub 쓰기 권한이 필요합니다.

## 큰 개편

- main은 현재 공식 소스입니다. develop은 사용하지 않습니다. 버전 태그는 과거의 고정된 기준점입니다.
- 현재 main에서 preview-v0.2 같은 브랜치를 만들면 최근 콘텐츠까지 이어집니다. 과거 시점이 필요하다면 태그를 기준으로 시작하고 그 뒤의 콘텐츠 변경도 확인하세요.
- preview-v숫자.숫자 또는 preview-v숫자.숫자.숫자 중 가장 높은 버전으로 /preview/가 빌드됩니다. 해당 브랜치가 없으면 main을 표시하며 미리보기 편집기는 초안만 허용합니다. 개편 중에는 /preview/admin/에서 작업하세요.
- 승인 후 VERSION을 갱신하고 main에 병합합니다. 기존 태그는 이동하지 않습니다. 개편 브랜치를 삭제한 뒤 Actions → Publish Woo Lab Pages → Run workflow에서 main으로 재배포하면 미리보기가 공식 버전을 따릅니다.

## 파일

- content/site.json에 콘텐츠와 화면 배치, figures/에 이미지가 있습니다.
- src/public.html과 src/layout.js는 화면, admin/은 편집기입니다.
- node scripts/build.mjs 또는 node scripts/build.mjs --preview 로 빌드합니다. dist는 다시 생성됩니다.
- .github/workflows/site.yml은 검사, pages.yml은 공식 및 미리보기 통합 배포를 담당합니다.
