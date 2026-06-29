#!/bin/bash
# 멈추지 않고 계속 실행되도록 set -e 제거 (에러 나도 로그 확인)
export PATH=$PATH:/usr/local/bin:/opt/homebrew/bin
source ~/.nvm/nvm.sh || true

BASE_DIR="/Users/dobedub/Documents/source/ax/virtual-team-shared"
HARNESS_TGZ="/Users/dobedub/Documents/source/ax/frontend-standard-harness/our-team-frontend-collab-kit-1.0.0.tgz"

echo "=== 가상 협업 환경 초기화 ==="
rm -rf "$BASE_DIR"
mkdir -p "$BASE_DIR"

# 1. 원격 저장소 (Remote Repo) 생성
echo "=== 1. 원격 저장소 생성 ==="
mkdir -p "$BASE_DIR/shared-project.git"
cd "$BASE_DIR/shared-project.git"
git init --bare
echo "원격 저장소 생성 완료."

# 2. 팀장 Charlie의 초기 셋업
echo "=== 2. 팀장 Charlie: 프로젝트 초기 셋업 ==="
mkdir -p "$BASE_DIR/charlie"
cd "$BASE_DIR/charlie"
git init
git remote add origin "$BASE_DIR/shared-project.git"

npm init -y > /dev/null
echo "Harness 패키지 설치 중..."
npm install -D "$HARNESS_TGZ" > /dev/null

echo "module.exports = { extends: ['@our-team/frontend-collab-kit/configs/eslint.js'] };" > .eslintrc.cjs

git add .
git commit -m "chore: 프로젝트 초기화 및 하네스 적용"
git push -u origin master
echo "Charlie Push 완료."

# 3. 팀원 Alice의 작업 (컴포넌트 생성 및 실패 커밋 테스트)
echo "=== 3. 팀원 Alice: Header 작업 ==="
cd "$BASE_DIR"
git clone "$BASE_DIR/shared-project.git" alice
cd alice
npm install > /dev/null

echo "[Alice] Header 컴포넌트 스캐폴딩..."
npx frontend-collab-gen component Header src/components

git add .
echo "[Alice] 잘못된 커밋 메시지 시도 ('헤더 만듬')..."
git commit -m "헤더 만듬" || echo "--> [성공적으로 차단됨] Commitlint가 잘못된 메시지를 막았습니다!"

echo "[Alice] 올바른 커밋 메시지로 다시 시도..."
git commit -m "feat: add Header component"
git push origin master
echo "Alice Push 완료."

# 4. 팀원 Bob의 작업 (린트 포맷팅 자동 수정 테스트)
echo "=== 4. 팀원 Bob: Sidebar 작업 ==="
cd "$BASE_DIR"
git clone "$BASE_DIR/shared-project.git" bob
cd bob
npm install > /dev/null

echo "[Bob] Sidebar 컴포넌트 스캐폴딩..."
npx frontend-collab-gen component Sidebar src/components

echo "[Bob] 린트 에러가 발생하는 못생긴 코드 작성..."
echo "const     foo =    'bar';   " > src/ugly.js

git add .
echo "[Bob] 커밋 시도 (Husky가 포맷팅을 강제 교정할 예정)..."
git commit -m "feat: add Sidebar and test auto-formatting"
git push origin master
echo "Bob Push 완료."

# 5. 최종 원격 저장소 히스토리 확인
echo "=== 5. 원격 저장소 (단일 진실 공급원) 최종 히스토리 ==="
cd "$BASE_DIR/shared-project.git"
git log --oneline
