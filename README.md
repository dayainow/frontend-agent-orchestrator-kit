# @dayainow/frontend-agent-orchestrator-kit

팀의 프론트엔드 코드 컨벤션, 스타일, 아키텍처 패턴을 단일 소스(Single Source of Truth)로 강제하고 관리하기 위한 표준화 하네스 패키지입니다.

단순히 코딩을 도와주는 AI 비서가 아니라, **[기획/디자인 ➔ 컴포넌트 구현 ➔ Mocking ➔ 테스트 ➔ 배포 검증]**으로 이어지는 프론트엔드 파이프라인 전체를 AI 에이전트 군단(하네스)이 자율적으로 수행하고, 개발자는 대시보드와 CI 리포트로 통제하는 **자율주행 프론트엔드 개발 환경**을 목표로 합니다.

```txt
기획/디자인 입력
  -> UI Component Agent
  -> Storybook / Test / MSW / A11y 검증
  -> API Sync Agent
  -> OpenAPI 타입 / API client / Mock 동기화
  -> Release Master Agent
  -> Preview / Lighthouse / Playwright / Bundle 검증
  -> PR Report / CI Block / 배포 판단
```

현재 MVP는 세 가지 에이전트 축을 모두 제공합니다.

- **UI Component Agent**: 컴포넌트, 테스트, Storybook, optional MSW handler 생성 및 검증
- **API Sync Agent**: OpenAPI/Swagger schema 변경 감지, codegen/MSW/test 명령 실행
- **Release Master Agent**: PR/Preview 기준 타입, 린트, 테스트, 빌드, Playwright, Lighthouse, bundle budget 검증

## 기능 (Features)
- 통합 Lint & Format (ESLint, Prettier, Stylelint, Commitlint)
- 패키지 설치 시 `postinstall` 훅을 통한 자동 Husky & Git Hooks 셋업
- 아키텍처 패턴을 따르는 컴포넌트 자동 생성 CLI (Plop.js 기반)
- OpenAPI 기반 API contract sync 에이전트 하네스
- Storybook/test/a11y/MSW를 묶는 UI 컴포넌트 품질 게이트
- PR/Preview 배포를 검증하는 프론트엔드 릴리즈 게이트 에이전트 하네스
- GitHub Actions를 활용한 CI/CD 및 Semantic Release 통합

---

## 처음 적용 A to Z

아래는 이 키트를 처음 쓰는 개발자가 새로운 Next.js 커머스 프로젝트 `commerce-web`에 적용하는 전체 예시입니다.

### 1. 설치와 초기화

각 프론트엔드 애플리케이션 저장소(Consumer Repo)에서 개발 의존성으로 설치합니다.

```bash
cd commerce-web
npm install -D @dayainow/frontend-agent-orchestrator-kit
npx frontend-agent init
```

초기화가 끝나면 프로젝트에 다음 파일이 생깁니다.

```txt
frontend-agent.config.cjs
docs/frontend-agent-commands.md

.agents/
  frontend-release-master.md
  api-sync-agent.md
  ui-component-agent.md

.github/workflows/
  frontend-quality-gate.yml
  api-contract-sync.yml
  ui-component-quality.yml
```

`docs/frontend-agent-commands.md`는 팀원이 매일 보는 명령어 치트시트입니다. 복잡한 전체 명령을 외울 필요 없이 `component`, `sync`, `check`, `all` 네 개를 중심으로 쓰면 됩니다.

### 2. 프로젝트 명령 연결

`frontend-agent.config.cjs`에 프로젝트가 실제로 사용하는 명령과 기준을 연결합니다. 하네스는 공통으로 재사용하고, Storybook, OpenAPI generator, MSW generator, Playwright, Lighthouse 같은 도구는 프로젝트별 명령으로 꽂아 쓰는 구조입니다.

```js
module.exports = {
  project: 'commerce-web',
  framework: 'next-app-router',

  commands: {
    typecheck: 'npm run typecheck',
    lint: 'npm run lint',
    test: 'npm test',
    build: 'npm run build',
  },

  budgets: {
    lighthousePerformance: 90,
    accessibility: 95,
    fcpMs: 1200,
    lcpMs: 2500,
    bundleIncreasePercent: 5,
  },

  openapi: {
    schemaUrl: 'https://api.company.com/openapi.json',
    schemaOutputPath: '.frontend-agent/openapi-schema.json',
    currentHashPath: '.frontend-agent/openapi-current.sha256',
    baselineHashPath: '.frontend-agent/openapi-baseline.sha256',
    failOnChange: true,
    generateCommand:
      'npx openapi-typescript "$FRONTEND_AGENT_OPENAPI_SCHEMA" -o src/shared/api/generated/schema.ts',
    mswCommand: 'npm run generate:msw',
    verifyCommands: {
      typecheck: 'npm run typecheck',
      test: 'npm test',
    },
  },

  components: {
    rootDir: 'src/components',
    commands: {
      typecheck: 'npm run typecheck',
      lint: 'npm run lint',
      test: 'npm test',
      storybook: 'npm run build-storybook',
      accessibility: 'npm run test:a11y',
      msw: 'npm run test:msw',
    },
  },

  preview: {
    provider: 'vercel',
  },
  playwright: {
    command: 'npx playwright test',
  },
  lighthouse: {
    enabled: true,
  },
  bundle: {
    paths: ['.next/static/chunks'],
    baselineBytesFile: '.frontend-agent/bundle-baseline.txt',
  },
};
```

Preview URL은 `preview.url`, `FRONTEND_AGENT_PREVIEW_URL`, `VERCEL_URL` 순서로 감지합니다.

### 3. 기획/디자인에서 컴포넌트 구현까지

상품 카드 시안이 확정되면 UI Component Agent로 컴포넌트를 생성하고 바로 검증합니다.

```bash
npx frontend-agent component ProductCard --path src/components --msw
```

생성되는 파일:

```txt
src/components/ProductCard/ProductCard.tsx
src/components/ProductCard/ProductCard.test.tsx
src/components/ProductCard/ProductCard.stories.tsx
src/components/ProductCard/ProductCard.handlers.ts
src/components/ProductCard/index.ts
```

이 명령은 파일을 만든 뒤 `typecheck`, `lint`, `test`, `storybook`, `accessibility`, `msw` 검증 명령을 실행합니다. 이미 생성된 컴포넌트만 검증하려면 다음을 사용합니다.

```bash
npx frontend-agent ui --component ProductCard --component-path src/components --msw
```

### 4. 백엔드 API 변경 동기화

백엔드 Swagger/OpenAPI가 변경되면 API Sync Agent를 실행합니다.

```bash
npx frontend-agent sync
```

이 명령은 OpenAPI schema를 가져와 정규화된 JSON과 SHA256 hash를 기록하고, 설정된 타입/API client 생성 명령, MSW 생성 명령, typecheck/test 검증 명령을 순서대로 실행합니다.

결과물:

```txt
.frontend-agent/openapi-schema.json
.frontend-agent/openapi-current.sha256
.frontend-agent/api-sync-report.json
.frontend-agent/api-sync-report.md
```

### 5. PR 전 배포 검증

PR을 올리기 전 또는 CI에서 Release Master Agent를 실행합니다.

```bash
npx frontend-agent check
```

이 명령은 `typecheck`, `lint`, `test`, `build`, Playwright, Lighthouse, bundle budget을 기준으로 릴리즈 가능 여부를 판정합니다.

전체 게이트를 한 번에 돌리고 싶으면 다음 명령을 사용합니다.

```bash
npx frontend-agent all
```

결과 리포트는 `.frontend-agent/*.json`, `.frontend-agent/*.md`로 남고, GitHub Actions에서는 Step Summary와 artifact로 확인할 수 있습니다.

### 6. CI에서 자동 실행

`frontend-agent init`이 생성한 GitHub Actions는 PR과 스케줄에 맞춰 각 게이트를 자동 실행합니다.

```txt
.github/workflows/ui-component-quality.yml
  -> src/components/** 변경 시 UI 컴포넌트 품질 게이트 실행

.github/workflows/api-contract-sync.yml
  -> PR, 수동 실행, 평일 스케줄로 API contract sync 실행

.github/workflows/frontend-quality-gate.yml
  -> PR에서 릴리즈 품질 게이트 실행
```

### 7. 명령어 더 짧게 쓰기

`package.json`에 스크립트를 등록하면 팀원들은 더 짧게 사용할 수 있습니다.

```json
{
  "scripts": {
    "agent:component": "frontend-agent component",
    "agent:ui": "frontend-agent ui",
    "agent:sync": "frontend-agent sync",
    "agent:check": "frontend-agent check",
    "agent:all": "frontend-agent all"
  }
}
```

사용 예시:

```bash
npm run agent:component -- ProductCard --path src/components --msw
npm run agent:sync
npm run agent:check
npm run agent:all
```

### 8. 기존 린트/포맷 규칙 연결

필요하다면 각 프로젝트 루트의 설정 파일에서 본 하네스 패키지를 확장합니다.

**.eslintrc.js**

```js
module.exports = {
  extends: ['@dayainow/frontend-agent-orchestrator-kit/configs/eslint'],
};
```

**stylelint.config.js**

```js
module.exports = {
  extends: ['@dayainow/frontend-agent-orchestrator-kit/configs/stylelint'],
};
```

### 9. 한 줄 요약

처음 쓰는 개발자는 아래 흐름만 기억하면 됩니다.

```bash
npx frontend-agent init
npx frontend-agent component ProductCard --path src/components --msw
npx frontend-agent sync
npx frontend-agent check
npx frontend-agent all
```

---

## 🔒 브랜치 보호 정책 가이드 (GitHub Branch Protection)

팀의 조직 구조에 따라 다음 두 가지 권한 모델 중 하나를 선택하여 GitHub Repository Settings -> Branches -> Branch protection rules에 설정하십시오.

### Model A: 수직형 통제 구조 (팀장 - 팀원)
팀장(Maintainer)이 코드 컨벤션을 통제하고 팀원(Contributor)이 제안하는 모델.

- **설정 항목**:
  - `Require a pull request before merging` 체크
  - `Require approvals` 체크 (최소 1명)
  - `Restrict who can push to matching branches` 체크 -> Maintainer 권한 이상을 가진 팀장만 선택
- **효과**: 팀원 누구나 규칙 수정을 제안(PR)할 수 있지만, PR Approve 및 최종 Merge는 오직 팀장만 수행할 수 있습니다.

### Model B: 수평형 자치 구조 (팀원 - 팀원)
모든 팀원이 평등하게 Write 권한을 가지며 집단 지성으로 컨벤션을 관리하는 모델.

- **설정 항목**:
  - `Require a pull request before merging` 체크
  - `Require approvals` 체크 (최소 1명 이상 설정)
  - `.github/CODEOWNERS` 파일을 생성하여 `@dayainow/frontend` 그룹을 리뷰어로 자동 지정
  - `Require review from Code Owners` 체크
- **효과**: main 브랜치로의 직접 푸시는 금지됩니다. 누구나 PR을 올리고 Merge 할 수 있지만, 반드시 동료 1명 이상의 Approve를 받아야만 Merge가 활성화됩니다.
