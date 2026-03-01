# AI-HUB-ADMIN

AI-HUB 관리자 웹 프론트엔드 프로젝트입니다. React + TypeScript + Vite 기반으로 동작합니다.

## 로컬 실행

```bash
npm install
npm run dev
```

- 개발 서버: `http://localhost:3000`

## 빌드/검증

```bash
# 정적 분석
npm run lint

# 타입체크 + 프로덕션 빌드
npm run build

# 빌드 결과 확인
npm run preview
```

## VitePress 문서 사이트

서비스 이용약관 및 QnA 문서는 `vitepress/` 디렉터리에서 관리합니다.

```bash
# 문서 개발 서버
npm run docs:dev

# 문서 빌드
npm run docs:build

# 문서 빌드 결과 미리보기
npm run docs:preview
```

## 테스트 정책

- 현재 `package.json`에 별도 테스트 스크립트(`npm run test`)는 없습니다.
- 기본 검증은 `npm run lint` + `npm run build`를 사용합니다.

## AI-HUB-BE 연동 테스트

관리자 로그인/권한 흐름을 로컬에서 확인하려면 백엔드를 `dev` 프로필로 실행하세요.

### 1) AI-HUB-BE 실행

```bash
cd ../AI-HUB-BE
set -a
source .env
set +a
./gradlew bootRun --args='--spring.profiles.active=dev'
```

### 2) dev 프로필 기준 핵심 환경변수

- 필수: `KAKAO_CLIENT_ID`, `KAKAO_CLIENT_SECRET`
- 권장: `JWT_SECRET`, `JWT_EXPIRATION_SECOND`, `JWT_REFRESH_EXPIRATION_SECOND`
- 프론트 연동: `FRONTEND_ADDRESS`(기본 `http://localhost:3000`), `ADMIN_FRONTEND_ADDRESS`(기본값은 `FRONTEND_ADDRESS`), `CORS_ALLOWED_ORIGINS`(기본값에 `http://localhost:3000` 포함)
- 쿠키 옵션: `COOKIE_DOMAIN`(기본 `localhost`), `COOKIE_SAME_SITE`(기본 `Lax`)
- 기타: `AI_SERVER_URL`(기본 `http://localhost:3000`)

`dev`에서 DB 환경변수를 지정하지 않으면 H2 인메모리 DB가 기본으로 사용됩니다.

### 3) 프록시/로그인 동작

- Vite dev server는 `/api`, `/oauth2`, `/login` 요청을 `http://localhost:8080`으로 프록시합니다.
- 로그인 버튼은 `http://localhost:8080/oauth2/authorization/kakao?target=admin`으로 이동해 OAuth2를 시작합니다.

## 쿠키/도메인 운영 가이드

이 프로젝트는 `src/api/client.ts`에서 `withCredentials: true`를 사용합니다.

- 권장 구조: `admin.aihub.kr` + `api.aihub.kr` (같은 상위 도메인)
- 프론트 요청은 `withCredentials: true` 유지
- 서버는 `Access-Control-Allow-Credentials: true`와 정확한 `Access-Control-Allow-Origin` 설정 필요 (`*` 불가)
- 쿠키는 일반적으로 `HttpOnly; Secure; SameSite=Lax`, 필요 시 `Domain=.aihub.kr`
- 완전히 다른 사이트 간 통신은 `SameSite=None; Secure`가 필요하며 브라우저 3rd-party 쿠키 정책 영향을 받을 수 있습니다.
