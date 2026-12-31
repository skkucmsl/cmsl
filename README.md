# CMSL 연구실 홈페이지 (리뉴얼 초안)

정적 웹사이트(HTML/CSS/JS)입니다. 빌드 과정이나 서버 프로그램이 필요 없습니다.

## 구조
```
index.html         Home (Future Mobility 대표 그림 → 4개 팀, Applications 카드, Event & News)
people.html        People (Professor / Members / Part-time / Staff / Alumni)
research.html      Research (4개 팀 + 연구 테마)
publication.html   Publication (Journal / Conference / Award, 검색 기능)
network.html       Global Network (Global Collaborators, 공동연구 지도, 동문 지도)
news.html          Event & News (News / Event / Award 필터)
css/style.css      전체 스타일
js/site.js         페이지 화면 그리기 (body의 data-page 값으로 페이지 구분)
js/data.js         ← 모든 콘텐츠는 이 파일 하나에서 수정
                   (SITE, TEAMS, APPS, THEMES, PI, MEMBERS, ALUMNI,
                    COLLABORATORS, PUBS, AWARDS, NEWS)

assets/img/
  cmsl-logo.png          연구실 로고
  future-mobility.jpg    Home 가운데 미래 모빌리티 사진 (같은 이름으로 교체하면 바로 반영)
  prof-suhr.jpg          교수님 사진
  apps/                  Home Applications 카드 사진 (ev, uam, robot, dc)
  research/              팀·연구 그림
  people/                구성원 사진
  logos/                 기관 로고 (<key>.png, Global Network 카드·지도에서 사용)
  news/                  뉴스 사진

tools/maps/        Global Network 지도 생성기 (gen.mjs → network.html의 지도 부분을 다시 만듦)
tools/pubs/        논문 자동 업데이트 스크립트 (update.py, 이미 확인한 논문 목록 seen.json)
.github/workflows/update-publications.yml
                   매주 월요일 09:00(KST) OpenAlex에서 교수님 새 논문을 찾아 PUBS에 추가
CNAME              사용자 도메인 (cmslab.skku.edu)
```

## 콘텐츠 옮기기 (TODO)
`js/data.js`에서 `TODO` 항목을 채웁니다. `SITE.draft = true`인 동안에는 노란 안내 박스가 보이고, 오픈 전에 `false`로 바꾸면 사라집니다.
- MEMBERS / ALUMNI: 기존 People 탭
- PUBS: OpenAlex에서 가져온 논문 목록 (누락·오류 확인 필요)
- NEWS: 기존 Event & News 탭
- SITE / PI: 연구실 호실, 이메일, 전화번호

## 미리보기
```bash
python3 -m http.server 8000
```
브라우저에서 http://localhost:8000 을 엽니다.

## composite-moduli.org 도메인으로 오픈하기 (GitHub Pages, 무료)
1. 이 폴더를 GitHub 저장소(예: `cmsl-homepage`)에 올립니다.
2. 저장소의 Settings → Pages → Source를 `main` 브랜치 `/ (root)`로 설정합니다.
3. 미리보기: https://skku-taehwan.github.io/cmsl/ 에서 확인합니다.
4. 오픈할 때: 아래 DNS 레코드를 넣은 뒤 Custom domain에 `composite-moduli.org`를 입력하고 **Enforce HTTPS**를 켭니다. (이때 GitHub가 CNAME 파일을 자동으로 만듭니다.)
5. 도메인을 구입한 업체(가비아, 후이즈 등)의 DNS 설정에서 아래 레코드를 넣습니다.

| 종류 | 호스트 | 값 |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `<github-id>.github.io` |

DNS가 전파되는 데 몇 분에서 최대 48시간이 걸립니다. 기존 사이트를 호스팅하던 곳의 A/CNAME 레코드는 지워야 합니다.
참고: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

학교 서버나 다른 웹호스팅을 쓸 경우에는 폴더 전체를 웹 루트에 업로드하면 됩니다.
