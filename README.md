# Season Studio

한국 시간과 계절을 따라 바뀌는 픽셀 창가 작업실 배경 테마예요. Claude 앱의 대화 화면 뒤에 그려져요. BackdropKit의 Rainy Studio 테마를 고친 것이에요.

![미리 보기](preview.png)

## 무엇이 바뀌나요
- **시간대:** 서울의 그날 해돋이와 해넘이 시각을 기준으로 바뀌어요. 해돋이 전후 30분은 새벽 노을, 해지기 1시간 전까지는 낮, 해진 뒤 40분까지는 저녁 노을, 그 밖은 밤이에요.
- **계절:** 3~5월 벚꽃잎, 6~8월 비, 9~11월 단풍잎과 은행잎, 12~2월 눈이에요. 겨울에는 지붕에 눈도 쌓여요.
- **작은 움직임:** 컵에서 오르는 김이 위로 갈수록 크게 일렁여요.
- **유리:** 낮에는 하얀 반투명 유리, 저녁과 밤에는 어두운 유리 위에 글자가 굵게 보여요.

시간과 계절은 쓰는 사람이 어디에 있든 **한국 시간(서울)** 기준이에요.

## 어디서 보이나요
배경 그림은 Claude **데스크톱 앱**과 **모바일 앱** 화면에 그려져요. 터미널에서는 그림이 그려지지 않아요.

## 설치

### GitHub 저장소에서 (저장소가 공개일 때)
터미널 세션의 입력창에서:

```
/plugin install season-studio --marketplace chohyesung/claude-season-studio
```

`Add marketplace?`에 `y`, 설치 범위는 맨 위의 user를 고르면 돼요. 셸에서는 이렇게 해도 같아요.

```bash
claude plugin install season-studio --marketplace chohyesung/claude-season-studio
```

데스크톱 앱에서 `/plugin`이 안 되면, 입력창 옆 + 버튼 → Plugins → Add marketplace에 `chohyesung/claude-season-studio`를 넣고 → Add plugin을 눌러요.

저장소가 비공개면 초대받은 사람만, 그리고 GitHub 로그인(SSH 키나 `gh auth login` 후 `gh auth setup-git`)이 된 컴퓨터에서만 설치돼요.

### 압축 파일로 받았을 때
압축을 풀고 셸에서:

```bash
claude plugin marketplace add <압축을 푼 season-studio 폴더 경로>
```

```bash
claude plugin install season-studio@season-studio
```

설치가 끝나면 바로 켜지고, 다음에 여는 세션에도 적용돼요. 화면에 바로 안 보이면 세션을 새로 열어 주세요.

## 명령어
| 명령어 | 하는 일 |
|---|---|
| `/season-studio-time day`, `evening`, `night`, `HH:MM`, `now` | 시간대를 바꿔서 보기 (`now`는 원래대로) |
| `/season-studio-season spring`, `summer`, `autumn`, `winter`, `now` | 계절을 바꿔서 보기 |
| `/season-studio-glass 0.1~0.9`, `reset` | 반투명 유리의 진하기 |
| `/season-studio-off`, `/season-studio-on` | 배경 끄기, 켜기 |

## 설정
- **사이드바 너비:** 기본 0이면 배경을 창 전체에 그려요. 값을 주면 넓은 창에서 그림을 그만큼 오른쪽으로 비켜 그려서 사이드바에 가리지 않아요. `/plugin configure season-studio@season-studio`에서 바꿀 수 있어요.

## 지우기

```bash
claude plugin uninstall season-studio
```

## 출처
- 원본: [BackdropKit](https://github.com/winchxyz/backdropkit) (MIT 라이선스)의 Rainy Studio 테마를 고친 리믹스예요.
- Anthropic이 만든 테마가 아니에요.

## 내려받기 (터미널을 쓰지 않을 때)

`downloads` 폴더에 `season-studio.plugin` 파일이 있어요. 눌러서 `Download raw file`(다운로드 아이콘)로 받은 뒤, 압축을 풀지 않고 플러그인 올리기 메뉴에 올려요.
