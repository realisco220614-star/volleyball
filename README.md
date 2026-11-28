# 블록 비치발리볼

학교 4곳 중 하나를 골라 2:2 비치발리볼을 하는 학교 대항 게임. 한 기기에서 1~4명이 하고, 키보드·휴대폰 터치·마이크로비트로 할 수 있다.
HTML·CSS·JavaScript(Canvas 2D)만 쓰고 라이브러리·빌드 도구는 없다.

## 바로 하기
👉 **https://realisco220614-star.github.io/volleyball/** (GitHub Pages, `main`에 올리면 자동 갱신)

## 내 컴퓨터에서 열기
그림 캐릭터는 웹 서버로 열어야 나온다(파일을 바로 열면 코드 캐릭터로 나온다).

```bash
cd public
python -m http.server 8000
```

크롬에서 `http://localhost:8000` 을 연다. 마이크로비트는 크롬(컴퓨터·안드로이드), Bluefy(아이폰·아이패드)에서 연결된다.

## 폴더
```
public/            배포할 게임 (Firebase Hosting의 public 폴더)
  index.html       화면 틀·메뉴
  css/style.css
  js/config.js     상수, 학교 능력치, 컴퓨터 실력 표, 균형 값(BAL), 속공 구역, 장신구, 설정 저장(bv4.cfg)
  js/landmarks.js  스프라이트 칸마다 눈·목·손목·머리 위치 (장신구 자리)
  js/sprites.js    그림 불러오기, 스프라이트 시트 자르기·학교 색 칠하기, 배경
  js/physics.js    공 궤적, 블로킹·네트·바닥 판정
  js/rules.js      선수 만들기, 치기(리시브·토스·스파이크·페인트), 서브, 득점
  js/ai.js         컴퓨터 선수 판단
  js/input.js      키보드, 터치 조이스틱, 마이크로비트(블루투스 UART)
  js/sound.js      효과음
  js/render.js     코트·선수·공·효과·장신구 그리기, 시작 화면 미리 보기
  js/menu.js       시작 화면(이름·꾸미기·마이크로비트 연결), 멈춤·끝 화면
  js/main.js       한 걸음(선수 움직임)과 게임 반복
  img/             스프라이트 시트(앞·뒤, 2줄×5칸), 배경(세로·가로)
microbit/
  비치발리볼_마이크로비트.js   MakeCode 프로그램 (JavaScript 탭에 붙여 넣기)
  조작법.html                  기기별 조작 안내
```

## 있으면 쓰는 그림 (없으면 코드 그림)
`img/emblem0~3.png`(학교 엠블럼, 번개·거목·날개·불꽃 순), `img/sand.png`(바닥 무늬), `img/ball.png`(공).
