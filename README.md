# BloxABC · Parents' Free English Hub — 사이트 뼈대

부모용 영어 학습 자료실 정적 웹사이트입니다. 빌드 도구 없이 **HTML / CSS / JS 파일만** 있으므로 GitHub Pages, Cloudflare Pages, Netlify 어디에나 폴더째 올리면 그대로 동작합니다.

- 브랜드: **BloxABC · Parents' Free English Hub** (`@bloxabc_kids`)
- 기본 테마: 라이트 · 파스텔 블록 톤
- 광고: Google AdSense 승인 후 삽입할 **자리(placeholder)** 만 잡아 둠 (실제 스크립트 없음)

---

## 1. 폴더 구조

```
bloxabc-site/
├── index.html                     # 홈 (히어로, 캐릭터, 학습지 카드, 게임 배너, 인쇄 안내, 채널)
├── videos.html                    # ★ 영상 모음 (시리즈 필터, 누르면 재생, 영상별 게임·학습지 연결)
├── about.html                     # 사이트 소개 (애드센스 필수, 영·한)
├── privacy.html                   # 개인정보처리방침 + 쿠키/AdSense 고지 (영·한 전문)
├── contact.html                   # 문의 (ppbkr@naver.com, 채널 안내)
├── 404.html                       # GitHub Pages용 404
├── robots.txt                     # 크롤링 허용 + sitemap 위치
├── sitemap.xml                    # 사이트맵 (도메인 치환 필요)
├── newyear/index.html             # ★ 새해 1~10 세기 챌린지 (1/1~1/7) — 개인정보 수집 없음, PDF는 worksheets/pdf/new-year-count-to-10.pdf
├── blog/                         # ★ 한국어 블로그 (부모용 팁 글). 목록 index.html + 글 1편 = HTML 1개, 새 글은 목록·sitemap.xml에도 추가
│   ├── index.html
│   ├── how-to-choose-english-shorts.html
│   └── free-phonics-worksheet-guide.html
├── stickers.html                  # ★ 스티커 도장판 (게임을 끝내면 스티커, 기록은 그 기기에만)
├── games/
│   ├── phonics-egg.html           # ★ 태블릿·폰·PC용 인터랙티브 파닉스 게임 (A~F, G~L 두 바구니)
│   ├── opposite-match.html        # ★ 반대말 짝짓기 게임 (5쌍)
│   ├── mystery-box.html           # ★ Mystery Box 상자 게임 (영상 Mystery Box 시리즈와 같은 순서, #box2 처럼 상자 번호로 바로 열기)
│   └── count-with-coco.html       # ★ 숫자 세기 게임 1~10 (영상 Count with Coco #1~#6 연동, #round-8 처럼 라운드 바로 열기)
├── worksheets/
│   ├── index.html                 # 학습지 허브 + 인쇄 가이드 + FAQ
│   ├── opposite-words.html        # 반대말 학습지 (A4 1장)
│   ├── phonics-abc.html           # 파닉스 A·B·C 학습지 (A4 2장)
│   ├── riddles.html               # 3-Second Riddles 학습지 (A4 1장)
│   ├── mystery-box.html           # Mystery Box 그림자 잇기 학습지 (A4 1장)
│   ├── count-with-coco.html       # Count with Coco 세고 동그라미 학습지 (A4 1장)
│   ├── pdf/count-1-to-10.pdf      # 1~10 숫자 학습지 PDF (A4 2장, @bloxabc_kids 표기)
│   ├── pdf/new-year-count-to-10.pdf # 새해 7일 챌린지표 + 상장 PDF (A4 2장)
│   └── weekly-plan.html           # 부모용 주간 플랜: 최근 영상 7편 하루 한 편 체크표 (videos-data.js로 채움)
└── assets/
    ├── css/
    │   ├── style.css              # 공통 디자인 + @media print (A4 인쇄 레이아웃)
    │   └── game.css               # 게임 전용 스타일
    ├── js/
    │   ├── main.js                # 모바일 메뉴, 인쇄 버튼, 연도 표시
    │   ├── videos-data.js         # 영상 목록 (tools/sync_videos.py 가 관리)
    │   ├── videos.js              # 영상 카드·필터·재생 창 (홈 최신 4편 + videos.html)
    │   ├── phonics-egg.js         # 게임 로직 (Web Speech API + WebAudio 효과음)
    │   ├── opposite-match.js      # 반대말 짝짓기 게임 로직
    │   ├── stickers.js            # 스티커 도장판 (게임 끝나면 award, localStorage만 사용)
    │   └── weekly-plan.js         # 주간 플랜 표 채우기 (videos-data.js의 공개된 최근 7편)
    ├── fonts/
    │   └── Fredoka.ttf            # 로고·제목용 라틴 폰트 (오프라인 호스팅, 외부 요청 없음)
    └── img/
        ├── profile-icon.png                   # 원본 프로필 아이콘 (1024×1024)
        ├── profile-icon-512.jpg / .webp        # 웹 최적화본
        ├── youtube-banner-bloxabc.png         # 원본 배너 (2560×1440)
        ├── banner-1600.jpg / .webp            # 웹 최적화본 (히어로)
        ├── og-image.jpg                       # SNS 미리보기 1200×630
        ├── favicon-32.png / favicon-64.png
        └── apple-touch-icon.png
```

> 예외는 하나: 방문자가 영상 카드의 재생 버튼을 누를 때에만 유튜브 플레이어(`youtube-nocookie.com`)를 불러옵니다. 누르기 전에는 유튜브에 아무 요청도 가지 않습니다.
>
> 이 사이트는 **외부 CDN·폰트·분석 도구를 전혀 불러오지 않습니다.** 모든 요청이 자기 도메인 안에서 끝나므로 속도가 빠르고, 개인정보처리방침에 적은 내용과 실제 동작이 일치합니다.

---

## 2. 로컬에서 확인하기

```bash
cd bloxabc-site
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

`index.html` 파일을 직접 더블클릭해도 대부분 동작하지만, 위 방법이 실제 배포 환경과 가장 비슷합니다.

**인쇄 확인:** 학습지 페이지 → `🖨 Print / Save as PDF` → 용지 **A4**, 방향 **세로**, 배율 **100%**, 브라우저의 머리글/바닥글 끄기.

---

## 3. 배포 (GitHub Pages)

> **배포 완료 (2026-12-13)** — 라이브 주소: **https://t8v5mvfywd-ux.github.io/**
> 저장소: `t8v5mvfywd-ux/t8v5mvfywd-ux.github.io` (public, 사용자 사이트) · Source: `main` / `/ (root)` · HTTPS 적용

1. 새 저장소를 만들고(예: `bloxabc-site`) 이 폴더의 **내용물**을 최상위에 올립니다.
   ```bash
   git init
   git add .
   git commit -m "BloxABC site skeleton"
   git branch -M main
   git remote add origin https://github.com/<아이디>/<저장소>.git
   git push -u origin main
   ```
2. 저장소 → **Settings → Pages** → Source: `Deploy from a branch`, Branch: `main` / `/ (root)` → Save.
3. 1~2분 뒤 `https://<아이디>.github.io/<저장소>/` 에서 열립니다.
   (사용자 사이트로 만들 경우 저장소 이름을 `<아이디>.github.io`로 하면 주소가 `https://<아이디>.github.io/`가 됩니다.)

Cloudflare Pages·Netlify도 같은 방식(빌드 명령 없음, 출력 디렉터리 = 이 폴더)으로 올릴 수 있습니다. 커스텀 도메인은 연 1.5만 원대 `.com`/`.site`를 붙이면 애드센스 승인과 재방문에 유리합니다.

---

## 4. 배포 후 반드시 할 일 — `YOUR-DOMAIN` 치환

`index.html`, `about.html`, `privacy.html`, `contact.html`, `worksheets/*.html`, `games/phonics-egg.html`, `robots.txt`, `sitemap.xml` 의 `https://YOUR-DOMAIN/` 을 실제 주소로 바꿉니다.

```bash
# 예: https://bloxabc.github.io/bloxabc-site/ 로 배포하는 경우
grep -rl "YOUR-DOMAIN" . | xargs sed -i 's|https://YOUR-DOMAIN|https://bloxabc.github.io/bloxabc-site|g'
```

치환 대상: canonical, og:url, og:image, JSON-LD `url`, sitemap, robots.
GitHub Pages **프로젝트 사이트**는 하위 경로(`/저장소명/`)로 열리므로, 절대경로(`/assets/...`)를 쓰는 `404.html`은 사용자 사이트(`<아이디>.github.io`)에서만 그대로 동작합니다. 프로젝트 사이트로 배포한다면 404.html의 `/assets`, `/worksheets` 등을 상대경로로 바꿔 주세요.

---

## 5. Google AdSense 승인 절차

1. 사이트가 실제 주소로 열리는 상태에서 [AdSense](https://www.google.com/adsense/) 가입 → 사이트 추가 → 소유 확인(자동 확인 또는 `ads.txt`).
2. 심사 전 사이트 상태: 홈·소개·개인정보처리방침·문의 페이지 있음(요건 충족), 학습지 3종은 실제 내용이 있는 페이지임, 게임 페이지 포함.
   - 승인 잘 되도록 이미 넣어 둔 것: 고유 콘텐츠(학습지·게임·FAQ·인쇄 가이드), `about`의 제작 기준, 영·한 개인정보처리방침, 명확한 문의 수단, 광고 없는 게임 페이지.
3. 승인 후 `index.html` `<head>` 끝의 주석 블록을 실제 로더 스크립트로 교체:
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
   ```
4. 각 페이지의 `<div class="ad-slot" ...>` 를 실제 광고 단위로 교체. 예:
   ```html
   <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXX" data-ad-slot="1234567890"
        data-ad-format="auto" data-full-width-responsive="true"></ins>
   <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
   ```
5. `ads.txt`를 루트에 추가: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`

**광고를 넣지 말아야 할 곳:** 게임 페이지(`games/phonics-egg.html`, `games/opposite-match.html`)는 만 2~6세가 직접 쓰는 화면이므로 광고 코드를 넣지 않았습니다. 아동 대상 콘텐츠에 맞춤형 광고를 붙이면 AdSense 정책 위반 위험이 있어, 그대로 두는 것을 권합니다. 개인정보처리방침·문의 페이지에도 광고 자리를 두지 않았습니다.

**광고 자리 목록** (`data-ad-slot` 값으로 검색):

| 위치 | 값 | 권장 크기 |
|---|---|---|
| 홈 히어로 아래 | `home-leaderboard` | 728×90 / 반응형 |
| 홈 학습지 아래 | `home-inline` | 336×280 / 반응형 |
| 학습지 허브 상단 | `hub-leaderboard` | 728×90 / 반응형 |
| 학습지 허브 중간 | `hub-inline` | 336×280 / 반응형 |
| 각 학습지 하단 | `ws-opposite-bottom`, `ws-phonics-bottom`, `ws-riddles-bottom` | 반응형 |
| 소개 페이지 하단 | `about-bottom` | 반응형 |

광고 자리는 인쇄 시 자동으로 숨겨지므로(`@media print`), 아이가 쓰는 종이에는 광고가 찍히지 않습니다.

---

## 6. 파닉스 알 게임 (`games/phonics-egg.html`)

- 알 6개씩 두 바구니(**A~F**, **G~L**)가 있습니다. 위쪽 버튼으로 바꾸고, 주소 끝에 `#g-l`을 붙이면 G~L로 바로 열립니다. 다 찾으면 “Next eggs: G–L” 버튼이 나옵니다.
- 알을 누르면 → 흔들림 → 깨짐 → **글자 블록 + 단어 + 그림(이모지) + 영어 음성**이 나옵니다.
- 단어(영상 Phonics Egg #1~#4와 같음): **A** apple 🍎 / **B** ball ⚽ / **C** cat 🐱 / **D** dog 🐶 / **E** egg 🥚 / **F** frog 🐸 · **G** gift 🎁 / **H** hat 🎩 / **I** igloo (SVG 그림) / **J** juice 🧃 / **K** kite 🪁 / **L** lion 🦁
- 캐릭터 Bibo·Bobi·Coco가 단어마다 번갈아 등장해 점프하고, 말풍선에 단어가 표시됩니다.
- 열린 알을 다시 누르면 소리가 반복됩니다(유아가 가장 좋아하는 동작). 6개를 다 찾으면 색종이 + “You found them all!” 카드.
- **소리:** Web Speech API(`speechSynthesis`, en-US, 느린 속도) + WebAudio로 만든 작은 차임. 음성이 없는 브라우저·기기에서는 차임과 화면 표시로만 진행됩니다. 상단 `Sound` 버튼으로 언제든 음소거.
- **조작:** 마우스·터치·키보드(Tab + Enter) 모두 지원. `prefers-reduced-motion` 설정 시 흔들림·색종이 애니메이션을 끕니다.
- **개인정보:** 외부 요청 0건, 광고 없음. 게임을 끝내면 받은 스티커만 그 기기의 localStorage(`bloxabc.stickers.v1`)에 남고, 어디에도 전송되지 않습니다. 도장판의 ‘스티커 지우기’로 삭제.
- 새 세트(M~R 등)는 `assets/js/phonics-egg.js`의 `SETS` 배열에 하나 더 넣고, 게임 페이지에 `data-egg-set` 버튼을 하나 추가하면 됩니다.

---

## 7. 반대말 짝짓기 게임 (`games/opposite-match.html`)

- 왼쪽 단어 카드(BIG · HOT · UP · FAST · HAPPY)와 오른쪽 반대말 카드(순서 섞임)를 하나씩 눌러 5쌍을 맞춥니다.
- 맞으면 두 카드가 초록으로 빛나며 **“BIG and SMALL!”** 처럼 문장을 읽어 주고 캐릭터가 응원합니다. 틀리면 부드럽게 흔들리기만 하고 감점·시간 제한은 없습니다. 맞춘 카드를 다시 누르면 문장을 한 번 더 들려줍니다.
- 5쌍을 모두 맞추면 색종이 + “All five pairs!” 카드. `Play again`은 오른쪽 카드 순서를 새로 섞습니다.
- **소리·조작·개인정보·접근성:** 알 게임과 같습니다(en-US 음성 + WebAudio 차임, Sound ON/OFF, 키보드 Tab+Enter, `prefers-reduced-motion` 대응, 외부 요청 0건, 광고 없음).
- 쌍을 바꾸려면 `assets/js/opposite-match.js`의 `PAIRS` 배열만 고치면 됩니다(단어·한글 뜻·이모지·색).

---

## 7-1. 영상 연동 (`videos.html`, 홈 `#videos`)

- 카드 그림은 사이트가 직접 그립니다(시리즈 색 + 배지 + 큰 글자 + 이모지). 유튜브 썸네일을 불러오지 않습니다.
- 카드를 누르면 화면 위 재생 창이 열리고 그때 `youtube-nocookie.com` 플레이어를 불러옵니다. 창을 닫으면 플레이어를 지웁니다.
- 카드마다 같은 시리즈의 게임·학습지 버튼이 붙습니다. 연결표는 `assets/js/videos.js` 맨 위 `SERIES` 에 있습니다. 파닉스 #3 이후는 `#g-l`, Mystery Box #N 은 `#boxN` 으로 바로 열립니다.
- `published`(KST) 시각이 지난 편만 보이므로, 예약 업로드 링크를 미리 넣어 두면 공개 시각에 맞춰 자동으로 나타납니다.
- `videos.html#phonics-egg` 처럼 시리즈 이름을 붙이면 그 시리즈만 걸러서 엽니다.

**영상 목록 갱신** — 영상 링크의 원본은 Bloxabc-studio 의 `episodes/queue.json`(하피가 `links` 기록)입니다.

```bash
python3 tools/sync_videos.py --queue ../Bloxabc-studio/episodes/queue.json
git add assets/js/videos-data.js && git commit -m "chore(claude): 영상 목록 동기화" && git push
```

매일 새벽 Claude 예약 작업이 이 동기화를 실행합니다. 큐에 없는 초기 편(ep-01~05)은 `videos-data.js` 에 직접 들어 있고 스크립트가 지우지 않습니다.

---

## 8. 콘텐츠 추가 규칙

- **새 학습지**는 `worksheets/opposite-words.html`을 복제해 제목·과제(task)만 바꾸는 것이 가장 빠릅니다. `@media print` 규칙과 `.sheet` 구조를 유지하면 A4 한 장으로 깔끔하게 출력됩니다.
- 과제는 **`.task` 블록 하나 = 한 문제**, 인쇄 시 `break-inside: avoid`로 잘리지 않습니다. A4 한 장에 `.task` 3~4개가 적당합니다.
- 새 학습지를 추가하면 `worksheets/index.html`, `index.html`, `sitemap.xml`에 링크를 함께 추가하세요.
- 지시문은 영어 + 짧은 한국어 병기(부모용)를 유지합니다.

---

## 9. 라이선스·사용 범위

- 학습지·캐릭터·이미지: **BloxABC** 소유. 가정·교실에서 무료 출력 가능, **재판매·재업로드 금지**.
- 코드(HTML/CSS/JS): 사이트 운영 목적으로 자유롭게 수정 가능.
- 폰트: Fredoka (SIL Open Font License) — `assets/fonts/`에 포함.

---

## 10. 남은 일 체크리스트

- [x] 저장소 만들고 GitHub Pages(또는 Cloudflare Pages) 배포 — https://t8v5mvfywd-ux.github.io/
- [ ] 커스텀 도메인 연결(선택)
- [x] `YOUR-DOMAIN` 치환, `404.html` 경로 확인 (루트 사용자 사이트라 `/assets` 절대경로 그대로 동작)
- [x] 두 번째 게임 추가·배포 (2026-12-13, `games/opposite-match.html`)
- [ ] AdSense 사이트 추가 → 소유 확인 → `ads.txt` → 승인 후 로더/광고 단위 삽입
- [ ] 서치콘솔·네이버 서치어드바이저에 sitemap 제출
- [ ] 학습지 4~6종 더 추가(색깔·숫자·모양) — 승인 후 트래픽 확대용
