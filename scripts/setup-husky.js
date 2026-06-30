#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// CI 환경에서는 훅 설치를 건너뜁니다.
if (process.env.CI) {
  console.log('[Frontend Harness] CI 환경 감지: Husky 설정을 건너뜁니다.');
  process.exit(0);
}

// 이 패키지가 컨슈머에 설치되었는지 판별 (본 패키지 자체의 의존성 설치인지 확인)
const isConsumerEnvironment = path.resolve(__dirname, '../../..').endsWith('node_modules');
if (!isConsumerEnvironment) {
  console.log('[Frontend Harness] 패키지 자체 개발 환경: Husky 설정을 건너뜁니다.');
  process.exit(0);
}

const appRoot = path.resolve(__dirname, '../../../..');

console.log('[Frontend Harness] 컨슈머 프로젝트에 Husky 설정을 시작합니다...');

try {
  // Husky 초기화
  console.log(' - husky install 실행');
  execSync('npx husky install', { cwd: appRoot, stdio: 'inherit' });

  // pre-commit 훅 생성 (lint-staged 실행)
  console.log(' - pre-commit 훅 생성');
  const preCommitHook = 'npx lint-staged';
  execSync(`npx husky add .husky/pre-commit "${preCommitHook}"`, { cwd: appRoot, stdio: 'inherit' });

  // commit-msg 훅 생성 (commitlint 실행)
  console.log(' - commit-msg 훅 생성');
  const commitMsgHook = 'npx --no-install commitlint --edit "$1"';
  execSync(`npx husky add .husky/commit-msg "${commitMsgHook}"`, { cwd: appRoot, stdio: 'inherit' });

  // lint-staged 기본 설정 추가 (컨슈머 package.json이 없는 경우 생성하지는 않지만, 있으면 추가)
  const consumerPkgPath = path.join(appRoot, 'package.json');
  if (fs.existsSync(consumerPkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(consumerPkgPath, 'utf8'));
    let updated = false;

    if (!pkg['lint-staged']) {
      pkg['lint-staged'] = {
        '*.{js,jsx,ts,tsx}': ['eslint --fix', 'prettier --write'],
        '*.{css,scss}': ['stylelint --fix', 'prettier --write'],
        '*.{json,md}': ['prettier --write']
      };
      updated = true;
    }

    if (!pkg.commitlint) {
      pkg.commitlint = {
        extends: ['@dayainow/frontend-agent-orchestrator-kit/configs/commitlint.js']
      };
      updated = true;
    }

    if (updated) {
      fs.writeFileSync(consumerPkgPath, JSON.stringify(pkg, null, 2));
      console.log(' - package.json에 lint-staged 및 commitlint 설정 주입 완료');
    }
  }

  console.log('✅ [Frontend Harness] Husky 및 Git Hooks 셋업이 완료되었습니다.');
} catch (error) {
  console.error('❌ [Frontend Harness] Husky 셋업 중 오류 발생:', error.message);
}
