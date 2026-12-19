# study

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev)

```sh
# Install browsers for the first run
npx playwright install

# When testing on CI, must build the project first
npm run build

# Runs the end-to-end tests
npm run test:e2e
# Runs the tests only on Chromium
npm run test:e2e -- --project=chromium
# Runs the tests of a specific file
npm run test:e2e -- tests/example.spec.ts
# Runs the tests in debug mode
npm run test:e2e -- --debug
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

---

# 스터디 페이지 프론트엔드 기술 스택 최종 버전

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
- **`elkjs` (EPL-2.0)**: `@unovis/ts`가 Graph(노드·연결선) 배치에 사용하는 라이브러리입니다. Unovis의 Graph 컴포넌트를 사용하지 않으면 번들에 포함되지 않으며, 스터디 페이지에서는 Graph 차트를 쓰지 않는 것을 권장합니다.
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
> 아래 프로젝트명 예시는 현재 프로젝트 기준(`study`, 문서 원문 예시 `admin-frontend`)입니다.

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
  npm create vue@3.20261210.1 -- --ts --router --pinia --vitest --playwright --eslint --prettier --bare study
  ```
- **Windows PowerShell** (`--`를 따옴표로 감쌈):
  ```powershell
  npm create vue@3.20261210.1 '--' --ts --router --pinia --vitest --playwright --eslint --prettier --bare study
  ```
- 기본 패키지 설치:
  ```sh
  cd study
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
| `npm run dev` | 개발 서버 실행 | `VITE v8.4.4 ready`, `http://localhost:5173`에서 `"You did it!"` 표시 |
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
