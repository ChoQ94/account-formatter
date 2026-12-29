# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> 이 문서는 한국어로 작성되어 있으며, 이 저장소를 처음 보는 사람도 이해할 수 있도록 쉽게 설명합니다.

## 이 프로젝트가 무엇인가요

`account-formatter` 는 **한국 은행·증권사 계좌번호를 보기 좋게 정리(format)하고, 숫자만 추출(unformat)하고, 가려서(mask) 표시**하는 작은 npm 라이브러리입니다.

- **외부 의존성이 전혀 없습니다** (zero-dependency) — 순수 TypeScript/JS 코드만 사용합니다.
- **ESM과 CJS를 모두 지원**합니다 (`.mjs` + `.cjs`).
- **타입 정의 파일(.d.ts)이 완비**되어 있어 TypeScript에서 자동완성이 됩니다.

공개 API (전부 [src/index.ts](src/index.ts) 에서 내보냅니다):

| 함수 | 역할 |
| --- | --- |
| `format(value, { bank?, separator?, groups? })` | 화면 표시용 포맷팅 (예: `1234567890` → `123-45-67890`). 보기 좋게 만드는 용도일 뿐입니다. |
| `selfFormat(value, groups, separator?)` | `format(value, { groups, separator })` 의 위치 인자 단축형. 사용자가 직접 그룹 크기를 지정 (예: `selfFormat('123456789', [3,2,4])` → `123-45-6789`). 남는 숫자는 마지막 그룹으로 붙습니다(+@). |
| `unformat(value)` | 숫자가 아닌 문자를 전부 제거 (정확함의 기준). |
| `mask(value, [start, end]?, char?)` | 가운데 자릿수를 가림. `[start, end]` = 앞/뒤로 보일 자릿수(기본 `[0, 4]`), `char` 기본값 `*`. 보일 자릿수가 전체 자릿수 이상이면 전부 가립니다 (`1234` → `****`). |
| `BANKS` | 등록된 은행·증권사 목록 (읽기 전용 배열). `type` 이 `'bank'` 또는 `'securities'`. |

## 핵심 원칙: "많이 보여주기"보다 "정직하게 보여주기"

이 라이브러리는 **금융(fintech) 라이브러리**입니다. 그래서 **추측한 포맷을 마치 정확한 것처럼 보여주면 안 됩니다.** 코드를 수정할 때 이 원칙을 반드시 지켜주세요.

1. **숫자는 진실이다 (authoritative).** `unformat` 은 항상 100% 정확합니다. 숫자만 추출하는 작업에는 애매함이 없습니다.
2. **하이픈 위치는 꾸밈일 뿐이다 (cosmetic, best-effort).** `format` 은 검증된 은행 패턴이 있을 때만 그 패턴을 적용하고, 없으면 그냥 숫자만 그대로 반환합니다. **절대 하이픈 위치를 추측하지 않고, 절대 에러를 던지지 않습니다.**
3. **존재 여부는 알 수 없다.** 한국 계좌번호에는 공개된 체크섬(IBAN이나 카드의 Luhn 같은 것)이 없습니다. 그래서 이 라이브러리는 "이 계좌가 실제로 존재하는지"를 검증하지 않습니다 (그런 척하는 함수도 두지 않습니다).

## 디렉터리 구조

```
src/
  index.ts        # 공개 API 모음 (re-export만 함, 커버리지 대상에서 제외)
  format.ts       # format() + selfFormat(): groups → bank 패턴 → 깨끗한 숫자(fallback) 순서로 결정
  unformat.ts     # unformat(): 숫자가 아닌 문자 제거
  normalize.ts    # unformat/mask 공용 입력 정리 (전각 숫자 → ASCII, 안전하지 않은 number → ''). 내부 전용
  mask.ts         # mask(): 숫자만 가리고, 구분자(하이픈 등)는 위치 그대로 유지
  registry.ts     # slug + code + name + nameEn + alias 를 Map으로 색인 (대소문자·앞뒤 공백 무시, 앞의 0이 빠진 코드는 찾지 않음). BANKS 만 공개, getBank 는 format 전용 내부 헬퍼
  types.ts        # 모든 공개 타입 (런타임 코드 없음, 커버리지 대상에서 제외)
  data/banks.ts   # 은행 데이터 원본 — 아래 "은행 데이터 출처" 섹션을 꼭 읽으세요
test/             # vitest, 모듈당 테스트 파일 1개씩 + banks.test.ts (전 기관 패턴을 손으로 적은 기대값과 대조)
scripts/gen-readme-table.ts  # banks.ts로부터 README.md / README.ko.md의 은행·증권사 표를 자동 생성
scripts/smoke.cjs  # 빌드된 패키지를 CJS/ESM 양쪽으로 불러와 확인 (Node 18+ 에서 실행 가능)
```

소스 코드는 ESM이며 import 경로에 `.js` 확장자를 명시적으로 붙여야 합니다 (`verbatimModuleSyntax` 설정 때문). 타입만 가져올 때는 반드시 `import type` 을 사용하세요.

### `format` 의 동작 방식 (한눈에 보기)

[src/format.ts](src/format.ts) 의 결정 순서는 다음과 같습니다. 위에서부터 먼저 맞는 것을 사용합니다:

1. `options.groups` 가 주어지면 → 그 그룹 크기를 그대로 사용 (항상 최우선).
2. `options.bank` 가 주어지면 → 그 은행 패턴 중 **숫자 길이가 일치하는** 것을 사용.
3. 둘 다 없거나 맞는 패턴이 없으면 → **그냥 숫자만** 반환 (틀린 추측보다 안전).

## 은행 데이터 출처 (중요 — `src/data/banks.ts` 를 건드리기 전에 꼭 읽으세요)

한국에는 **계좌번호를 화면에 *어떻게 표시*하는지(하이픈을 어디에 넣는지)에 대한 공식적이고 기계가 읽을 수 있는 표준이 없습니다.** 그래서 각 은행 항목(`BankEntry`)은 신뢰도가 전혀 다른 두 종류의 데이터를 구분해서 담습니다.

### `code` — 공식, 검증 가능

3자리 코드는 **금융결제원(KFTC) 표준 기관 코드**입니다. 은행 간 송금에 쓰이는 바로 그 공동코드입니다 (예: `004` KB국민, `088` 신한, `011` 농협, `020` 우리, `081` 하나, `090` 카카오뱅크, `092` 토스뱅크). 업계 표준이고 안정적이며 널리 공개되어 있으니 **신뢰해도 됩니다.** 코드와 계좌 자릿수는 금융결제원 [참가기관별 CMS 계좌번호 체계](https://www.cmsedi.or.kr/cms/board/workdata/view/1031)(2026-12-07 기준)와 대조했습니다. 이 표의 하이픈은 점번호·과목·일련번호 같은 항목 경계라서 실제 표시 형식과 다를 수 있습니다. 코드는 레지스트리 안에서 중복되면 안 됩니다 (테스트로 강제됨). **코드를 임의로 지어내지 마세요.**

### `patterns` — 대부분 관습, 공통 공식 표준 없음

표시용 그룹핑(`patterns`)은 **현행(현재) 계좌번호의 흔히 관찰되는 관습**입니다. 실제 사례(은행 앱/명세서/이체 화면)와, 커뮤니티 편집 문서인 [나무위키 "계좌번호"](https://namu.wiki/w/계좌번호)(2024-12-31 기준)와 교차검증해서 가져온 것이지, 대부분 은행이 공식 발표한 데이터가 아닙니다 (예외는 `source: 'official'`). 같은 은행 안에서도 계좌 발급 시기에 따라 형식이 다를 수 있습니다.

그래서 모든 항목에는 다음 태그가 붙습니다:

- `confidence`: `high` | `medium` | `low` (신뢰도)
- `source`: `official` | `observed` | `community` (출처 — 나무위키 기반은 `community`)

**정책 (테스트로 강제됨):** 그룹핑은 `confidence` 가 `medium` 이상일 때만 단언합니다. `low` 인 은행은 `patterns: []` (빈 배열)로 출시해서, `format()` 이 틀릴 수 있는 그룹핑 대신 **그냥 깨끗한 숫자**를 반환합니다. **현행 형식만 단언**하고, 합병·전산개편 이전의 구계좌(legacy) 그룹핑은 일부러 단언하지 않습니다 (깨끗한 숫자로 fallback).

현재 등록된 기관 (`type: 'bank'` 14개, `type: 'securities'` 3개, 모두 현행 형식 기준):

- `high` — kakao(13자리 4-2-7), kbank(12자리 3-3-6, `official`: 금융결제원 표에 "포맷 : 3-3-6" 명시).
- `medium` / `observed` — shinhan(12자리 3-3-6), kb(14자리 6-2-6), woori(13자리 4-3-6), hana(14자리 3-6-5), nh(13자리 3-4-4-2), epost(14자리 6-2-6만. 12·13자리는 단언하지 않음).
- `medium` / `community` (나무위키) — ibk(14자리 3-6-2-3·12자리 3-2-7), toss(12자리 4-4-4), sc(11자리 3-2-6), citi(13자리 3-5-3-2), suhyup(12자리 4-4-4. "수협" 별칭은 수협은행 007이고, 수협중앙회는 030으로 분리됨).
- `medium` / `official` (증권사 자사 안내) — kis 한국투자증권(10자리 8-2), imsec iM증권(10자리 4-4-2), kbsec KB증권(9자리 3-3-3만. 11자리는 구조가 두 가지라 단언하지 않음).
- `low` / `patterns: []` — kdb(산업은행): 14자리지만 출처마다 그룹핑이 달라 단언하지 않음.

이 그룹핑들은 **사람의 검증이 필요**합니다 (로드맵 Phase 3). 잠정적인 값으로 다뤄주세요. 수정·추가는 [CONTRIBUTING.md](CONTRIBUTING.md) 절차를 따르며, 근거 제시(실제 가린 예시 또는 공식 출처)와 위 두 규칙(유효한 코드, groups 합 = length) 준수가 필요합니다.

## 자주 쓰는 명령어

```bash
npm run build      # tsdown → dist 생성 (ESM .mjs + CJS .cjs + .d.mts/.d.cts)
npm test           # vitest run (테스트 1회 실행)
npm run test:watch # vitest 감시 모드 (개발 중 자동 재실행)
npm run coverage   # vitest + v8 커버리지, 90% 임계값 (CI 통과 조건)
npm run typecheck  # tsc --noEmit, strict 타입 검사
npm run lint       # biome check (린트 + 포맷 검사)
npm run check      # biome check --write (자동 수정)
npm run publint    # exports 맵 검증 (CI 통과 조건)
npm run attw       # ESM + CJS 환경에서 타입이 올바르게 잡히는지 검증 (CI 통과 조건)
npm run smoke      # 빌드 결과를 CJS + ESM으로 실제 로드해 확인 (build 이후 실행)
npm run gen:readme # banks.ts로부터 README.md / README.ko.md의 지원 은행 표를 다시 생성
```

**테스트 한 개만 실행하고 싶을 때:**

```bash
npx vitest run test/format.test.ts          # 특정 파일만
npx vitest run -t "reveals the last 4"      # 테스트 이름(설명)으로 필터
```

공개 동작을 바꿨다면 changeset을 추가하세요: `npx changeset`. 그리고 `src/data/banks.ts` 를 수정했다면 README 표가 어긋나지 않도록 반드시 `npm run gen:readme` 를 실행하세요.

## 규칙과 주의사항 (gotchas)

- **런타임 의존성 0개 유지** — `package.json` 의 `dependencies` 는 항상 비어 있어야 합니다. 모든 도구는 `devDependencies` 에 넣습니다.
- **`format` 은 절대 에러를 던지지 않음** — 모르는 은행 / 맞는 패턴 없음 / 길이 불일치, 이 모든 경우에 깨끗한 숫자로 fallback 합니다. `format.ts` 를 수정할 때 이 성질을 유지하세요.
- **빌드 결과물 이름**: ESM은 `.mjs`, CJS는 `.cjs`. `exports` 맵과 publint/attw가 이 이름에 의존합니다. `tsdown.config.ts` 를 바꾸면 두 가지(publint, attw)를 다시 검증하세요.
- **`tsdown` 은 `unrun`(devDep)이 있어야** TS 설정을 읽습니다. 제거하지 마세요.
- **`@types/node` 는 오직 `scripts/`·설정 파일 타입 체크용**입니다. `src/` 안에서는 Node API를 쓰면 안 됩니다 (배포되는 타입에 새어 들어가서 zero-dependency 약속을 깹니다).
- **버전이 `0.0.0` 인 것은 의도된 것**입니다 — changesets 부트스트랩용이며, 첫 릴리스에서 `0.1.0` 으로 계산됩니다. `0.1.0` 으로 "고치지" 마세요.
- **퍼블리싱은 npm provenance** 를 사용합니다 (`publishConfig.provenance` + `release.yml` 의 `id-token: write`). 저장소 시크릿으로 `NPM_TOKEN` 이 필요합니다.

## CI 통과 조건

[.github/workflows/ci.yml](.github/workflows/ci.yml) 은 PR마다 다음을 순서대로 실행하며, 하나라도 실패하면 머지가 막힙니다:

`npm run lint` → `npm run typecheck` → `npm run coverage` (90% 미만이면 실패) → README 은행 표 일치 확인 → `npm run build` → `npm run publint` → `npm run attw` → `npm run smoke` (Node 18/20/22/24)

`main` 푸시 때는 [release.yml](.github/workflows/release.yml) 이 같은 검사를 먼저 통과한 뒤에만 배포 단계로 넘어갑니다. 공개 동작이나 README를 바꾸면 [README.md](README.md) 와 [README.ko.md](README.ko.md) 를 함께 수정하세요.

로컬에서 푸시 전에 위 명령들을 돌려보면 CI 실패를 미리 잡을 수 있습니다.
