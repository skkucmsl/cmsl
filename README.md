# CMSL 연구실 홈페이지 (리뉴얼 초안)

정적 웹사이트(HTML/CSS/JS)입니다. 빌드 과정이나 서버 프로그램이 필요 없습니다.

## 구조
```
index.html         Home (Future Mobility 대표 그림 → 4개 팀, Applications 카드, Event & News)
people.html        People (Professor / Members / Part-time / Staff / Alumni)
research.html      Research (4개 팀 + 연구 테마)
facilities.html    Facilities (실험실 3D 배치 뷰어 + 방별 주요 장비)
facilities/lab3d.html
                   실험실 3D 뷰어 (파일 하나로 오프라인 작동, Safety 버튼으로 안전 정보 표시,
                   ?embed 로 열면 Edit 버튼 숨김. 배치 수정은 Edit → Download HTML 후 이 파일 교체)
publication.html   Publication (Journal / Conference / Award, 검색 기능)
network.html       Global Network (Global Collaborators, 공동연구 지도, 동문 지도)
news.html          Event & News (News / Event / Award 필터)
css/style.css      전체 스타일
js/site.js         페이지 화면 그리기 (body의 data-page 값으로 페이지 구분)
js/data.js         ← 모든 콘텐츠는 이 파일 하나에서 수정
                   (SITE, TEAMS, APPS, THEMES, PI, MEMBERS, ALUMNI,
                    COLLABORATORS, PUBS, AWARDS, FACILITIES, NEWS)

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

## 배포와 도메인 (GitHub Pages, cmslab.skku.edu)
- 저장소: https://github.com/skkucmsl/cmsl
- 사이트 주소: https://cmslab.skku.edu
- `main` 브랜치에 push하면 GitHub Pages가 자동으로 다시 배포합니다. (Settings → Pages → Source: `main` 브랜치 `/ (root)`)
- Custom domain은 `cmslab.skku.edu`이고, 저장소의 `CNAME` 파일에 같은 값이 들어 있습니다. 이 파일을 지우거나 바꾸지 마세요.
- `skkucmsl.github.io/cmsl/`로 들어와도 cmslab.skku.edu로 자동 이동합니다.

DNS 설정 (학교 DNS에서 관리):

| 종류 | 호스트 | 값 |
|---|---|---|
| CNAME | cmslab.skku.edu | `skkucmsl.github.io` |

DNS를 바꾸면 전파되는 데 몇 분에서 최대 48시간이 걸립니다. Settings → Pages에서 **Enforce HTTPS**가 켜져 있는지 확인하세요.
참고: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
