# @our-team/frontend-collab-kit

팀의 프론트엔드 코드 컨벤션, 스타일, 아키텍처 패턴을 단일 소스(Single Source of Truth)로 강제하고 관리하기 위한 표준화 하네스 패키지입니다.

## 기능 (Features)
- 통합 Lint & Format (ESLint, Prettier, Stylelint, Commitlint)
- 패키지 설치 시 `postinstall` 훅을 통한 자동 Husky & Git Hooks 셋업
- 아키텍처 패턴을 따르는 컴포넌트 자동 생성 CLI (Plop.js 기반)
- GitHub Actions를 활용한 CI/CD 및 Semantic Release 통합

---

## 🚀 빠른 시작 가이드 (Consumer Repo)

이 패키지는 각 프론트엔드 애플리케이션 저장소(Consumer Repo)에서 개발 의존성(devDependencies)으로 설치하여 사용합니다.

```bash
# 1. 패키지 설치
npm install -D @our-team/frontend-collab-kit

# (설치 즉시 postinstall 스크립트가 실행되어 Husky와 Git Hooks가 자동으로 설정됩니다)
```

### 1. ESLint & Prettier & Stylelint 적용
각 프로젝트 루트의 설정 파일에서 본 하네스 패키지를 확장(extends)합니다.

**.eslintrc.js**
```js
module.exports = {
  extends: ['@our-team/frontend-collab-kit/configs/eslint']
};
```

**stylelint.config.js**
```js
module.exports = {
  extends: ['@our-team/frontend-collab-kit/configs/stylelint']
};
```

### 2. CLI 템플릿 스캐폴딩 사용하기
표준 컴포넌트(컴포넌트 로직, 테스트, 스토리북)를 자동 생성하려면 아래 명령어를 실행합니다.

```bash
npx frontend-collab-gen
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
  - `.github/CODEOWNERS` 파일을 생성하여 `@our-team/frontend` 그룹을 리뷰어로 자동 지정
  - `Require review from Code Owners` 체크
- **효과**: main 브랜치로의 직접 푸시는 금지됩니다. 누구나 PR을 올리고 Merge 할 수 있지만, 반드시 동료 1명 이상의 Approve를 받아야만 Merge가 활성화됩니다.
