# REVELATION QUEST — 요한계시록 말씀 암기 RPG (MVP 초안)

React로 만든 웹 게임입니다. 서버, 유료 API, DB 없이 브라우저 LocalStorage에만 저장합니다.

## 실행 방법

```bash
npm install
npm run dev      # http://localhost:5173 (저장하면 자동 재빌드)
npm test         # 엔진 테스트 12개 (퀘스트 연동 / 중복 보상 / 자정 초기화)
npm run build    # dist/index.html 한 파일로 빌드 → 그대로 열거나 아무 정적 호스팅에 올리면 됨
```

Node.js 18 이상이 필요합니다. 빌드 결과물은 파일 하나(`dist/index.html`)이므로 GitHub Pages, Netlify, Cloudflare Pages 같은 무료 정적 호스팅에 그대로 올릴 수 있습니다.

## 22개 지역 지도

모든 장(1~22장)을 플레이할 수 있습니다. 보스를 이기면 다음 장이 열리고, 지역에 처음 들어가면 그 장의 말씀(개역한글)이 학습 목록에 추가되어 포획 미션에서 랜덤으로 나옵니다.

| 장 | 지역 | 야생 캐릭터 | 보스 |
|---|---|---|---|
| 1장 | 일곱 촛대의 세계 | 루미, 뭉글, 알오, 스텔라, 키키 | 촛대지기 골렘 (Lv.6) |
| 2장 | 일곱 교회의 세계 I | 새싹이, 부엉 | 종탑 골렘 (Lv.7) |
| 3장 | 일곱 교회의 세계 II | 똑똑, 말랑 | 열쇠탑 골렘 (Lv.8) |
| 4장 | 하늘 보좌의 세계 | 반짝냥, 무지 | 무지개 구름 골렘 (Lv.10) |
| 5장 | 두루마리의 세계 | 말이, 하프 | 도서관 골렘 (Lv.11) |
| 6장 | 일곱 인의 세계 | 꾹꾹, 무화, 두루 | 고원 바위 골렘 (Lv.12) |
| 7장 | 인침의 세계 | 종려, 퐁당 | 흰 들판 골렘 (Lv.13) |
| 8장 | 일곱 나팔의 세계 I | 빵빠, 향기 | 나팔 계곡 골렘 (Lv.14) |
| 9장 | 일곱 나팔의 세계 II | 풀잎, 메아 | 메아리 동굴 골렘 (Lv.15) |
| 10장 | 작은 두루마리의 세계 | 꿀토, 책냥 | 꿀 언덕 골렘 (Lv.17) |
| 11장 | 두 증인의 세계 | 반짝퐁, 올리 | 두 등대 골렘 (Lv.18) |
| 12장 | 별과 용의 세계 | 별퐁, 달토, 날개 | 별자리 골렘 (Lv.19) |
| 13장 | 바다와 땅의 세계 | 모래, 물결 | 파도 바위 골렘 (Lv.20) |
| 14장 | 시온산의 세계 | 노래, 이삭 | 노래하는 산 골렘 (Lv.21) |
| 15장 | 유리 바다의 세계 | 유리퐁, 거문냥 | 유리 호수 골렘 (Lv.22) |
| 16장 | 일곱 대접의 세계 | 깨어, 참여우 | 일곱 샘 골렘 (Lv.23) |
| 17장 | 광야의 비밀의 세계 | 선인, 비밀 | 사막 항아리 골렘 (Lv.25) |
| 18장 | 무너진 성의 세계 | 나와, 맷돌, 등불말랑 | 옛 성터 골렘 (Lv.26) |
| 19장 | 혼인 잔치의 세계 | 할렐, 기쁨토 | 축제 광장 골렘 (Lv.27) |
| 20장 | 천 년의 세계 | 천년, 책부엉 | 천년 정원 골렘 (Lv.28) |
| 21장 | 새 하늘 새 땅의 세계 | 눈물방울, 보석냥 | 진주 성문 골렘 (Lv.29) |
| 22장 | 생명수 강의 세계 | 강퐁, 열매싹, 햇살 | 생명나무 골렘 (Lv.30) |

<p>
<img src="docs/maps/map-01.jpg" width="260" alt="1장 일곱 촛대의 세계">
<img src="docs/maps/map-02.jpg" width="260" alt="2장 일곱 교회의 세계 I">
<img src="docs/maps/map-03.jpg" width="260" alt="3장 일곱 교회의 세계 II">
<img src="docs/maps/map-04.jpg" width="260" alt="4장 하늘 보좌의 세계">
<img src="docs/maps/map-05.jpg" width="260" alt="5장 두루마리의 세계">
<img src="docs/maps/map-06.jpg" width="260" alt="6장 일곱 인의 세계">
<img src="docs/maps/map-07.jpg" width="260" alt="7장 인침의 세계">
<img src="docs/maps/map-08.jpg" width="260" alt="8장 일곱 나팔의 세계 I">
<img src="docs/maps/map-09.jpg" width="260" alt="9장 일곱 나팔의 세계 II">
<img src="docs/maps/map-10.jpg" width="260" alt="10장 작은 두루마리의 세계">
<img src="docs/maps/map-11.jpg" width="260" alt="11장 두 증인의 세계">
<img src="docs/maps/map-12.jpg" width="260" alt="12장 별과 용의 세계">
<img src="docs/maps/map-13.jpg" width="260" alt="13장 바다와 땅의 세계">
<img src="docs/maps/map-14.jpg" width="260" alt="14장 시온산의 세계">
<img src="docs/maps/map-15.jpg" width="260" alt="15장 유리 바다의 세계">
<img src="docs/maps/map-16.jpg" width="260" alt="16장 일곱 대접의 세계">
<img src="docs/maps/map-17.jpg" width="260" alt="17장 광야의 비밀의 세계">
<img src="docs/maps/map-18.jpg" width="260" alt="18장 무너진 성의 세계">
<img src="docs/maps/map-19.jpg" width="260" alt="19장 혼인 잔치의 세계">
<img src="docs/maps/map-20.jpg" width="260" alt="20장 천 년의 세계">
<img src="docs/maps/map-21.jpg" width="260" alt="21장 새 하늘 새 땅의 세계">
<img src="docs/maps/map-22.jpg" width="260" alt="22장 생명수 강의 세계">
</p>

- **성경 장면 재현 (1·2·3·4·5·6·10·11·12·15·19·21장)**: `src/data/scenes.js`에서 칸 단위로 직접 그린 맵입니다. 큰 그림(보좌·교회·용·백마 탄 자 등)은 `props`로 겹쳐 그리고, `say`가 있는 인물 가까이 가면 말풍선이 뜹니다.
  - 1장: 강과 다리, 일곱 금 촛대, 인자 같은 이가 엎드린 요한에게 손을 얹는 장면 ("안수한다...")
  - 2·3장: 일곱 교회(에베소·서머나·버가모·두아디라 / 사데·빌라델비아·라오디게아) — 교회 이름은 가까이 가면 보임
  - 6장: 네 말과 탄 자 — 가까이 가면 말의 색과 든 물건 말풍선 (흰 말·활·면류관 / 붉은 말·큰 칼 / 검은 말·저울 / 청황색 말·이름은 사망, 6:2-8)
  - 4장: 보좌와 무지개, 네 생물, 번개, 일곱 등불, 유리 바다, 이십사 장로
  - 5장: 보좌에 앉으신 이에게서 일곱 인으로 봉한 책을 받으시는 예수님, 네 생물, 천사와 장로들 (5:1-7)
  - 10장: 작은 책을 받아먹은 이 ("입에는 다나 배에는 쓰다", 10:9-10)
  - 11장: 두 증인 (흰 옷 한 사람, 붉은 옷 한 사람, 이름표 없음)
  - 12장: 용과 맞서는 흰 옷 입은 아이 ("이겼다!") · 15장: 하늘 성전, 일곱 천사, 불이 섞인 유리 바다, 거문고를 가진 이들
  - 19장: 하늘의 혼인 잔치, 하나님 ("드디어 혼인이구나"), 예수님, 입장하는 백마 탄 자
  - 21장: 열두 진주 문(문마다 천사), 정금 길, 성곽 12구간에 열두 기초석을 왼쪽 위부터 시계 방향으로 첫째(벽옥)~열두째(자정) 순서대로 배치하고 번호·이름표 표시 (21:19-20)
- 그 밖의 맵: `src/data/maps.js` (생성기 `node scripts/gen-maps.mjs`, 직접 고쳐도 됨)
- 테마(색·장식): `src/data/themes.js` · 캐릭터: `src/data/species-world.js`
- 맵 이미지는 `docs/maps/`에 있습니다.

## 오늘의 말씀 (하루 한 구절 순서대로)

일일 퀘스트에 '오늘의 말씀'이 항상 들어갑니다. 시작 구절(기본 1:1, 퀘스트 화면에서 변경)부터 하루에 한 구절씩 순서대로 나옵니다.
- 읽기 → 빈칸 고르기 → 빈칸 입력 → 순서 배열 → 전체 입력. 틀리면 같은 단계를 다시 풀고, 전체 입력에 성공하면 완료됩니다.
- 다 외운 날에만 다음 구절로 넘어갑니다. 못 외운 날에는 다음 날에도 같은 구절이 나옵니다. 22:21 다음은 1:1입니다.
- 본문은 `src/data/krv-revelation.js`(요한계시록 404절 전체, 개역한글 1961)에서 가져오고, 그날의 구절은 학습 목록에 자동으로 추가되어 복습·오답 노트에도 쓰입니다.
- 옛 철자와 현대 철자(세째/셋째, 볼찌어다/볼지어다)는 채점할 때 같은 답으로 처리합니다.

## 내 캐릭터 꾸미기

처음 실행하면 캐릭터 만들기 화면이 나옵니다. 홈 화면의 프로필 그림을 누르면 언제든 다시 꾸밀 수 있습니다.
- 16×22 도트 캐릭터를 코드로 조립해서 그립니다(이미지 파일 없음). 외곽선은 자동으로 생성됩니다.
- 피부 5종, 헤어스타일 13종(양갈래 긴머리·땋은 머리 등), 머리색 9종, 상의 10종, 하의 9종, 색상, 신발, 액세서리 14종, 눈 7종, 입 7종

<img src="docs/avatar-options.jpg" width="600" alt="캐릭터 꾸미기 전체 옵션">
- 일부 아이템은 코인으로 구매합니다(밀짚모자 100, 양갈래 번 100, 모험가 조끼 120 등). 구매 기록은 세이브에 저장됩니다.
- 아이템 추가: `src/data/avatar.js`에 항목을 넣고, `src/ui/avatar-pixels.js`의 해당 `switch`에 픽셀 그리는 코드를 추가합니다.

## Google 로그인 + 클라우드 저장 (선택)

`src/firebase-config.js`가 비어 있으면 기존처럼 브라우저에만 저장합니다. 값을 채우면 Google 로그인으로 어느 기기·시크릿 창에서든 이어서 할 수 있습니다.
설정 방법은 **[FIREBASE_SETUP.md](FIREBASE_SETUP.md)** (Firebase 무료 요금제, 결제 수단 등록 없음).
- 로그인은 선택 사항이고, 로그인 전 진행도 로그인할 때 클라우드로 옮겨집니다.
- 진행이 생기면 5초 뒤 자동 저장, 탭을 숨기거나 닫을 때 즉시 저장, 탭으로 돌아오면 다른 기기의 진행을 확인합니다.
- 두 기기의 기록이 다르면 몰래 덮어쓰지 않고 어느 쪽을 쓸지 물어봅니다.
- 동기화 로직은 `src/cloud/sync.js`, Firebase 연결은 `src/cloud/firebase-backend.js`, 보안 규칙은 `firestore.rules`.

## 배포 (다른 사람들도 플레이하게 하기)

세이브는 플레이하는 사람의 브라우저에 각자 저장되므로 서버나 DB가 필요 없습니다. 파일 하나만 올리면 됩니다.

**A. Claude 아티팩트 링크 공유 (가장 간단)**
아티팩트 페이지 오른쪽 위 **Share** → 공개 범위를 *Anyone with the link*로 → *최신 버전 공유*를 켜고 → **Copy link**.
대부분 Claude 계정 없이 열립니다. 최신 버전으로 공유하면 게임을 업데이트할 때 같은 링크에 바로 반영됩니다.

**B. Cloudflare Pages (내 주소로 배포, 무료)**
1. `npm run build` → `dist/index.html` 생성
2. dash.cloudflare.com → Workers & Pages → Create → Pages → *Upload assets* → `dist` 폴더 업로드
3. `프로젝트이름.pages.dev` 주소가 생깁니다. 이후에는 다시 빌드해서 새 배포만 올리면 됩니다.
GitHub 저장소와 연결하면 push할 때마다 자동 배포됩니다(빌드 명령 `npm run build`, 출력 폴더 `dist`).

**C. GitHub Pages — babo-daram 계정 (자동 배포 설정 포함)**
`.github/workflows/deploy.yml`이 들어 있어서 main 브랜치에 push하면 테스트 → 빌드 → 배포가 자동으로 됩니다.

1. babo-daram 계정으로 GitHub에 로그인 → 새 저장소 `revelation-quest` (Public) 생성
2. 이 폴더에서:
   ```bash
   git init && git add . && git commit -m "REVELATION QUEST 첫 배포"
   git branch -M main
   git remote add origin https://github.com/babo-daram/revelation-quest.git
   git push -u origin main
   ```
   (이미 다른 주소로 remote를 추가했다면 `git remote set-url origin https://github.com/babo-daram/revelation-quest.git`)
3. https://github.com/babo-daram/revelation-quest/settings/pages → Source를 **GitHub Actions**로 선택
4. https://github.com/babo-daram/revelation-quest/actions 에서 배포 완료 확인
5. 게임 주소: **https://babo-daram.github.io/revelation-quest/**

push할 때 `Permission denied to glommmer` 오류가 나면 컴퓨터에 다른 계정이 로그인된 상태입니다.
- gh CLI: `gh auth login`(babo-daram 추가) → `gh auth switch` → `gh auth setup-git` 후 다시 push
- 또는 babo-daram의 Personal access token을 만들어 비밀번호 대신 입력
- 또는 babo-daram 저장소 Settings → Collaborators에 glommmer를 초대하면 계정 전환 없이 push 가능

> 짧은 주소를 원하면 저장소 이름을 `babo-daram.github.io`로 만드세요 → https://babo-daram.github.io/

**D. Netlify**: app.netlify.com/drop 에 `dist` 폴더를 끌어다 놓으면 끝입니다.

> 주의: 플레이 기록은 기기·브라우저마다 따로 저장됩니다. 기기를 옮길 때는 설정의 백업 복사/불러오기를 쓰도록 안내해 주세요.
> 배포 주소(도메인)가 바뀌면 이전 주소의 세이브는 새 주소에서 보이지 않습니다. 주소는 처음부터 하나로 정해 두는 것이 좋습니다.

## 구조

```
src/
  data/            ← 게임 데이터 (여기만 고치면 확장됨)
    verses.js        성경 구절 (번역본별 texts)
    species.js       캐릭터 종, 등급, 진화 조건
    regions.js       22개 지역 (성경 내용 / 게임 창작 설정 분리)
    quests.js        일일 퀘스트 템플릿, 연속 학습 보상
    achievements.js  업적, 프로필 장식
  engine/          ← 순수 로직 (UI 없음, Node에서 테스트 가능)
    game.js          reduce(): 모든 행동의 단일 진입점
    store.js         LocalStorage 저장/로드, 자정 감지
    time.js          한국 시간(KST) 날짜 계산
    questions.js     문제 생성·채점, 복습 우선순위
    selftest.js      게임 안 '자가 진단'
  ui/              ← React 화면
tests/engine.test.mjs
```

## 핵심 설계 세 가지

### 1. 퀘스트·업적 자동 연동
모든 화면(학습, 포획, 전투, 오답 복습)의 결과는 `dispatch({type:'ANSWER' | 'CAPTURE' | 'BATTLE_END' ...})` 하나로 엔진에 전달됩니다.
`reduce()`는 행동을 처리한 다음 매번 **일일 카운터 갱신 → 퀘스트 완료 판정 → 업적 해금 판정**을 실행합니다.
- 퀘스트 진행도는 따로 저장하지 않고 `daily.counters`에서 계산 → 어긋날 일이 없음
- 업적은 `achievements.js`의 `progress(state)` 함수로 현재 상태에서 계산
- 새 화면을 만들어도 `reportAnswer()`만 호출하면 연동 완료

### 2. 중복 보상 방지
- 보상은 `grant(state, key, reward)`로만 지급하며, 지급과 동시에 `ledger[key]`에 기록합니다.
  - 퀘스트 `q:2026-12-15:study` / 업적 `a:first_word` / 연속 학습 `s:시작일:7` / 지역 클리어 `r:1:clear` / 전투 정산 `b:전투ID` / 포획 `c:조우ID`
- 같은 키가 있으면 지급하지 않습니다. 보상과 기록은 **같은 저장 한 번**에 함께 들어갑니다.
- `dispatch` 직전에 LocalStorage의 최신 데이터를 다시 읽어 처리하므로, 새로고침하거나 탭을 두 개 열어도 이미 받은 보상은 다시 받을 수 없습니다.

### 3. 한국 시간 자정 초기화
- `kstDateKey()`는 기기 시간대와 무관하게 UTC+9 기준 날짜를 계산합니다.
- `ensureDaily()`는 날짜가 바뀌면 `daily`(퀘스트·카운터·오늘 학습 목록)만 새로 만들고 나머지는 그대로 둡니다.
- 앱은 15초마다, 그리고 탭으로 돌아올 때 `store.tick()`으로 날짜를 확인합니다.
- 연속 학습은 '실제 학습 활동'이 있어야 출석으로 인정되고, 하루를 건너뛰면 현재 연속 일수만 0이 됩니다. 최고 기록과 업적은 유지됩니다.
- 설정 → 테스트 도구에서 날짜를 하루씩 앞당겨 직접 확인할 수 있습니다.

## 확장 방법

**지역 고치기**: 맵은 `src/data/maps.js`, 색·장식은 `themes.js`, 캐릭터는 `species-world.js`, 보스 레벨·보상은 `regions.js` 아래쪽 연결 코드에서 바꿉니다.

**새 캐릭터**: `species.js`에 항목 추가(`region`, `grade`, `shape`, `colors`, `names`[진화 단계별], `verseId`). 그림은 `ui/Sprite.jsx`의 SVG 모양을 쓰며, 이미지 파일을 쓰려면 `image` 필드를 추가해서 Sprite에서 `<img>`로 반환하면 됩니다.

**구절 추가**: 게임 안 '말씀 암기 → 구절 관리'에서 추가/수정/삭제할 수 있고, 기본 데이터는 `verses.js`에 넣습니다.

**번역본 추가**: `TRANSLATIONS`에 키를 추가하고, 구절의 `texts`에 그 키로 본문을 넣습니다. 설정에서 고를 수 있습니다.

**퀘스트/업적 추가**: `quests.js` / `achievements.js`에 항목을 추가합니다. 새 지표가 필요하면 `game.js`의 해당 행동에서 `daily.counters` 또는 `stats`를 올려 주세요.

**저장 형식 변경**: `state.js`의 `SAVE_VERSION`을 올리고 `migrate()`에서 이전 데이터를 변환합니다.

## 성경 본문 관련

기본 수록 본문은 성경전서 개역한글판(1961)입니다. 대한성서공회 저작권 안내에 따르면 개역한글판은 2011년 12월 31일에 저작재산권 보호기간이 끝났으므로, 게임에 넣어 배포해도 됩니다.
1장 수록 구절 13개는 Blue Letter Bible / Sacred Texts의 개역한글 본문과 대조했습니다(2026-12). 1:7 "볼지어다"와 1:18 "볼찌어다"처럼 개역한글 원문의 철자를 그대로 두었고, 채점할 때는 두 철자를 모두 정답으로 처리합니다.
개역개정·새번역 등은 대한성서공회 저작권이 살아 있어 배포하려면 이용 허락이 필요합니다. 개인 학습용으로는 '내가 입력한 번역'에 직접 입력해 쓸 수 있습니다.

캐릭터, 지역 분위기, 전투 설정은 모두 게임을 위해 창작한 내용이며 성경 해석이 아닙니다. 게임 안에서는 📖 성경 내용과 🎮 게임 설정으로 나누어 표시합니다.
