# 🚀 Render (백엔드 서버) + Netlify (프론트엔드) 무료 배포 가이드

이 프로젝트는 **Render**(무료 Node.js WebSocket 멀티플레이 서버)와 **Netlify**(무료 정적 웹 호스팅) 조합으로 바로 배포할 수 있도록 설정되어 있습니다.

---

## 1단계: Render에 멀티플레이 서버 배포하기

1. [Render](https://dashboard.render.com/)에 로그인합니다. (GitHub 계정 연동 추천)
2. 상단 **New +** 버튼 클릭 → **Web Service** (또는 **Blueprint**) 선택
3. GitHub 저장소 **`chulheon/game4_cat_multi`** 를 연결합니다.
4. Web Service 선택 시 아래 값으로 설정합니다 (`Blueprint` 선택 시 `render.yaml`이 자동으로 입력해 줍니다):
   - **Name**: `game4-cat-multi`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: **Free** ($0 / month)
5. **Create Web Service**를 누르고 1~2분 기다리면 배포가 완료됩니다.
6. 상단에 생성된 Render 주소(예: `https://game4-cat-multi.onrender.com` 또는 `https://game4-cat-multi-xxxx.onrender.com`)를 복사합니다.

---

## 2단계: `config.js`에 Render 서버 주소 확인하기

- 만약 Render 주소가 기본값인 `https://game4-cat-multi.onrender.com`과 **동일하다면** 수정할 필요가 없습니다!
- 만약 뒤에 영문/숫자가 붙은 다른 주소(예: `https://game4-cat-multi-a1b2.onrender.com`)로 생성되었다면, `config.js`의 `window.GAME_SERVER_URL` 값을 해당 주소로 바꾸고 GitHub에 푸시해 주세요:
  ```js
  window.GAME_SERVER_URL = 'https://발급받은-주소.onrender.com';
  ```
  *(또는 게임 시작 화면의 `⚙️` 버튼을 눌러 브라우저에서 즉시 서버 주소를 변경해 테스트할 수도 있습니다.)*

---

## 3단계: Netlify에 게임 화면(프론트엔드) 배포하기

1. [Netlify](https://app.netlify.com/)에 로그인합니다.
2. **Add new site** → **Import an existing project** → **GitHub** 선택
3. **`chulheon/game4_cat_multi`** 저장소를 선택합니다.
4. `netlify.toml`이 포함되어 있으므로 빌드 설정은 건드릴 필요 없이 그대로 **Deploy site**를 클릭합니다.
5. 배포 완료 후 생성된 `https://xxxx.netlify.app` 주소로 접속하면 어디서든(PC/모바일/LTE/5G) 멀티플레이가 가능합니다!

---

## 💡 무료 플랜 참고사항
- Render 무료 서버는 **15분 동안 아무도 접속하지 않으면 절전 모드**로 전환됩니다.
- 누군가 Netlify 게임 페이지에 접속하면 자동으로 깨우기 신호(`/health`)와 재연결이 동작하며, **약 30~50초 뒤 자동으로 "서버에 연결되었습니다."** 상태로 전환됩니다.
- 사실 Render 주소(`https://...onrender.com`) 자체에서도 정적 파일 서빙이 되므로 Render 주소로 직접 접속해도 동일하게 플레이 가능합니다.
