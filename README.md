# portal

이 템플릿은 Vite 기반의 Vue 3 개발을 시작하는 데 도움을 줍니다.

## 권장 IDE 설정

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (Vetur는 비활성화합니다).

## 권장 브라우저 설정

- Chromium 기반 브라우저 (Chrome, Edge, Brave 등):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Chrome DevTools에서 Custom Object Formatter 켜기](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Firefox DevTools에서 Custom Object Formatter 켜기](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## TypeScript에서 `.vue` 파일 import 타입 지원

TypeScript는 기본적으로 `.vue` 파일 import의 타입 정보를 처리하지 못하므로, 타입 검사에 `tsc` CLI 대신 `vue-tsc`를 사용합니다. 에디터에서는 TypeScript 언어 서비스가 `.vue` 타입을 인식하도록 [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar)가 필요합니다.

## 설정 변경

[Vite 설정 레퍼런스](https://vite.dev/config/)를 참고합니다.

## 프로젝트 설정

저장소를 처음 받았거나 다른 컴퓨터에서 설치할 때는 `npm install`이 아닌 `npm ci`를 사용합니다.

```sh
# Node.js 버전 확인 (>=26.15.0 <27 필요)
node -v

# package-lock.json에 기록된 버전 그대로 설치
npm ci

# Playwright 브라우저 설치 (node_modules에 포함되지 않으므로 컴퓨터마다 1회)
npx playwright install
```

### `npm ci`와 `npm install` 사용 기준

| 상황 | 명령 | 이유 |
| --- | --- | --- |
| 저장소를 받은 뒤 설치, CI 빌드 | `npm ci` | `package-lock.json`에 적힌 버전 그대로 설치하고 lock 파일을 수정하지 않음 (기존 `node_modules`는 삭제 후 재설치) |
| 패키지 추가·변경·삭제 | `npm install <패키지>` / `npm uninstall <패키지>` | `package.json`과 `package-lock.json`을 갱신하며, 두 파일을 함께 커밋 |

- **`npm install`을 쓰면 안 되는 이유**: `^`, `~` 범위 안에서 더 새로운 버전을 받아 lock 파일이 바뀔 수 있어, 컴퓨터마다 설치 버전이 달라질 수 있습니다.
- **Node 버전 강제**: `.npmrc`의 `engine-strict=true` 때문에 Node.js가 `>=26.15.0 <27`이 아니면 설치가 실패합니다.
- **lock 파일 불일치 오류**: `package.json`과 `package-lock.json`이 맞지 않으면 `npm ci`가 중단됩니다. 이때는 `npm install`로 lock 파일을 맞춘 뒤 커밋하고, 다른 컴퓨터에서 다시 `npm ci`를 실행합니다.

### 개발 서버 실행 (컴파일 및 Hot-Reload)

```sh
npm run dev
```

### API와 목업

화면은 항상 `src/api/*.ts`를 통해 실제 HTTP 요청(`/api/...`)을 보냅니다. 백엔드가 준비되기 전에는 개발 서버(`npm run dev`)와 미리보기 서버(`npm run preview`)가 그 요청에 `mock/`의 데이터로 대신 응답합니다. 목업은 서버에서만 동작하므로 빌드 결과물에는 들어가지 않습니다.

| 위치 | 내용 |
| --- | --- |
| `src/api/*.ts` | API 주소와 요청·응답 타입 |
| `mock/handlers.ts` | 목업으로 응답할 API 목록 |
| `mock/data/*.ts` | 목업 데이터 |

**API가 완성되면**

1. `mock/handlers.ts`에서 그 API의 줄을 지웁니다. 지운 API는 백엔드(`vite.config.ts`의 `proxy`, `http://localhost:8080`)로 전달됩니다.
2. 주소나 응답 형식이 다르면 `src/api/*.ts`를 맞춥니다.

모든 API를 한 번에 백엔드로 보내려면 `.env`의 `API_MOCK`을 `false`로 바꿉니다. 목업이 응답한 요청은 개발자 도구의 응답 헤더에 `X-Api-Mock: true`가 표시됩니다.

### 역할별 화면

| 역할 | 볼 수 있는 화면 |
| --- | --- |
| `USER` | 홈, 탐색, 마이페이지, 권한 신청, 권한 신청 현황, 내 권한 목록 |
| `ADMIN` | 홈, 탐색, 마이페이지, 권한 요청 목록, 권한 승인 내역 |
| `SUPER_ADMIN` | 홈, 탐색, 마이페이지, ADMIN 관리 |

- 역할은 `/api/auth/me` 응답의 `roles`로 정합니다. 여러 개면 `SUPER_ADMIN`, `ADMIN`, `USER` 순으로 하나만 쓰고, 아는 역할이 없으면 `USER`로 봅니다.
- 화면을 볼 수 있는 역할은 `src/router/index.ts`의 `meta.roles`에 적습니다. GNB와 마이페이지의 메뉴도 이 값에 따라 보이거나 숨습니다.
- 화면에서 막는 것은 편의 기능이므로, API마다 서버에서 역할을 반드시 확인해야 합니다.
- 목업에서 다른 역할로 보려면 `mock/data/user.ts`의 `MOCK_ROLE`을 바꿉니다.

### 프로덕션 빌드 (타입 검사, 컴파일, 압축)

```sh
npm run build
```

### [Vitest](https://vitest.dev/)로 단위 테스트 실행

```sh
npm run test:unit
```

### [Playwright](https://playwright.dev)로 E2E 테스트 실행

```sh
# 처음 실행할 때 브라우저 설치
npx playwright install

# CI에서 테스트할 때는 먼저 프로젝트를 빌드해야 함
npm run build

# E2E 테스트 실행
npm run test:e2e
# Chromium에서만 테스트 실행
npm run test:e2e -- --project=chromium
# 특정 파일의 테스트만 실행
npm run test:e2e -- e2e/vue.spec.ts
# 디버그 모드로 테스트 실행
npm run test:e2e -- --debug
```

### [ESLint](https://eslint.org/)로 린트 실행

```sh
npm run lint
```

---

# 포탈 페이지 프론트엔드 기술 스택 최종 버전

> **기준일**: 2026-12-19 npm 레지스트리 기준 · **Vue 3 + Vite + shadcn-vue**  
> **검증 결과**: `peerDependencies` / `engines` 충돌 0건 · deprecated 권장 패키지 0건 · GPL 계열 라이선스 0건 · 빌드/린트/테스트 모두 통과

## 핵심 요약

| 영역 | 기술 스택 |
| --- | --- |
| 런타임 · 언어 | Node.js 26.15, TypeScript 6.0.3 |
| 생성 · 빌드 | create-vue, Vite 8.4, vue-tsc 3.4 |
| 프레임워크 | Vue 3.5, Vue Router 5.7, Pinia 4.1 |
| 데이터 · 폼 | Axios 1.22, TanStack Query 5, TanStack Form 1.33, Zod 4.6 |
| UI | shadcn-vue 2.9, TanStack Table 9, TanStack Virtual 3, Unovis 1.9, vue-sonner 2.1 |
| 스타일 · 아이콘 | Tailwind CSS 4.3, `@lucide/vue` 1.94 |
| 품질 | ESLint 10, Oxlint 1.97, Prettier 3.10, Vitest 5.1, Playwright 1.66 |

### 구성 원칙

- **프로젝트 생성**: Vue 공식 생성 도구 `create-vue`로 TypeScript, Router, Pinia, Vitest, Playwright, ESLint, Prettier 설정을 한 번에 구성합니다.
- **TypeScript 고정 (`~6.0.0` / `6.0.3`)**: `5.9.3`은 `@vitest/eslint-plugin` (`>=6.0.0`)과 충돌하고, `7.x`는 `typescript-eslint` (`<6.1.0`)와 충돌합니다.
- **폼 관리 · 유효성 검사**: `@tanstack/vue-form` 1.33과 `zod` 4.6이 Standard Schema로 바로 연결되며, 화면은 `shadcn-vue`의 `Field` 컴포넌트로 구성합니다.
- **UI · VueUse**: `shadcn-vue`는 클래스 병합에 `clsx` + `tailwind-merge` 대신 `cn` 패키지를 사용하며, VueUse는 `shadcn-vue` 기준인 `14.4`를 사용합니다.

---

## vue-query 도입 목적과 데이터레이크 적용 효과

### 도입 목적

`@tanstack/vue-query`는 서버에서 받아온 데이터(서버 상태)의 조회, 캐시, 갱신을 관리합니다. HTTP 요청 자체는 Axios가 담당합니다.

| 구분 | 직접 구현 (`onMounted` + `ref`) | vue-query |
| --- | --- | --- |
| 로딩·오류 상태 | 화면마다 `loading`, `try/catch` 작성 | `isPending`, `error` 제공 |
| 같은 데이터를 여러 곳에서 사용 | 컴포넌트마다 각각 요청 | `queryKey`가 같으면 진행 중인 요청과 캐시를 공유 |
| 변경 후 목록 갱신 | 화면의 배열을 직접 수정 | `invalidateQueries`로 서버에서 다시 조회 |
| 화면 재진입 | 매번 빈 화면에서 다시 로딩 | 캐시를 먼저 보여주고 필요하면 뒤에서 갱신 |

역할은 다음과 같이 나눕니다.

- **`src/api/*.ts`**: API 주소와 요청·응답 타입 정의 (Axios)
- **vue-query**: 서버 데이터 (목록, 상세, 쿼리 결과)
- **Pinia**: 로그인 사용자처럼 앱 전역에서 쓰는 상태

### 데이터레이크 화면에서 기대하는 효과

데이터레이크 조회는 스캔량이 많아 응답이 느리고, 쿼리 엔진에 따라 실행할 때마다 비용이 발생합니다. 그래서 불필요한 재조회를 줄이는 효과가 일반 화면보다 큽니다.

| 데이터레이크 상황 | 활용 기능 | 기대 효과 |
| --- | --- | --- |
| 카탈로그·테이블·스키마처럼 자주 바뀌지 않는 메타데이터 | `staleTime` | 유효 시간 안에는 재요청 없이 캐시 사용 |
| 대시보드의 여러 위젯이 같은 집계를 사용 | `queryKey` 공유 | 동시에 요청해도 한 번만 호출 |
| 오래 걸리는 쿼리의 실행 상태 확인 | `refetchInterval` | 완료될 때까지만 상태를 확인하고 자동 중단 |
| 필터·기간·페이지를 바꿔 가며 탐색 | 조건을 포함한 `queryKey`, `placeholderData` | 봤던 조건은 캐시로 바로 표시하고, 새 조건은 이전 결과를 유지한 채 로딩 |
| 조회 중 조건 변경 또는 화면 이탈 | `queryFn`의 `signal` | 필요 없어진 HTTP 요청 취소 |
| 적재 작업 실행이나 메타데이터 수정 후 | `invalidateQueries` | 관련된 데이터만 골라 갱신 |

> 위 효과는 정성적인 기대 효과이며 이 프로젝트에서 측정한 값이 아닙니다. 도입 후 API 호출 수, 쿼리 스캔량, 화면 표시 시간을 비교해 확인합니다.

### 적용 예시

아래 `catalogApi`, `queryApi`는 설명용이며 아직 구현되어 있지 않습니다.

```ts
// 메타데이터: 10분 동안은 캐시 사용
const { data: tables } = useQuery({
  queryKey: ['catalog', 'tables', database],
  queryFn: ({ signal }) => catalogApi.tables(database.value, signal),
  staleTime: 10 * 60 * 1000,
})

// 쿼리 실행 상태: 실행 중일 때만 3초마다 확인
const { data: run } = useQuery({
  queryKey: ['query-runs', runId],
  queryFn: ({ signal }) => queryApi.status(runId.value, signal),
  refetchInterval: (query) => (query.state.data?.status === 'running' ? 3000 : false),
})
```

### 적용 시 주의 사항

- **`staleTime` 지정**: 기본값이 `0`이라 화면 재진입이나 창 복귀 때 다시 조회합니다. 비용이 큰 조회에는 `staleTime`을 반드시 지정하고, 필요하면 `refetchOnWindowFocus: false`를 함께 씁니다.
- **재시도**: 이 프로젝트는 `src/main.ts`에서 조회 재시도를 껐습니다(`retry: false`). 필요한 조회에만 개별로 지정합니다.
- **캐시 범위**: 캐시는 브라우저 탭의 메모리에만 있어 새로고침하면 사라지고 사용자끼리 공유되지 않습니다. 여러 사용자의 중복 쿼리는 백엔드나 쿼리 엔진의 결과 캐시로 줄입니다.
- **긴 쿼리**: `src/api/http.ts`의 제한 시간은 15초입니다. 오래 걸리는 쿼리는 실행 요청, 상태 확인, 결과 조회 API로 나눕니다.
- **취소 범위**: `signal`은 HTTP 요청만 취소합니다. 데이터레이크에서 실행 중인 쿼리까지 멈추려면 백엔드에 취소 API가 필요합니다.
- **대용량 결과**: 캐시도 메모리를 쓰므로 결과 전체를 받지 말고 서버에서 페이지를 나눠 조회합니다.

### 현재 적용 화면

| 화면 | 적용 내용 |
| --- | --- |
| `src/views/sample/TestPage.vue` | `useQuery` 조회 예제 (`/test`, 개발 서버에서만 열림) |
| `src/views/PermissionRequestPage.vue` | `useQuery` 여러 목록 조회, `useMutation` 신청 후 신청 내역 갱신 |

---

## 현재 설치 패키지 요약 (`init` 브랜치 기준)

> **기준일**: 2026-12-22 · `init` 브랜치의 `package.json` / `package-lock.json` / `node_modules` 기준  
> **실행 환경**: Node.js `26.15.0`, npm `11.21.3` (`engines.node`: `>=26.15.0 <27`)  
> **구성**: `dependencies` 18개 + `devDependencies` 28개 = 직접 설치 46개 (하위 의존성 포함 설치 547개, 앱 의존성 트리 248개)

### dependencies (18개, 앱 번들에 포함)

| 패키지 | 범위 | 설치 | 용도 | 라이선스 | 호환 조건 (peer / engines) |
| --- | --- | --- | --- | --- | --- |
| `vue` | `^3.5.47` | 3.5.48 | 프론트 프레임워크 | MIT | `typescript *` |
| `vue-router` | `^5.7.6` | 5.7.6 | 라우팅 | MIT | `vue ^3.5.34`, `pinia ^3.0.4 \|\| ^4.0.2`, `vite ^7.3 \|\| ^8` |
| `pinia` | `^4.1.0` | 4.1.1 | 상태 관리 | MIT | `vue ^3.5.11`, `typescript >=5.6.0` |
| `axios` | `^1.22.0` | 1.22.0 | HTTP 클라이언트 | MIT | - |
| `@tanstack/vue-query` | `^5.108.9` | 5.108.9 | 서버 상태 관리 | MIT | `vue ^2.6 \|\| ^3.3` |
| `@tanstack/vue-form` | `^1.33.6` | 1.33.6 | 폼 관리 | MIT | `vue ^3.4.0` |
| `zod` | `^4.6.7` | 4.6.7 | 스키마 유효성 검사 | MIT | - |
| `@tanstack/vue-table` | `^9.3.1` | 9.3.1 | 데이터 테이블 | MIT | `vue >=3.2`, `node >=20` |
| `@tanstack/vue-virtual` | `^3.14.4` | 3.14.4 | 가상 스크롤 | MIT | `vue ^2.7 \|\| ^3.0` |
| `@unovis/vue` | `^1.9.0` | 1.9.0 | 차트 (Vue 래퍼) | Apache-2.0 | `@unovis/ts 1.9.0` (고정), `vue ^3` |
| `@unovis/ts` | `^1.9.0` | 1.9.0 | 차트 엔진 | Apache-2.0 | - |
| `vue-sonner` | `^2.1.0` | 2.1.0 | 토스트 알림 | MIT | Nuxt 관련 peer만 선언 (선택, Vite 환경 무관) |
| `reka-ui` | `^2.12.0` | 2.12.0 | headless UI (shadcn-vue 기반) | MIT | `vue >=3.5.22` |
| `@lucide/vue` | `^1.94.0` | 1.94.0 | 아이콘 | ISC | `vue >=3.0.1` |
| `class-variance-authority` | `^0.7.1` | 0.7.1 | 컴포넌트 variant 클래스 | Apache-2.0 | - |
| `cn` | `^0.5.2` | 0.5.2 | Tailwind 클래스 병합 | MIT | `node >=22` |
| `@vueuse/core` | `^14.4.0` | 14.4.0 | Composition 유틸 | MIT | `vue ^3.5.0` |
| `@internationalized/date` | `^3.12.4` | 3.12.4 | 날짜 처리 (DatePicker) | Apache-2.0 | - |

### devDependencies (28개, 개발·빌드·테스트 전용)

| 분류 | 패키지 | 범위 | 설치 | 라이선스 | 호환 조건 (peer / engines) |
| --- | --- | --- | --- | --- | --- |
| 언어 | `typescript` | `~6.0.0` | 6.0.3 | Apache-2.0 | `node >=14.17` |
| 빌드 | `vite` | `^8.4.2` | 8.4.4 | MIT | `node ^20.19 \|\| >=22.12` |
| 빌드 | `@vitejs/plugin-vue` | `^6.1.1` | 6.1.2 | MIT | `vite ^5~^8`, `vue ^3.2.25` |
| 빌드 | `vite-plugin-vue-devtools` | `^8.2.1` | 8.2.1 | MIT | `vite ^6~^8` |
| 스타일 | `tailwindcss` | `^4.3.5` | 4.3.5 | MIT | - |
| 스타일 | `@tailwindcss/vite` | `^4.3.5` | 4.3.5 | MIT | `vite ^5.2~^8` |
| 스타일 | `tw-animate-css` | `^1.5.0` | 1.5.0 | MIT | - |
| 타입 체크 | `vue-tsc` | `^3.4.1` | 3.4.3 | MIT | `typescript >=5.0.0` |
| 타입 체크 | `@vue/tsconfig` | `^0.9.1` | 0.9.1 | MIT | `typescript >=5.8`, `vue ^3.4.0` |
| 타입 체크 | `@tsconfig/node26` | `^26.0.2` | 26.0.2 | MIT | - |
| 타입 체크 | `@types/node` | `^26.6.11` | 26.6.12 | MIT | - |
| 타입 체크 | `@types/jsdom` | `^30.0.0` | 30.0.0 | MIT | - |
| 린트 | `eslint` | `^10.16.0` | 10.17.0 | MIT | `jiti *`, `node ^20.19 \|\| ^22.13 \|\| >=24` |
| 린트 | `eslint-plugin-vue` | `~10.13.0` | 10.13.0 | MIT | `eslint ^8.57~^10`, `vue-eslint-parser ^10.4.2` |
| 린트 | `vue-eslint-parser` | `^10.5.1` | 10.5.1 | MIT | `eslint ^8.57~^10` |
| 린트 | `@vue/eslint-config-typescript` | `^14.9.0` | 14.9.0 | MIT | `eslint ^9.10 \|\| ^10`, `typescript >=4.8.4` |
| 린트 | `@vitest/eslint-plugin` | `^1.6.28` | 1.6.28 | MIT | `typescript >=6.0.0`, `eslint >=8.57`, `node >=22` |
| 린트 | `eslint-plugin-playwright` | `^2.12.2` | 2.12.3 | MIT | `eslint >=8.40.0` |
| 린트 | `oxlint` | `~1.97.0` | 1.97.0 | MIT | `node ^20.19 \|\| >=22.12` |
| 린트 | `eslint-plugin-oxlint` | `~1.97.0` | 1.97.0 | MIT | `oxlint ~1.97.0` (같은 버전대) |
| 린트 | `jiti` | `^2.7.0` | 2.7.0 | MIT | - (ESLint TS 설정 파일 로더) |
| 포맷 | `prettier` | `3.10.2` (고정) | 3.10.2 | MIT | `node >=14` |
| 포맷 | `eslint-config-prettier` | `^10.2.0` | 10.2.0 | MIT | `eslint >=7.0.0` |
| 단위 테스트 | `vitest` | `^5.1.2` | 5.1.2 | MIT | `vite ^6.4~^8`, `node ^22.12 \|\| ^24 \|\| >=26` |
| 단위 테스트 | `@vue/test-utils` | `^2.6.0` | 2.6.0 | MIT | `vue 3.x` |
| 단위 테스트 | `jsdom` | `^31.0.1` | 31.3.0 | MIT | `node ^22.22.2 \|\| ^24.15 \|\| >=26` |
| E2E 테스트 | `@playwright/test` | `^1.65.2` | 1.66.1 | Apache-2.0 | `node >=20` |
| 스크립트 | `npm-run-all2` | `^9.1.0` | 9.1.0 | MIT | `node ^22.22.2 \|\| ^24.15 \|\| >=26`, `npm >=10` |

### 호환성 요약

- **의존성 트리**: `npm ls --all` 결과 `invalid` / `ERESOLVE` / 필수 peer 누락 0건 (표시되는 `UNMET OPTIONAL DEPENDENCY`는 다른 OS용 네이티브 바이너리로 정상)
- **Node.js**: 가장 엄격한 조건은 `jsdom` · `npm-run-all2`의 `>=26` 계열과 `vitest`이며, `engines`의 `>=26.15.0 <27`이 모든 패키지 조건을 만족
- **TypeScript `6.0.3`**: `@vitest/eslint-plugin` (`>=6.0.0`)과 `typescript-eslint` (`<6.1.0`) 사이 유일한 교집합이므로 `~6.0.0` 유지
- **Vite 8**: `@vitejs/plugin-vue`, `@tailwindcss/vite`, `vite-plugin-vue-devtools`, `vitest`, `vue-router` 모두 `^8` 지원
- **Vue `3.5.48`**: 최소 요구가 가장 높은 `vue-router` (`^3.5.34`)와 `reka-ui` (`>=3.5.22`) 충족
- **함께 업그레이드할 묶음**: `@unovis/vue` + `@unovis/ts` (같은 버전 고정), `oxlint` + `eslint-plugin-oxlint` (`~1.97.0`)

### 라이선스 요약

직접 설치 46개는 모두 **허용형 라이선스**(MIT 39 · Apache-2.0 6 · ISC 1)이며, 하위 의존성을 포함한 547개 중 **GPL / LGPL / AGPL은 0건**입니다.

| 라이선스 | 전체 (547) | 앱 의존성 트리 (248) |
| --- | ---: | ---: |
| MIT | 422 | 183 |
| ISC | 60 | 39 |
| Apache-2.0 | 26 | 8 |
| BSD-2-Clause / BSD-3-Clause / 0BSD | 25 | 14 |
| BlueOak-1.0.0 | 9 | 0 |
| `(MIT OR Apache-2.0)` | 1 | 1 |
| CC-BY-4.0 | 1 | 0 |
| MPL-2.0 | 2 | 2 |
| EPL-2.0 | 1 | 1 |
| GPL / LGPL / AGPL | 0 | 0 |

- **주의 대상 (약한 카피레프트)**
  - `lightningcss` (MPL-2.0): `vue-router`의 peer인 `vite`를 통해 앱 트리에 잡히지만 빌드 시 CSS 처리 도구로, `dist/` 결과물에는 포함되지 않음
  - `elkjs` (EPL-2.0): `@unovis/ts`의 Graph 배치용 의존성으로, Graph 컴포넌트를 쓰지 않으면 번들에 포함되지 않음
- **재검사**: 패키지를 추가·변경한 뒤 `npm run license:check`로 GPL 계열 유입 여부를 확인합니다.
- 라이선스 판단은 법적 자문이 아니며, 외부 배포 시 법무 확인을 받습니다.

---

## npm 패키지 48개와 설치 단계

- **범위**: `package.json`에 기록되는 버전 범위
- **설치 기준**: 2026-12-19 예제 프로젝트에 실제 설치된 버전
- **단계**: 아래 설치 가이드에서 패키지가 추가되는 단계 (Node.js는 개수에서 제외, CLI 2개 포함)

| 카테고리 | 패키지 | 범위 | 설치 기준 | 구분 | 단계 |
| --- | --- | --- | --- | --- | --- |
| 런타임 | Node.js | `engines >=26.15.0 <27` | 26.15 | - | 0 |
| 프로젝트 생성 | `create-vue` (CLI) | 설치하지 않고 1회 실행 | `3.20261210.1` | CLI | 1 |
| 언어 | `typescript` | `~6.0.0` | `6.0.3` | dev | 1 |
| 프론트 프레임워크 | `vue` | `^3.5.47` | `3.5.48` | dep | 1 |
| 빌드 도구 | `vite`, `@vitejs/plugin-vue`, `vite-plugin-vue-devtools` | `^8.4.2`, `^6.1.1`, `^8.2.1` | `8.4.4`, `6.1.2`, `8.2.1` | dev | 1 |
| 라우팅 | `vue-router` | `^5.7.6` | `5.7.6` (최신) | dep | 1, 4 |
| 상태 관리 | `pinia` | `^4.1.0` | `4.1.1` | dep | 1 |
| HTTP 클라이언트 | `axios` | `^1.22.0` | `1.22.0` | dep | 4 |
| 서버 상태 | `@tanstack/vue-query` | `^5.108.9` | `5.108.9` | dep | 4 |
| 유효성 검사 | `zod` | `^4.6.7` | `4.6.7` | dep | 4 |
| 폼 관리 | `@tanstack/vue-form` | `^1.33.6` | `1.33.6` | dep | 4 |
| 데이터 테이블 | `@tanstack/vue-table` | `^9.3.1` | `9.3.1` | dep | 4 |
| 가상 스크롤 | `@tanstack/vue-virtual` | `^3.14.4` | `3.14.4` | dep | 4 |
| 알림 | `vue-sonner` | `^2.1.0` | `2.1.0` | dep | 4 |
| 차트 | `@unovis/vue`, `@unovis/ts` | `^1.9.0` | `1.9.0` | dep | 4 |
| 유틸 | `@vueuse/core`, `@internationalized/date` | `^14.4.0`, `^3.12.4` | `14.4.0`, `3.12.4` | dep | 4 |
| 스타일 | `tailwindcss`, `@tailwindcss/vite` | `^4.3.5` | `4.3.5` | dev | 5 |
| UI 컴포넌트 | `shadcn-vue` (CLI) | 설치하지 않고 실행 | `2.9.0` | CLI | 7, 8 |
| UI 기반 | `reka-ui`, `@lucide/vue`, `class-variance-authority`, `cn` | `^2.12.0`, `^1.94.0`, `^0.7.1`, `^0.5.2` (`shadcn-vue`가 기록) | `2.12.0`, `1.94.0`, `0.7.1`, `0.5.2` | dep | 7 |
| 애니메이션 | `tw-animate-css` | `^1.5.0` (`shadcn-vue`가 기록) | `1.5.0` | dev | 7 |
| 코드 규칙 (ESLint) | `eslint`, `eslint-plugin-vue`, `vue-eslint-parser`, `@vue/eslint-config-typescript`, `jiti`, `@vitest/eslint-plugin`, `eslint-plugin-playwright` | `^10.16.0`, `~10.13.0`, `^10.5.1`, `^14.9.0`, `^2.7.0`, `^1.6.28`, `^2.12.2` | `10.17.0`, `10.13.0`, `10.5.1`, `14.9.0`, `2.7.0`, `1.6.28`, `2.12.3` | dev | 1 |
| 코드 규칙 (Oxlint) | `oxlint`, `eslint-plugin-oxlint` | `~1.97.0` | `1.97.0` | dev | 1 |
| 포맷 | `prettier`, `eslint-config-prettier` | `3.10.2`(고정), `^10.2.0` | `3.10.2`, `10.2.0` | dev | 1 |
| 타입 체크 | `vue-tsc`, `@vue/tsconfig`, `@tsconfig/node26`, `@types/node`, `@types/jsdom` | `^3.4.1`, `^0.9.1`, `^26.0.2`, `^26.6.11`, `^30.0.0` | `3.4.3`, `0.9.1`, `26.0.2`, `26.6.12`, `30.0.0` | dev | 1 |
| 스크립트 실행 | `npm-run-all2` | `^9.1.0` | `9.1.0` | dev | 1 |
| 단위 테스트 | `vitest`, `@vue/test-utils`, `jsdom` | `^5.1.2`, `^2.6.0`, `^31.0.1` | `5.1.2`, `2.6.0`, `31.3.0` | dev | 1 |
| E2E 테스트 | `@playwright/test` | `^1.65.2` | `1.66.1` | dev | 1, 11 |

---

## 호환성 검증 (20개 조합)

각 패키지가 npm에 선언한 `peerDependencies`와 `engines`를 설치 기준 버전에 대조한 결과 20개 조합 모두 통과했습니다.

| 조합 | 선언된 조건 | 결과 |
| --- | --- | --- |
| TanStack Form 1.33 ↔ Vue | `vue ^3.4.0` | 통과 |
| TanStack Form 1.33 ↔ Zod 4.6 | `form-core`의 Standard Schema 검증기 ↔ Zod 4의 `~standard` 구현 | 통과 (별도 어댑터 불필요) |
| TanStack Form ↔ shadcn-vue | 공식 Forms 가이드가 `Field` + TanStack Form 조합 제공 | 통과 |
| shadcn-vue `Field` 컴포넌트 | `label`, `separator`만 의존 | 통과 |
| TypeScript 6.0.3 ↔ `typescript-eslint` 8.76 | `typescript >=4.8.4 <6.1.0` | 통과 |
| TypeScript 6.0.3 ↔ `@vitest/eslint-plugin` 1.6 | `typescript >=6.0.0` | 통과 (`5.9.3`이면 충돌) |
| TypeScript 6.0.3 ↔ `vue-tsc` 3.4 / `@vue/tsconfig` 0.9 / Pinia 4.1 | `typescript >=5.0` / `>=5.8` / `>=5.6.0` | 통과 |
| Vue Router 5.7 ↔ Vue / Vite / Pinia | `vue ^3.5.34`, `vite ^7.3` 또는 `^8`, `pinia ^3.0.4` 또는 `^4.0.2` | 통과 |
| `reka-ui` 2.12 ↔ Vue | `vue >=3.5.22` | 통과 |
| TanStack Query 5 / Table 9 / Virtual 3 ↔ Vue | Query `vue ^3.3`, Table `vue >=3.2` + `Node >=20`, Virtual `vue ^3.0` | 통과 |
| `@vitejs/plugin-vue` 6.1 / `vite-plugin-vue-devtools` 8.2 ↔ Vite | `vite ^5~^8` / `vite ^6~^8` | 통과 |
| `@tailwindcss/vite` 4.3 ↔ Vite | `vite ^5.2~^8` | 통과 |
| Vitest 5.1 ↔ Vite / Node | `vite ^6.4~^8`, `Node ^22.12` / `^24` / `>=26` | 통과 |
| `jsdom` 31.3 / `npm-run-all2` 9.1 ↔ Node | `Node >=26` 포함 / `Node >=26` 포함 + `npm >=10` | 통과 |
| `eslint-plugin-vue` 10.13, `vue-eslint-parser` 10.5, `@vue/eslint-config-typescript` 14.9 ↔ ESLint | `eslint ^10.0.0` 포함 | 통과 |
| `eslint-config-prettier` 10.2, `eslint-plugin-playwright` 2.12 ↔ ESLint | `eslint >=7.0.0` / `>=8.40.0` | 통과 |
| `eslint-plugin-oxlint` ↔ `oxlint` | `oxlint ~1.97.0` (같은 버전대) | 통과 |
| ESLint 10.17 ↔ Node | `Node ^20.19` / `^22.13` / `>=24` | 통과 |
| VueUse 14.4 ↔ Vue | `vue ^3.5.0` | 통과 |
| `@unovis/vue` 1.9 ↔ `@unovis/ts` | `@unovis/ts 1.9.0` (같은 버전 고정) | 통과 (두 패키지 함께 업그레이드) |

> - `shadcn-vue` 저장소(2026-12-11 커밋)는 Table 9, `reka-ui` 2.10 이상, VueUse 14.4 기준이며 TypeScript 6.0.3 환경에서 타입 검사와 빌드가 통과했습니다.
> - `cn` 0.5.2는 의존성과 peer가 없고 `Node >=22`만 요구합니다.
> - Node.js 26.15는 모든 패키지의 `engines` 조건을 만족합니다.

---

## Deprecated 점검

deprecated 표시된 권장 패키지는 없습니다.

| 패키지 | 최근 배포 | 위험도 | 내용 |
| --- | --- | --- | --- |
| `typescript` 6.0.3 | 2026-04-16 | 낮음 | 6.x의 마지막 버전 (최신은 7.1, 생태계가 TS 7을 지원하면 업그레이드) |
| `class-variance-authority` | 2024-11-26 | 낮음 | 기능이 거의 완성된 상태이며 `shadcn-vue`가 계속 사용 |
| `@tanstack/vue-form` | 2026-12-13 | 없음 | 활발하게 배포 중 |
| `zod` 4.6.7 | 2026-10-12 | 없음 | 현재 주력 라인 |
| `oxlint`, `eslint-plugin-oxlint` | 2026-12-14 | 없음 | `create-vue`가 ESLint와 함께 자동 포함 |

> `lucide-vue-next`는 npm에서 deprecated로 표시되었고 `@lucide/vue` 사용을 안내합니다. 권장 스택은 처음부터 `@lucide/vue`를 사용합니다.

---

## 라이선스 점검 (GPL 계열 0건)

2026-12-19 예제 프로젝트에 설치된 패키지 550개(하위 의존성 포함)와 `package-lock.json`의 619개 항목을 모두 검사한 결과, **GPL / LGPL / AGPL 라이선스는 0건**입니다.

| 라이선스 | 종류 | 전체 (550) | 앱 의존성 (252) | 비고 |
| --- | --- | ---: | ---: | --- |
| MIT | 허용형 | 424 | 186 | |
| ISC | 허용형 | 60 | 39 | |
| Apache-2.0 | 허용형 | 26 | 8 | |
| BSD-2-Clause, BSD-3-Clause, 0BSD | 허용형 | 25 | 14 | |
| BlueOak-1.0.0 | 허용형 | 9 | 0 | `glob`, `minimatch` 등 개발 도구 |
| `(MIT OR Apache-2.0)` | 허용형 | 1 | 1 | `@maplibre/mlt` |
| CC-BY-4.0 | 허용형(데이터) | 1 | 0 | `caniuse-lite` (빌드 도구용 브라우저 데이터) |
| MPL-2.0 | 약한 카피레프트(파일 단위) | 3 | 3 | `lightningcss` (아래 참고) |
| EPL-2.0 | 약한 카피레프트(파일 단위) | 1 | 1 | `elkjs` (아래 참고) |
| GPL, LGPL, AGPL | 강한 카피레프트 | 0 | 0 | |

- **`lightningcss` (MPL-2.0)**: Vite와 `@tailwindcss/vite`가 빌드 시 CSS를 처리하는 도구로 `dist/` 결과물에는 포함되지 않습니다. `lightningcss` 파일 자체를 수정·배포할 때만 수정본 공개 의무가 발생합니다.
- **`elkjs` (EPL-2.0)**: `@unovis/ts`가 Graph(노드·연결선) 배치에 사용하는 라이브러리입니다. Unovis의 Graph 컴포넌트를 사용하지 않으면 번들에 포함되지 않으며, 포탈 페이지에서는 Graph 차트를 쓰지 않는 것을 권장합니다.
- 라이선스 판단은 법적 자문이 아니며, 외부 배포나 고객 납품 시 법무 담당자 확인을 받습니다.

### 라이선스 검사 자동화

`package.json`의 `scripts`에 아래 항목을 추가하고 `npm run license:check`로 검사합니다 (`npm` 11 이상 필요):

```json
"license:check": "npx --yes license-checker-rseidelsohn@5.0.1 --excludePrivatePackages --summary --failOn \"GPL-2.0;GPL-3.0;LGPL-2.1;LGPL-3.0;AGPL-3.0;GPL-2.0-only;GPL-2.0-or-later;GPL-3.0-only;GPL-3.0-or-later;LGPL-2.1-only;LGPL-2.1-or-later;LGPL-3.0-only;LGPL-3.0-or-later;AGPL-3.0-only;AGPL-3.0-or-later\""
```

- 통과 시 라이선스별 개수 요약 출력 후 종료 코드 `0`, GPL 계열 발견 시 종료 코드 `1`로 중단됩니다.
- 실패 시 `npm ls <패키지>`로 유입 경로를 추적해 제거하거나 대체합니다.
- `--failOn`은 정확한 문자열 일치 기준이므로 `(MIT OR GPL-3.0)` 같은 복합 표기는 요약 출력에서도 `GPL` 문자열 포함 여부를 확인합니다.

---

## 버전 조정 (2개) 및 제외 패키지 (10개)

| 패키지 | 최신 | 결정 | 이유 |
| --- | --- | --- | --- |
| `typescript` | `7.1.2` | **`6.0.3` 사용** | TS 7은 Go 재작성 버전으로 기존 JS 컴파일러 API가 없고 `typescript-eslint`는 `<6.1.0`만 지원. `5.9.3`은 `@vitest/eslint-plugin` (`>=6.0.0`)과 충돌 |
| `@vueuse/core` | `15.1.0` | **`14.4.0` 사용** | `shadcn-vue` 컴포넌트가 `14.4` 기준으로 작성됨 (`15`는 새 메이저 버전) |
| `clsx`, `tailwind-merge` | `2.1.1`, `3.7.3` | **제외** | 최신 `shadcn-vue`가 두 패키지를 합친 `cn` 패키지를 설치하고 `src/lib/utils.ts`에서 사용 |
| `@vue/eslint-config-prettier` | `10.2.0` | **제외** | `create-vue`가 동일 역할의 `eslint-config-prettier`를 포함 (2025-01 이후 업데이트 없음) |
| `lucide-vue-next` | `1.0.0` | **제외** | deprecated 상태 (`@lucide/vue` 사용) |
| `dayjs`, `date-fns` | `1.11.23`, `4.4.0` | **제외** | `shadcn-vue` DatePicker가 쓰는 `@internationalized/date`로 충분 (날짜 계산이 많아지면 추가) |
| `echarts`, `vue-echarts` | `6.1.0`, `8.4.0` | **제외** | Unovis와 역할 중복 (`shadcn-vue` Chart에 맞춰 Unovis 선택) |
| `lodash`, `es-toolkit` | - | **제외** | 최신 JS와 VueUse로 대부분 대체 가능 (필요 시 `es-toolkit` 추가) |

---

## 설치 가이드 (0~12단계)

> 순서를 바꾸거나 단계를 건너뛰면 패키지 버전이 달라질 수 있으므로 순서대로 실행합니다.  
> 아래 프로젝트명 예시는 현재 프로젝트 기준(`portal`, 문서 원문 예시 `admin-frontend`)입니다.

### 0단계. 사전 준비: Node.js와 npm 버전 확인

- `node -v`: `v26.15.x` 이상 `v26.x`
- `npm -v`: `10` 이상 (`license:check` 실행 시 `11` 이상)

```sh
node -v
npm -v
```

### 1단계. 프로젝트 생성 (`create-vue`)

- **bash / cmd**:
  ```sh
  npm create vue@3.20261210.1 -- --ts --router --pinia --vitest --playwright --eslint --prettier --bare portal
  ```
- **Windows PowerShell** (`--`를 따옴표로 감쌈):
  ```powershell
  npm create vue@3.20261210.1 '--' --ts --router --pinia --vitest --playwright --eslint --prettier --bare portal
  ```
- 기본 패키지 설치:
  ```sh
  cd portal
  npm install
  ```

> 설치 끝에 표시되는 `5 moderate severity vulnerabilities`는 테스트 전용 패키지 `@vue/test-utils`의 `glob`, `minimatch` 경고로 앱 번들에는 포함되지 않습니다. `npm audit fix --force`를 실행하면 `@vue/test-utils`가 2.4로 내려가므로 **실행하지 않습니다**.

### 2단계. Node.js 버전 강제

`package.json`:

```json
"engines": {
  "node": ">=26.15.0 <27"
}
```

`.npmrc`:

```ini
engine-strict=true
```

### 3단계. TypeScript 버전 고정 확인

`package.json`의 `devDependencies`에 `"typescript": "~6.0.0"`이 유지되어 있는지 확인합니다.

- `^6.0.0`으로 변경하거나 `npm i -D typescript@latest`, `npx npm-check-updates -u` 같은 일괄 업그레이드는 금지합니다.
- 확인 명령 (`Version 6.0.3` 및 모든 하위 의존성 `6.0.3` 확인):

```sh
npx tsc -v
npm ls typescript
```

### 4단계. 앱 라이브러리 설치

`@vueuse/core`를 이 단계에서 먼저 설치해야 8단계에서 `shadcn-vue`가 15로 올리지 않습니다.

```sh
npm i vue-router@^5.7.6 axios@^1.22.0 @tanstack/vue-query@^5.108.9 @tanstack/vue-form@^1.33.6 zod@^4.6.7 @tanstack/vue-table@^9.3.1 @tanstack/vue-virtual@^3.14.4 vue-sonner@^2.1.0 @unovis/vue@^1.9.0 @unovis/ts@^1.9.0 @vueuse/core@^14.4.0 @internationalized/date@^3.12.4
```

### 5단계. Tailwind CSS 4 설정

```sh
npm i -D tailwindcss@^4.3.5 @tailwindcss/vite@^4.3.5
```

`vite.config.ts`:

```ts
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
```

`src/assets/main.css`:

```css
@import "tailwindcss";
```

### 6단계. 경로 별칭(`@`) 설정

`shadcn-vue` CLI가 루트 `tsconfig.json`에서 `@/*` 별칭을 찾으므로 루트 `tsconfig.json`에 `compilerOptions.paths`를 추가합니다 (`tsconfig.app.json`에는 `baseUrl`을 추가하지 않습니다).

`tsconfig.json`:

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.node.json" },
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.vitest.json" }
  ],
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### 7단계. `shadcn-vue` 초기화

```sh
npx shadcn-vue@2.9.0 init --base reka --style vega --icon-library lucide --font inter --base-color neutral
```

- 생성/변경 사항: `components.json` (`reka-vega`), `src/lib/utils.ts` (`export { cn } from "cn"`), `src/assets/main.css` (Inter 글꼴, `tw-animate-css`, 라이트·다크 테마 변수), `reka-ui` / `@lucide/vue` / `class-variance-authority` / `cn` / `tw-animate-css` 설치
- 참고: 표가 많은 화면을 더 촘촘하게 구성하려면 `--style mira`를 선택할 수 있으며, Inter 글꼴에는 한글이 없어 한글은 OS 기본 글꼴로 표시됩니다.

### 8단계. 컴포넌트 추가 및 ESLint 예외 설정

폼은 `form` 컴포넌트가 아닌 `field` 컴포넌트를 사용합니다.

```sh
npx shadcn-vue@2.9.0 add sidebar field input button table sonner chart
```

- 생성 폴더: `button`, `chart`, `field`, `input`, `label`, `separator`, `sheet`, `sidebar`, `skeleton`, `sonner`, `table`, `tooltip`

`eslint.config.ts`에서 `...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),` 바로 위에 아래 블록을 추가합니다 (미추가 시 `src/components/ui`에서 ESLint 오류 17건 발생):

```ts
  // shadcn-vue가 생성한 컴포넌트(src/components/ui)는 원본 코드를 그대로 유지한다
  {
    name: 'app/shadcn-ui',
    files: ['src/components/ui/**/*.{vue,ts}'],
    rules: {
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
```

### 9단계. 버전 확인 (필수)

```sh
npm ls typescript vue vue-router pinia zod @tanstack/vue-form @vueuse/core reka-ui @lucide/vue tailwindcss cn --depth=0
```

- `invalid`, `ERESOLVE`, `UNMET` 오류가 없고 아래 버전과 일치해야 합니다.
  - `@lucide/vue@1.94.0`, `@tanstack/vue-form@1.33.6`, `@vueuse/core@14.4.0`, `cn@0.5.2`, `pinia@4.1.1`, `reka-ui@2.12.0`, `tailwindcss@4.3.5`, `typescript@6.0.3`, `vue-router@5.7.6`, `vue@3.5.48`, `zod@4.6.7`
- `@vueuse/core`가 `15.x`로 보이면 `npm i @vueuse/core@^14.4.0`으로 되돌립니다.

### 10단계. 앱 연결 코드 작성

- `src/main.ts`: `./assets/main.css` 로드 및 Pinia, Router, `VueQueryPlugin` 등록
- `src/App.vue`: `vue-sonner/style.css` 로드, `<RouterView />` 및 `<Toaster />` 배치
- `src/router/index.ts`: `/` 라우트에 `@/views/HomeView.vue` 연결
- `src/views/HomeView.vue`: 초기 화면(`<h1>You did it!</h1>`)
- `src/__tests__/App.spec.ts`: `HomeView` 렌더링 단위 테스트
- `src/lib/http.ts`: `import.meta.env.VITE_API_BASE_URL` 기반 Axios 인스턴스 (`timeout: 10_000`)
- `env.d.ts`: `ImportMetaEnv` (`VITE_API_BASE_URL`) 타입 선언
- `.env.development`: `VITE_API_BASE_URL=http://localhost:8080/api` (개인 로컬 설정은 `.env.development.local` 사용)

### 11단계. Playwright 브라우저 설치

```sh
npx playwright install
```

> Linux CI 환경에서는 시스템 라이브러리까지 함께 설치하는 `npx playwright install --with-deps`를 사용합니다. (`cdn.playwright.dev` 접속 필요)

### 12단계. 동작 확인 및 Git 관리

| 명령 | 하는 일 | 정상 결과 |
| --- | --- | --- |
| `npm run dev` | 개발 서버 실행 | `VITE v8.4.4 ready`, `http://localhost:3000`에서 `"You did it!"` 표시 |
| `npm run type-check` | `vue-tsc` 타입 검사 | 오류 출력 없이 종료 |
| `npm run lint` | Oxlint, ESLint 순서로 검사 및 자동 수정 | 오류 0건 |
| `npm run format` | Prettier로 `src/` 포맷 | `shadcn-vue` 컴포넌트 포함 정리 완료 |
| `npm run test:unit -- --run` | Vitest 단위 테스트 1회 실행 | `Test Files 1 passed`, `Tests 1 passed` |
| `npm run build` | 타입 검사 후 프로덕션 빌드 | `dist/` 생성 (모듈 2,311개, JS ~177 kB / CSS ~72 kB) |
| `npm run test:e2e` | Playwright E2E 테스트 | Chromium, Firefox, WebKit에서 `h1` `"You did it!"` 확인 |
| `npm run license:check` | 라이선스 점검 | GPL 계열 0건, 종료 코드 `0` |

> `package.json`, `package-lock.json`, `.npmrc`, `components.json`을 포함해 Git에 커밋하며, 팀원은 저장소를 받은 뒤 `npm ci`로 동일한 버전을 설치합니다.

---

## 향후 업그레이드 체크포인트

- **TypeScript 7**: `typescript-eslint`의 peer가 TS 7을 포함하고 `vue-tsc`가 TS 7 지원을 발표하면 업그레이드합니다. 그전까지 `~6.0.0`을 유지합니다.
- **VueUse 15**: `shadcn-vue` 저장소가 VueUse 15로 올라가면 함께 업그레이드합니다. 그전까지 `shadcn-vue` 컴포넌트를 추가할 때마다 9단계 버전 확인을 반복합니다.
- **`@unovis/vue` + `@unovis/ts`**: 항상 같은 버전으로 함께 업그레이드합니다.
- **`oxlint` + `eslint-plugin-oxlint`**: 같은 버전대(`~1.97.0`)로 함께 업그레이드합니다.
- **`prettier`**: `create-vue`가 `3.10.2`로 고정합니다. 업그레이드 시 `npm i -D prettier@<버전>`으로 명시합니다.

## 출처

- **npm 레지스트리**: 각 패키지의 최신 버전, `peerDependencies`, `engines`, deprecated 표시, 배포일 (2026-12-19 조회)
- **shadcn-vue GitHub 저장소**: 컴포넌트 의존성, 의존 패키지 버전, Field·Forms 문서 (2026-12-11 커밋)
