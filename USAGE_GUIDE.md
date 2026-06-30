# 🛠 Frontend Collaboration Kit - 전체 사용 가이드

본 패키지(`@dayainow/frontend-agent-orchestrator-kit`)는 프론트엔드 팀원 간의 코드 스타일을 일치시키고, 반복되는 보일러플레이트 작성을 최소화하며, 안정적인 협업 환경을 구축하기 위한 '단일 진실 공급원(Single Source of Truth)'입니다.

이 가이드는 팀원들이 실제 실무에서 이 패키지를 어떻게 활용하는지 A to Z를 설명합니다.

---

## 1. 프로젝트 적용 및 초기 설정

새로운 리액트/프론트엔드 프로젝트를 시작할 때, 또는 기존 프로젝트에 도입할 때 수행하는 단계입니다.

### 1-1. 패키지 설치
각 프론트엔드 프로젝트(Consumer Repo)에 개발 의존성으로 설치합니다.
```bash
npm install -D @dayainow/frontend-agent-orchestrator-kit
```
> **💡 매직 포인트**: 설치가 완료됨과 동시에 `postinstall` 스크립트가 실행되어, 현재 프로젝트의 `.git/hooks` 폴더에 Husky 설정이 자동으로 구성됩니다. 팀원들은 별도로 git hook을 세팅할 필요가 없습니다.

### 1-2. 설정 파일 확장(Extends)
개별 프로젝트의 린터 설정 파일에서 하네스의 설정을 불러옵니다.

**`.eslintrc.cjs` (또는 `.eslintrc.js`)**
```javascript
module.exports = {
  // 하네스의 ESLint 설정을 그대로 상속받습니다.
  extends: [require.resolve('@dayainow/frontend-agent-orchestrator-kit/configs/eslint.js')],
  parserOptions: {
    project: ['./tsconfig.json'],
    tsconfigRootDir: __dirname,
  },
};
```

**`.prettierrc.cjs`**
```javascript
module.exports = require('@dayainow/frontend-agent-orchestrator-kit/configs/prettier.js');
```

**`stylelint.config.js`**
```javascript
module.exports = {
  extends: ['@dayainow/frontend-agent-orchestrator-kit/configs/stylelint.js']
};
```

---

## 2. 개발 환경 최적화 (VSCode)

팀원들의 생산성을 극대화하기 위해, 파일을 저장할 때마다 자동으로 포맷팅과 린트 에러가 수정되도록 설정합니다.

프로젝트 루트에 `.vscode/settings.json` 파일을 만들고 아래 내용을 추가하여 팀원들과 공유(Git Commit)하세요.
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.fixAll.stylelint": "explicit"
  },
  "eslint.validate": ["javascript", "javascriptreact", "typescript", "typescriptreact"]
}
```

---

## 3. 코드 작성 및 스캐폴딩 (CLI 도구 활용)

새로운 컴포넌트를 만들 때마다 파일 4개(`tsx`, `test`, `stories`, `index`)를 일일이 만들고 보일러플레이트를 복사/붙여넣기 할 필요가 없습니다.

**컴포넌트 자동 생성 명령어:**
```bash
npx frontend-collab-gen
```
또는 인자를 직접 전달하여 빠르게 생성:
```bash
npx frontend-collab-gen component MyButton src/components
```

**결과물:**
명령어 한 줄로 다음 파일들이 팀 컨벤션에 맞는 기본 코드로 자동 생성됩니다.
- `src/components/MyButton/MyButton.tsx` (컴포넌트 본체)
- `src/components/MyButton/MyButton.test.tsx` (단위 테스트)
- `src/components/MyButton/MyButton.stories.tsx` (스토리북)
- `src/components/MyButton/index.ts` (모듈 내보내기)

---

## 4. 릴리즈 게이트 에이전트 하네스

`frontend-agent`는 여러 Next.js/React 프로젝트에 공통으로 적용할 수 있는 PR 품질 게이트입니다. AI가 판정을 대신하는 구조가 아니라, 타입 체크/린트/테스트/빌드/Playwright/Lighthouse/번들 예산처럼 재현 가능한 결과를 먼저 모으고 리포트를 생성합니다.

### 4-1. 프로젝트 초기화

Consumer Repo 루트에서 실행합니다.

```bash
npx frontend-agent init
```

생성 파일:

- `frontend-agent.config.cjs`
- `.github/workflows/frontend-quality-gate.yml`
- `.github/workflows/api-contract-sync.yml`
- `.github/workflows/ui-component-quality.yml`
- `.agents/frontend-release-master.md`
- `.agents/api-sync-agent.md`
- `.agents/ui-component-agent.md`

### 4-2. 설정 파일 수정

프로젝트의 실제 명령어와 주요 라우트, 성능 예산을 입력합니다.

```javascript
module.exports = {
  project: 'commerce-web',
  framework: 'next-app-router',
  routes: ['/', '/login', '/checkout'],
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

### 4-3. 실행

```bash
npx frontend-agent run release
```

결과물:

- `.frontend-agent/release-report.json`
- `.frontend-agent/release-report.md`
- GitHub Actions Step Summary

실패 기준:

- 설정된 명령어가 non-zero exit code로 종료
- Lighthouse 성능/접근성 점수가 예산보다 낮음
- FCP/LCP가 예산보다 느림
- 번들 크기 또는 증가율이 예산을 초과

Preview URL은 `preview.url`, `FRONTEND_AGENT_PREVIEW_URL`, `VERCEL_URL` 순서로 감지합니다.

---

## 5. API Contract Sync 에이전트

백엔드 Swagger/OpenAPI가 바뀌었을 때 프론트엔드 타입, API client, MSW mock, 통합 테스트가 같이 움직이게 만드는 하네스입니다.

### 5-1. 설정

`frontend-agent.config.cjs`의 `openapi` 섹션을 프로젝트에 맞게 수정합니다.

```javascript
module.exports = {
  openapi: {
    schemaUrl: 'https://api.example.com/openapi.json',
    // schemaPath: './openapi.json',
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
};
```

### 5-2. 실행

```bash
npx frontend-agent run api-sync
```

결과물:

- `.frontend-agent/openapi-schema.json`
- `.frontend-agent/openapi-current.sha256`
- `.frontend-agent/api-sync-report.json`
- `.frontend-agent/api-sync-report.md`

동작 방식:

- `schemaUrl` 또는 `schemaPath`에서 OpenAPI 스키마를 읽습니다.
- JSON key를 정렬한 안정적인 문자열로 변환한 뒤 SHA256 hash를 계산합니다.
- `baselineHashPath`가 있으면 현재 hash와 비교합니다.
- `failOnChange: true`일 때 hash가 달라지면 CI를 실패시킵니다.
- `generateCommand`, `mswCommand`, `verifyCommands`를 순서대로 실행합니다.

생성 명령에는 `FRONTEND_AGENT_OPENAPI_SCHEMA`와 `FRONTEND_AGENT_OPENAPI_HASH` 환경 변수가 전달됩니다.

---

## 6. UI Component Quality 에이전트

기획서나 Figma 시안을 보고 만든 컴포넌트가 팀 표준 구조, Storybook, 테스트, 접근성, MSW mock까지 갖췄는지 확인하는 하네스입니다.

### 6-1. 컴포넌트 생성

```bash
npx frontend-agent create component ProductCard --path src/components
```

MSW handler까지 같이 만들려면:

```bash
npx frontend-agent create component ProductCard --path src/components --require-msw
```

생성 파일:

- `src/components/ProductCard/ProductCard.tsx`
- `src/components/ProductCard/ProductCard.test.tsx`
- `src/components/ProductCard/ProductCard.stories.tsx`
- `src/components/ProductCard/index.ts`
- `src/components/ProductCard/ProductCard.handlers.ts` (`--require-msw` 사용 시)

### 6-2. 설정

```javascript
module.exports = {
  components: {
    rootDir: 'src/components',
    requireMsw: false,
    targets: [
      { name: 'ProductCard', path: 'src/components', requireMsw: true },
    ],
    commands: {
      typecheck: 'npm run typecheck',
      lint: 'npm run lint',
      test: 'npm test',
      storybook: 'npm run build-storybook',
      accessibility: 'npm run test:a11y',
      msw: 'npm run test:msw',
    },
  },
};
```

### 6-3. 실행

```bash
npx frontend-agent run ui-component
```

특정 컴포넌트만 검증:

```bash
npx frontend-agent run ui-component --component ProductCard --component-path src/components --require-msw
```

결과물:

- `.frontend-agent/ui-component-report.json`
- `.frontend-agent/ui-component-report.md`

검증 기준:

- 컴포넌트 본체 파일 존재
- 테스트 파일 존재
- Storybook story 파일 존재
- barrel export 파일 존재
- `requireMsw` 사용 시 MSW handler 파일 존재
- 설정된 typecheck/lint/test/Storybook/a11y/MSW 명령 성공

---

## 7. 커밋 및 협업 (Git Workflow)

팀원이 작업을 마치고 Git 커밋을 생성할 때, 하네스가 코드를 깐깐하게 검사합니다.

### 7-1. Lint-Staged (Pre-commit)
```bash
git add .
git commit -m "feat: add MyButton component"
```
커밋을 엔터 치는 순간! **Husky**가 개입하여 변경된 파일들에 대해서만 검사를 수행합니다.
1. `eslint --fix` 가 실행되어 자동으로 고칠 수 있는 코드를 고칩니다.
2. `prettier --write` 가 실행되어 코드 스타일을 예쁘게 정렬합니다.
3. 린트 에러(Error)가 남아있다면 **커밋이 취소**됩니다. (경고(Warn)는 통과)

### 7-2. Commitlint (Commit-msg)
커밋 메시지 또한 'Conventional Commits' 규칙(feat, fix, chore 등)을 따르는지 검사합니다.
- ❌ `git commit -m "버튼 컴포넌트 추가"` -> **실패 (Reject)**
- ✅ `git commit -m "feat: 버튼 컴포넌트 추가"` -> **성공**

---

## 8. 팀 컨벤션 업데이트 (버전 배포)

프로젝트를 진행하다 보면 "우리 이 규칙은 끄는 게 좋겠어" 혹은 "새로운 린트 플러그인을 도입하자"라는 논의가 발생합니다.
이때 개별 프로젝트에서 규칙을 덮어쓰지(Override) 않고, **Harness 패키지 자체를 업데이트**해야 합니다.

1. 팀원 누구나 `frontend-agent-orchestrator-kit` 저장소를 Clone 하여 코드를 수정합니다.
2. 수정한 내용에 대해 PR(Pull Request)을 올립니다.
3. 다른 팀원의 **Approve(승인)**를 받으면 Main 브랜치에 병합(Merge)됩니다.
4. 병합되면 GitHub Actions(CI/CD)가 이를 감지하여 새로운 버전표(예: `1.0.1` -> `1.1.0`)와 함께 npm 레지스트리에 자동 배포합니다.
5. 각 프로젝트에서는 `npm update @dayainow/frontend-agent-orchestrator-kit` 명령어로 최신 룰을 내려받습니다.

---
🚀 **단일 진실 공급원(SSOT)** 모델을 통해 이제 모든 프론트엔드 레포지토리가 완벽하게 동일한 퀄리티와 코드 스타일을 유지하게 됩니다!
