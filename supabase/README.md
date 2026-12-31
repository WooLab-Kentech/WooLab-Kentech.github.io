# Woo Lab 관리 서비스

공개 사이트는 GitHub Pages가 제공하며 Supabase에서 데이터를 읽지 않습니다. 이 디렉터리의 public.json이 null이면 기존 GitHub 관리자가 유지됩니다.

1. 전용 Supabase 프로젝트에 migrations의 SQL을 적용합니다. 소유자 Google 이메일은 대시보드에서 woolab_roles에 소문자로 직접 등록하고 role을 owner로 지정합니다. 실제 이메일은 Git에 넣지 마세요.
2. Google OAuth 클라이언트에 Supabase Auth의 콜백 주소를 등록하고, Google 공급자를 활성화합니다. Supabase 리디렉션 허용 목록에 https://woolab-kentech.github.io/admin/ 및 https://woolab-kentech.github.io/preview/admin/ 을 추가합니다.
3. GitHub 조직의 해당 저장소 하나에만 Contents 읽기·쓰기 권한을 부여한 토큰을 Edge Function 비밀 값 WOOLAB_GITHUB_TOKEN으로 저장합니다. 이 값과 Google 클라이언트 비밀 값, 서비스 키는 GitHub나 채팅에 넣지 않습니다.
4. woolab-admin 함수를 JWT 검증이 켜진 상태로 배포합니다. 함수는 서버에서 Google 사용자와 권한을 확인하며, content/site.json만 수정할 수 있습니다.
5. public.json에 url과 key 두 속성으로 프로젝트 URL 및 sb_publishable_ 형식의 공개 키만 지정합니다. 먼저 개편 브랜치에서 로그인, 권한 회수, 미리보기 저장을 검증한 뒤 main에 반영합니다. 롤백하려면 public.json을 null로 되돌립니다.

편집자 역할은 공식 콘텐츠 게시 권한을 포함합니다. 소유자만 편집자를 등록하거나 해제할 수 있습니다. 권한 해제는 다음 저장 요청부터 적용됩니다. Supabase가 중단되면 관리자 로그인 및 저장은 제한되지만, 게시된 공식 페이지와 이미지에는 영향이 없습니다.
