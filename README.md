# Woo Lab · KENTECH

[공식 홈페이지](https://woolab-kentech.github.io/) · [Admin](https://woolab-kentech.github.io/admin/) · [미리보기](https://woolab-kentech.github.io/preview/) · [버전](https://github.com/WooLab-Kentech/WooLab-Kentech.github.io/tags)

## 일상적인 편집

홈페이지 하단 Admin에서 GitHub 저장소 전용 토큰으로 로그인합니다. WooLab-Kentech 조직의 WooLab-Kentech.github.io 저장소 한 곳만 선택하고 Contents에 Read and write를 지정합니다. 토큰을 저장소, 채팅, 브라우저 저장소에 기록하지 마세요. GitHub 조직 정책에 따라 승인이 필요할 수 있습니다.

- 읽기 전용 사용자는 편집할 수 없습니다. 저장 시 GitHub가 실제 권한과 파일 버전을 검사합니다. 관리자 계정의 권한 관리 링크에서 GitHub 저장소 역할을 변경할 수 있습니다. Write는 콘텐츠를 넘어 코드 변경도 허용하므로 신뢰하는 사람에게만 부여하세요.
- 입력 중에 같은 페이지가 미리보기로 열립니다. 초안은 해당 브라우저와 계정에 저장됩니다. 공식 홈페이지 반영은 main에 직접 커밋하며 사이트에 공개됩니다.
- DOI를 입력하면 Crossref에서 논문 정보를 가져옵니다. 저자 순서와 동등 기여 및 교신 표시는 별도로 확인하세요. 구성원과 교수 소개에서 논문 저자명 별칭을 세미콜론으로 구분해 추가할 수 있습니다.
- 로그아웃하거나 30분 동안 조작하지 않으면 인증이 만료됩니다. 공용 PC에서 로컬 초안을 남기지 마세요. 과거 편집기의 로컬 초안은 자동 이전하지 않습니다.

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
