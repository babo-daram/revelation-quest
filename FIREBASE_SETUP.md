# Google 로그인 + 클라우드 저장 설정 가이드 (Firebase 무료 요금제)

이 가이드대로 하면 **결제 수단 등록 없이** Google 로그인과 중앙 저장을 켤 수 있습니다.
소요 시간: 약 15분 · 필요한 것: Google 계정 1개 (GitHub 계정과 달라도 됨)

---

## 0. 무료 요금제(Spark) 범위 — 요금이 나오지 않는 이유

| 기능 | 무료 한도 | 이 게임에서 쓰는 양 |
|---|---|---|
| Google 로그인 (Authentication) | 소셜 로그인 무료 | 로그인할 때만 |
| 저장 공간 (Cloud Firestore) | 1 GiB | 플레이어 1명: 시작 약 6 KB, 1년 매일 플레이해도 약 200 KB → 수천 명 |
| 쓰기 | 하루 20,000회 | 진행 후 5초 뒤 묶어서 1회 저장 → 하루 수백 명 플레이 가능 |
| 읽기 | 하루 50,000회 | 로그인할 때, 탭으로 돌아올 때 1회 |

- Spark 요금제는 **결제 정보를 입력하지 않으므로 요금이 청구되지 않습니다.**
- 한도를 넘으면 그날(또는 그 기간)은 클라우드 저장만 멈추고, 게임은 각자 브라우저에 계속 저장됩니다. 다음 날 자동으로 다시 동기화됩니다.
- ⚠️ 콘솔에서 **"Blaze로 업그레이드"** 버튼은 누르지 마세요. 이 게임에는 필요 없습니다.

---

## 1. Firebase 프로젝트 만들기

1. https://console.firebase.google.com 접속 → Google 계정으로 로그인
2. **프로젝트 만들기** (Create a project)
3. 프로젝트 이름: `revelation-quest` → 계속
4. **Google 애널리틱스: 사용 안 함**으로 끄기 → 프로젝트 만들기
5. 완료되면 **계속** → 프로젝트 화면으로 이동

> 왼쪽 아래 요금제 표시가 **Spark**(또는 "무료")인지 확인하세요.

---

## 2. Google 로그인 켜기

1. 왼쪽 메뉴 **빌드(Build) → Authentication** → **시작하기**
2. **Sign-in method** 탭 → **Google** 선택
3. **사용 설정** 스위치 켜기
4. 프로젝트의 공개용 이름: `REVELATION QUEST` (로그인 창에 표시됨)
5. 프로젝트 지원 이메일: 본인 이메일 선택 → **저장**

---

## 3. 게임 주소를 승인 도메인에 추가

Firebase는 미리 등록한 주소에서만 로그인을 허용합니다.

1. **Authentication → 설정(Settings) 탭 → 승인된 도메인(Authorized domains)**
2. **도메인 추가** → `babo-daram.github.io` 입력 → 추가
   - `localhost`는 기본으로 들어 있어서 `npm run dev`로 테스트할 때도 로그인됩니다.
   - 주소 뒤의 `/revelation-quest`는 넣지 않습니다. 도메인만 넣습니다.

---

## 4. 저장소(Cloud Firestore) 만들기 + 보안 규칙

1. 왼쪽 메뉴 **빌드 → Firestore Database** → **데이터베이스 만들기**
2. 에디션을 묻는다면 **Standard**
3. 위치: **asia-northeast3 (Seoul)** → 다음
   - ⚠️ 위치는 나중에 바꿀 수 없습니다.
4. **프로덕션 모드로 시작** → 만들기
5. 만들어지면 **규칙(Rules)** 탭으로 이동
6. 기존 내용을 모두 지우고, 이 프로젝트의 **`firestore.rules` 파일 내용 전체**를 붙여넣기 → **게시(Publish)**

이 규칙은 "로그인한 사람은 자기 기록만 읽고 쓸 수 있다"는 뜻입니다. 다른 사람의 기록은 읽을 수도, 덮어쓸 수도 없습니다.

---

## 5. 웹 앱 등록 + 설정값을 게임에 넣기

1. 왼쪽 위 **프로젝트 개요** 옆 ⚙️ → **프로젝트 설정**
2. **일반** 탭 맨 아래 **내 앱** → 웹 아이콘 **`</>`** 클릭
3. 앱 닉네임: `revelation-quest-web`
   - "Firebase 호스팅도 설정" 체크는 **하지 않음** (GitHub Pages를 쓰므로)
4. **앱 등록** → 화면에 나온 `firebaseConfig` 중 아래 4개를 복사
5. 이 프로젝트의 **`src/firebase-config.js`** 를 열어 붙여넣기:

```js
export const firebaseConfig = {
  apiKey: 'AIza....',                         // ← 복사한 값
  authDomain: 'revelation-quest-xxxx.firebaseapp.com',
  projectId: 'revelation-quest-xxxx',
  appId: '1:1234567890:web:abcdef...',
};
```

> 이 값들은 비밀번호가 아니라 "어느 Firebase 프로젝트인지" 알려 주는 공개 정보라 GitHub에 올려도 됩니다.
> 실제 보호는 4단계의 보안 규칙과 3단계의 승인 도메인이 담당합니다.

---

## 6. 배포

PowerShell(프로젝트 폴더)에서:

```powershell
git add .
git commit -m "Google 로그인 + 클라우드 저장"
git push
```

GitHub **Actions** 탭에서 초록 체크가 뜨면 https://babo-daram.github.io/revelation-quest/ 에서 확인합니다.

---

## 7. 동작 확인

1. 게임 → **게임 설정 → ☁️ 클라우드 저장 → Google로 로그인**
2. "✅ 클라우드에 저장됨"이 보이면 성공
3. Firebase 콘솔 **Firestore Database → 데이터** 탭에 `saves` → (긴 ID) 문서가 생겼는지 확인
4. 시크릿 창으로 게임을 열고 첫 화면의 **Google로 로그인해서 이어 하기** → 기록이 그대로 나오면 완료

---

## 문제 해결

| 화면에 나온 메시지 | 원인 / 해결 |
|---|---|
| 이 주소가 Firebase 승인 도메인에 없어요 | 3단계에 `babo-daram.github.io`를 추가 |
| Google 로그인이 꺼져 있어요 | 2단계에서 Google 사용 설정 |
| 저장 권한이 없어요 | 4단계 규칙을 게시했는지 확인 (붙여넣고 **게시**까지 눌러야 함) |
| 팝업이 차단됐어요 | 브라우저 주소창 오른쪽의 팝업 차단 아이콘 → 허용 |
| 앱 안의 브라우저에서는 Google 로그인이 막혀 있어요 | 카카오톡·인스타그램 안에서 링크를 열면 Google이 로그인을 막습니다. 게임에 나오는 "기본 브라우저로 열기" 버튼 사용 |
| 설정 화면에 "클라우드 저장이 꺼져 있어요" | `src/firebase-config.js`에 값이 비어 있음 → 5단계 |
| 오늘 무료 저장 한도를 넘었어요 | 이용자가 많아진 경우. 게임은 계속 되고 다음 날 동기화됨 |

## 운영 팁

- **개인정보 처리방침**: `public/privacy.html`이 함께 배포되고 게임 설정 화면에 링크가 있습니다. 운영자 이름·연락처를 실제에 맞게 고쳐 주세요.
- **만 14세 미만 이용자**: 로그인 없이도 모든 기능을 쓸 수 있고, 로그인은 보호자 동의 후 이용하도록 처리방침에 안내되어 있습니다.
- **사용량 확인**: Firebase 콘솔 → Firestore Database → **사용량** 탭에서 하루 읽기/쓰기 수를 볼 수 있습니다.
- **(선택) API 키 제한**: Google Cloud 콘솔 → API 및 서비스 → 사용자 인증 정보 → Browser key → 애플리케이션 제한사항을 "웹사이트"로 하고 `https://babo-daram.github.io/*`, `http://localhost:5173/*` 를 추가하면 다른 사이트에서 이 키를 쓰지 못합니다.
- **(선택) 앱 체크**: 이용자가 아주 많아져 악용이 걱정되면 Firebase App Check(reCAPTCHA)를 추가로 켤 수 있습니다.
