# 작업 배포 절차 (방시원님 지시, 2026-12-11)

작업이 끝나면 별도 확인 없이 아래 순서로 main 병합과 배포 확인까지 진행합니다.

1. `npx vitest run`, `npm run build` 실행. 하나라도 실패하면 병합하지 않고 오류 원문을 보고합니다.
2. 개발 브랜치(`claude/...`)에 일반 push (force push 금지).
3. PR 생성(없으면) 후 Ready for review 전환, REST로 병합: `gh api -X PUT repos/bangdw-hash/flightbook/pulls/{n}/merge -f merge_method=merge`.
4. main push로 실행되는 `GitHub Pages` 워크플로(`.github/workflows/pages.yml`: npm ci → npm test → npm run build → deploy)가 success인지 `gh api repos/bangdw-hash/flightbook/actions/runs`로 확인.
5. 병합 권한 부족·충돌·워크플로 실패 시 API 오류 원문 그대로 보고합니다.

주의
- 이 환경에서는 github.io와 Pages API(`/pages`)가 차단되어 사이트 직접 접속은 불가 → 워크플로 job 결과로 배포 성공을 판단합니다.
- API Key 등 비밀값은 소스에 넣지 않습니다(`VITE_*`는 GitHub 변수/시크릿으로 관리).
- 커밋·PR에 모델 식별자를 넣지 않습니다.
