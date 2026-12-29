# account-formatter

[English](./README.md) | 한국어

> 한국 은행·증권사 계좌번호를 포맷하고, 숫자만 추출하고, 마스킹합니다. **의존성 0개**, **ESM + CJS**, **타입 완비**.

```bash
npm install account-formatter
```

```ts
import { format, unformat, mask } from 'account-formatter';

format('3333011234567', { bank: 'kakao' }); // '3333-01-1234567'
unformat('110-123-456789');                  // '110123456789'
mask('110123456789');                        // '********6789'
```

## 왜 만들었나

한국 계좌번호는 **표시 형식이 표준화되어 있지 않습니다.** 은행마다 하이픈 위치가
다르고, 공개된 체크섬도 없습니다. 그래서 이 라이브러리는 두 가지를 분리합니다.

- **숫자는 정확해야 합니다.** `unformat`은 문자열로 받은 숫자를 그대로 돌려줍니다
  ([숫자 대신 문자열로 넘기세요](#숫자-대신-문자열로-넘기세요) 참고).
- **하이픈 위치는 표시용입니다.** `format`은 등록된 은행 패턴이 있을 때만 적용하고,
  없으면 숫자만 반환합니다. 위치를 **추측하지 않고**, **에러를 던지지 않습니다.**
- **마스킹을 기본으로 제공합니다.** `mask`로 계좌번호를 가려서 표시할 수 있습니다.

### 믿어도 되는 것과 아닌 것

- **정확함:** 숫자(문자열로 넘긴 경우)와 마스킹.
- **공식 자료로 확인함:** 기관 코드와 계좌 자릿수. 금융결제원
  [참가기관별 CMS 계좌번호 체계](https://www.cmsedi.or.kr/cms/board/workdata/view/1031)
  (2026-12-07 기준)와 대조했습니다.
- **관습일 뿐임:** 하이픈 위치. 모든 기관에 공통인 공식 표준을 찾지 못했습니다. 그래서
  패턴을 모르는 자릿수는 숫자만 반환합니다.
- **제공하지 않음:** 계좌가 실제로 존재하는지 검증하지 않고, 번호로 은행을 알아내지도
  않습니다.

## API

### `format(value, options?)`

화면 표시용으로 포맷합니다.

```ts
format('110123456789', { bank: 'shinhan' });        // '110-123-456789'
format('110123456789', { bank: 'shinhan', separator: ' ' }); // '110 123 456789'
format('12345678', { groups: [3, 5] });             // '123-45678'  (직접 지정)
format('12345678901234', { bank: 'kdb' });          // '12345678901234' (확정된 패턴 없음 → 숫자만)
format('1234567890', { bank: '한국투자증권' });       // '12345678-90'
```

| 옵션 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `bank` | `string` | – | 은행·증권사의 slug, 이름, 별칭, 또는 3자리 코드. 대소문자와 앞뒤 공백은 무시합니다. |
| `separator` | `string` | `'-'` | 그룹 사이에 넣는 문자. |
| `groups` | `number[]` | – | 그룹 크기 직접 지정. `bank`보다 **우선**합니다. 0 이상의 정수가 아닌 값이 있으면 무시합니다. |

결정 순서: `groups` → 길이가 맞는 `bank` 패턴 → 숫자만.

### `selfFormat(value, groups, separator?)`

`format(value, { groups, separator })`의 단축형입니다. 남는 숫자는 마지막 그룹으로
붙고, 숫자가 모자라면 있는 만큼만 묶습니다.

```ts
selfFormat('123456789', [3, 2, 4]);      // '123-45-6789'
selfFormat('1234567890123', [3, 2, 4]);  // '123-45-6789-0123' (남는 숫자 → 추가 그룹)
selfFormat('12345', [3, 2, 4]);          // '123-45'           (숫자가 모자람)
selfFormat('123456789', [3, 2, 4], ' '); // '123 45 6789'
```

### `unformat(value)`

숫자가 아닌 문자를 모두 제거합니다.

```ts
unformat('110-123-456789'); // '110123456789'
unformat(110123456789);     // '110123456789'
unformat('１１０-123');       // '110123'  (전각 숫자는 ASCII로 변환)
unformat(null);             // ''
```

#### 숫자 대신 문자열로 넘기세요

JavaScript `number`는 맨 앞의 0을 담을 수 없고(라이브러리에 전달되기 전에 이미
사라집니다), `Number.MAX_SAFE_INTEGER`를 넘으면 값이 반올림됩니다. 안전한 정수가
아닌 `number`를 넘기면 모든 함수가 틀린 계좌번호 대신 `''`를 반환합니다.

### `mask(value, range?, char?)`

구분자 위치는 그대로 두고 가운데 숫자를 가립니다. `[start, end]`는 앞/뒤에서
보여 줄 자릿수입니다.

```ts
mask('110123456789');               // '********6789'   (기본값 [0, 4])
mask('110-123-456789');             // '***-***-**6789'
mask('110123456789', [0, 2], '•');  // '••••••••••89'
mask('110123456789', [3, 2]);       // '110*******89'
```

| 인자 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `range` | `[start, end]` | `[0, 4]` | 앞/뒤로 보여 줄 자릿수. |
| `char` | `string` | `'*'` | 가려지는 숫자 하나마다 한 번씩 들어갑니다. |

자릿수가 소수면 내림하고, 음수면 `0`으로 봅니다. 숫자만 가리므로 입력에 섞인
이름 같은 텍스트는 그대로 남습니다.

보여 줄 자릿수가 전체 자릿수 이상이면(`start + end >= 전체 자릿수`) 짧은 번호가
그대로 노출되지 않도록 **모든 숫자를 가립니다.**

```ts
mask('1234');              // '****'
mask('110-123', [3, 3]);   // '***-***'
```

### 입력 중 포맷

`format`에 `bank`를 주면 완성된 번호만 묶습니다. 입력 중에는 숫자만 보이다가
길이가 맞는 순간 구분자가 나타납니다. `selfFormat`은 입력하는 대로 묶습니다. 둘 다
이미 포맷된 값을 받아도 되므로 입력창의 현재 값을 그대로 넘기면 됩니다. 커서 위치는
관리하지 않으므로, 중간을 수정할 때의 커서 복원은 직접 처리해야 합니다.

```ts
format('11012', { bank: 'shinhan' }); // '11012'
selfFormat('11012', [3, 3, 6]);       // '110-12'
selfFormat('110-123', [3, 3, 6]);     // '110-123'
```

### 기관 목록

```ts
import { BANKS } from 'account-formatter';

BANKS; // readonly BankEntry[] — 등록된 모든 은행과 증권사 (`type`으로 구분)
```

## 지원 기관

> ⚠️ **데이터의 한계.** `code`는 금융결제원(KFTC) 공식 기관 코드입니다. 하이픈
> 위치는 대부분 발표된 규격이 아니라 **흔히 쓰이는 관습**이며, 계좌 발급 시기에
> 따라 다를 수 있습니다. 신뢰도가 medium 이상일 때만 패턴을 적용하고, 그 밖의
> 자릿수와 low인 기관은 숫자만 반환합니다. 틀린 정보는 [CONTRIBUTING.md](./CONTRIBUTING.md)를 참고해
> 알려 주세요. 이 표는 `npm run gen:readme`로 자동 생성됩니다.

<!-- BANKS:START -->

### 은행

| Name | slug | code | Example grouping | Confidence |
| --- | --- | --- | --- | --- |
| 카카오뱅크 (KakaoBank) | `kakao` | 090 | 4-2-7 | 🟢 high |
| 신한은행 (Shinhan Bank) | `shinhan` | 088 | 3-3-6 | 🟡 medium |
| KB국민은행 (KB Kookmin Bank) | `kb` | 004 | 6-2-6 | 🟡 medium |
| 우리은행 (Woori Bank) | `woori` | 020 | 4-3-6 | 🟡 medium |
| 하나은행 (Hana Bank) | `hana` | 081 | 3-6-5 | 🟡 medium |
| NH농협은행 (NongHyup Bank) | `nh` | 011 | 3-4-4-2 | 🟡 medium |
| IBK기업은행 (Industrial Bank of Korea) | `ibk` | 003 | 3-6-2-3 / 3-2-7 | 🟡 medium |
| 토스뱅크 (Toss Bank) | `toss` | 092 | 4-4-4 | 🟡 medium |
| 케이뱅크 (KBank) | `kbank` | 089 | 3-3-6 | 🟢 high |
| KDB산업은행 (Korea Development Bank) | `kdb` | 002 | — (clean digits) | ⚪ low |
| SC제일은행 (Standard Chartered Korea) | `sc` | 023 | 3-2-6 | 🟡 medium |
| 한국씨티은행 (Citibank Korea) | `citi` | 027 | 3-5-3-2 | 🟡 medium |
| 수협은행 (Suhyup Bank) | `suhyup` | 007 | 4-4-4 | 🟡 medium |
| 우체국예금 (Korea Post) | `epost` | 071 | 6-2-6 | 🟡 medium |

### 증권사

| Name | slug | code | Example grouping | Confidence |
| --- | --- | --- | --- | --- |
| 한국투자증권 (Korea Investment & Securities) | `kis` | 243 | 8-2 | 🟡 medium |
| iM증권 (iM Securities) | `imsec` | 262 | 4-4-2 | 🟡 medium |
| KB증권 (KB Securities) | `kbsec` | 218 | 3-3-3 | 🟡 medium |

<!-- BANKS:END -->

## 라이선스

MIT
