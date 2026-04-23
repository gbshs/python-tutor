const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfk47IRrCwnhdDQje-dviHOH5KOQRdIQJXXJKVG2eUo0hiXoA/viewform?usp=preview";

const UNITS = [
{
  id: 1,
  title: "함수 정의(definition)와 매개변수(parameter)",
  tag: "UNIT 01",
  sections: [
    {
      type: "desc",
      title: "01. 불편한 코드",
      content: `<p>별을 발견할 때마다 삼각형으로 표시하는 프로그램을 만들었어요. 별을 발견하는 순간이 여러 군데 있다 보니 코드가 이렇게 됐습니다.</p>`,
      code: `# 관측 시작
print("*")
print("**")
print("***")
print("****")
print("*****")
print("오늘의 관측을 시작합니다.")

# 특별한 별 발견!
print("*")
print("**")
print("***")
print("****")
print("*****")
print("새로운 별을 발견했습니다!")

# 관측 종료
print("*")
print("**")
print("***")
print("****")
print("*****")
print("관측을 종료합니다.")`,
      after: `<div class="highlight amber">💡 삼각형 크기를 바꾸고 싶다면? 세 곳을 모두 찾아서 바꿔야 해요. 100군데라면? 반복문으로는 해결이 안 돼요.</div>`
    },
    {
      type: "desc",
      title: "02. 함수(function) 등장",
      content: `<p><span class="kw">함수(function)</span>는 특정 작업을 수행하는 코드 묶음에 이름을 붙인 것입니다. 같은 코드를 여러 번 쓰는 대신, 한 번 정의해두고 필요할 때마다 <strong>호출</strong>해서 쓸 수 있어요.</p>
<p>파이썬에서 함수는 <span class="kw">def</span> 키워드로 정의합니다. 함수 이름 뒤에 괄호 <span class="kw">()</span>를 붙이면 호출이에요. 함수 내부 코드는 반드시 <span class="kw-g">들여쓰기(4칸)</span>를 해야 합니다.</p>
<div class="highlight">💡 비유: 함수는 레시피와 같아요. 라면 끓이는 방법을 한 번만 적어두고, 먹고 싶을 때마다 꺼내 쓰는 것처럼요.</div>`,
      code: `def print_star():
    print("*")
    print("**")
    print("***")
    print("****")
    print("*****")

# 함수 호출: 이름 뒤에 () 를 붙임
print_star()
print("오늘의 관측을 시작합니다.")
print_star()
print("새로운 별을 발견했습니다!")
print_star()
print("관측을 종료합니다.")`,
      after: `<p class="desc">훨씬 간결해졌죠? 그런데 이번엔 별 데이터를 출력하고 싶어요. 별마다 이름, 거리, 밝기가 모두 다른데...</p>
<div class="code-wrap"><div class="code-head"><span class="code-lang">python</span></div><pre class="code-body">def print_sirius():
    print("별 이름: 시리우스")
    print("거리: 8.6 광년")

def print_betelgeuse():
    print("별 이름: 베텔게우스")
    print("거리: 700 광년")

# 별이 100개라면 함수도 100개?</pre></div>
<div class="highlight amber">💡 별마다 함수를 새로 만들어야 한다면... 이건 또 불편하네요.</div>`
    },
    {
      type: "desc",
      title: "03. 매개변수(parameter)와 인자(argument)",
      content: `<p>함수를 정의할 때 괄호 안에 쓰는 변수를 <span class="kw">매개변수(parameter)</span>라고 합니다. 함수를 호출할 때 실제로 전달하는 값은 <span class="kw-g">인자(argument)</span>라고 해요.</p>
<p>비유하자면, 매개변수는 택배 주소란이고 인자는 실제로 적는 주소입니다. 주소란(parameter)은 함수를 만들 때 정해두고, 실제 주소(argument)는 함수를 부를 때마다 다르게 넣는 거예요.</p>
<div class="highlight">⚠ parameter와 argument를 혼용하는 경우가 많지만, 엄밀히는 다른 개념입니다.</div>`,
      code: `def print_star(name, distance, magnitude):
    print(f"별 이름: {name}")
    print(f"거리: {distance} 광년")
    print(f"밝기: {magnitude} 등급")
    print("---")

# 호출할 때 전달하는 값이 인자(argument)
print_star("시리우스", 8.6, -1.46)
print_star("베텔게우스", 700, 0.42)
print_star("안타레스", 550, 0.96)`
    },
    {
      type: "desc",
      title: "04. 기본값(default value)",
      content: `<p>매개변수에 <span class="kw">기본값(default value)</span>을 지정하면, 인자를 전달하지 않아도 됩니다. 자주 쓰는 값이 정해져 있을 때 편리해요.</p>
<p>주의: 기본값이 있는 매개변수는 반드시 기본값이 없는 매개변수 <strong>뒤</strong>에 와야 합니다. 아래처럼 쓰면 오류가 납니다.</p>
<div class="code-wrap"><div class="code-head"><span class="code-lang">python</span></div><pre class="code-body">def print_star(magnitude="미측정", name):  # ❌ 오류!</pre></div>`,
      code: `def print_star(name, distance, magnitude="미측정"):
    print(f"별 이름: {name}")
    print(f"거리: {distance} 광년")
    print(f"밝기: {magnitude} 등급")
    print("---")

print_star("시리우스", 8.6)           # magnitude 생략 → 기본값 사용
print_star("베텔게우스", 700, 0.42)   # magnitude 직접 전달`
    },
    {
      type: "desc",
      title: "05. 키워드 인자(keyword argument)",
      content: `<p>인자를 전달할 때 <span class="kw">매개변수이름=값</span> 형태로 명시하면 순서와 관계없이 전달할 수 있어요. 이를 키워드 인자(keyword argument)라고 합니다.</p>
<p>매개변수가 많아질수록 순서를 외우기 어려워지는데, 키워드 인자를 쓰면 코드를 읽는 사람도 어떤 값인지 바로 알 수 있어서 가독성이 높아집니다.</p>`,
      code: `def print_star(name, distance, magnitude="미측정"):
    print(f"별 이름: {name}")
    print(f"거리: {distance} 광년")
    print(f"밝기: {magnitude} 등급")

# 이름으로 지정하면 순서 바꿔도 OK
print_star(magnitude=-1.46, name="시리우스", distance=8.6)`
    },
    {
      type: "explore",
      title: "탐구 - 함수의 구조를 파헤쳐보자",
      q: "아래 코드를 자세히 관찰해보세요. def, 함수 이름, 괄호, 콜론(:), 들여쓰기가 각각 어떤 역할을 할까요? parameter와 argument는 각각 어디에 해당할까요? 세 가지 호출 방식의 차이는 무엇일까요?",
      summary: "def·이름·괄호·콜론·들여쓰기가 함수의 5가지 구성 요소. 정의부의 변수는 parameter, 호출부에서 전달하는 값은 argument. 기본값을 지정하면 인수를 생략할 수 있고, 키워드 인수로 순서와 무관하게 값을 전달할 수 있다.",
      code: `def print_star(name, distance, magnitude="미측정"):
    print(f"별 이름: {name}")
    print(f"거리: {distance} 광년")
    print(f"밝기: {magnitude} 등급")

print_star("시리우스", 8.6)
print_star("베텔게우스", 700, 0.42)
print_star(magnitude=-1.46, name="시리우스", distance=8.6)`
    },
    {
      type: "practice",
      title: "실습 - 당북곽의 별 관측 보고서",
      problems: [
        {
          title: "실습 1",
          desc: `<strong>문제:</strong> 당북곽이 별 관측 보고서를 작성해야 합니다.<br>아래 함수를 완성하세요.<br><br>조건: <code>observer</code>의 기본값은 <code>"당북곽"</code>으로 설정하세요.`,
          expected: `=== 관측 보고서 ===
관측자: 당북곽
별 이름: 시리우스 / 거리: 8.6 광년
---
=== 관측 보고서 ===
관측자: 이북곽
별 이름: 베텔게우스 / 거리: 700 광년`,
          starter: `def star_report(name, distance, observer=   ):  # 기본값을 채우세요
    print(f"=== 관측 보고서 ===")
    print(f"관측자: {      }")        # 빈칸을 채우세요
    print(f"별 이름: {name} / 거리: {distance} 광년")
    print("---")

star_report("시리우스", 8.6)
star_report("베텔게우스", 700, "이북곽")`,
          hints: [
            "기본값은 매개변수 뒤에 =값 으로 지정해요. observer=\"당북곽\" 처럼요.",
            "print(f\"관측자: {observer}\") 로 관측자를 출력하세요.",
            `def star_report(name, distance, observer="당북곽"):\n    print(f"=== 관측 보고서 ===")\n    print(f"관측자: {observer}")\n    print(f"별 이름: {name} / 거리: {distance} 광년")\n    print("---")\n\nstar_report("시리우스", 8.6)\nstar_report("베텔게우스", 700, "이북곽")`
          ]
        }
      ]
    }
  ]
},

{
  id: 2,
  title: "반환값(return value)",
  tag: "UNIT 02",
  sections: [
    {
      type: "desc",
      title: "01. 불편한 코드 - print만 하는 함수의 한계",
      content: `<p>연주시차(parallax)로 별까지의 거리를 계산하는 함수를 만들었어요. 그런데 문제가 생겼습니다.</p>
<p>이 함수는 계산 결과를 화면에 출력만 할 뿐, 그 값을 다른 곳에서 쓸 수가 없어요. 광년으로 변환하거나 다른 계산에 활용하고 싶은데 방법이 없죠.</p>
<p><span class="kw">print()</span>는 화면에 보여주는 것으로 끝입니다. 값을 프로그램 안으로 돌려주지 않아요.</p>`,
      code: `def star_distance(name, parallax):
    distance = 1 / parallax  # 연주시차로 거리 계산 (파섹)
    print(f"{name}까지의 거리: {distance:.2f} 파섹")

star_distance("시리우스", 0.379)

# 이 거리로 광년 변환을 하고 싶다면?
result = star_distance("시리우스", 0.379)
print(result * 3.26)  # None * 3.26 → 오류!`,
      after: `<div class="highlight amber">💡 print()는 화면에 보여주고 끝. 값을 돌려주지 않아요.</div>`
    },
    {
      type: "desc",
      title: "02. return 등장",
      content: `<p><span class="kw">return</span>은 함수가 계산한 결과를 호출한 곳으로 돌려보내는 명령입니다.</p>
<p>비유하자면, print()는 계산 결과를 칠판에 적고 지우는 것이고, return은 그 결과를 종이에 적어서 건네주는 거예요. 건네받은 종이(반환값)로 다음 계산을 이어갈 수 있죠.</p>
<p>return은 두 가지 역할을 합니다.<br>
① 값을 호출한 곳으로 <strong>전달</strong><br>
② return을 만나는 순간 함수 실행 <strong>즉시 종료</strong></p>`,
      code: `def star_distance(name, parallax):
    distance = 1 / parallax
    return distance  # 값을 돌려줌!

# 반환된 값을 변수에 받아서 활용
dist = star_distance("시리우스", 0.379)
print(f"파섹: {dist:.2f}")
print(f"광년: {dist * 3.26:.2f}")`
    },
    {
      type: "explore",
      title: "탐구 - print vs return",
      q: "아래 두 함수를 실행해보세요. result1과 result2에 각각 무엇이 담길지 먼저 예측해보고, 실행해서 확인해보세요. print와 return의 차이가 무엇인지 정리해보세요.",
      summary: "print는 화면에 출력만 하고 함수는 None을 반환한다. return은 값을 호출부로 돌려줘 변수에 저장하거나 다른 함수에 넘길 수 있다. 함수를 연결해 쓰려면 print가 아닌 return이 필요하다.",
      code: `def f1(x):
    print(x * 2)

def f2(x):
    return x * 2

result1 = f1(5)
result2 = f2(5)

print("result1:", result1)
print("result2:", result2)`
    },
    {
      type: "story",
      title: "📜 4000년 전, 바빌로니아의 서기관",
      content: `<p>기원전 1800년. 메소포타미아의 한 서기관이 점토판 앞에 앉아 있습니다.</p>
<p><strong>임무:</strong> 넓이가 2인 정사각형의 한 변의 길이를 구하라. 즉, √2를 구해야 합니다. 계산기도, 파이썬도 없습니다.</p>
<p><strong>서기관의 아이디어:</strong> "모르면 일단 1로 찍자." 넓이가 2인 정사각형의 변이 1이라면, 반대쪽 변은 2/1 = 2가 되어야 해. 1이랑 2가 너무 차이나니까 진짜 답은 그 사이 어딘가겠지. 평균을 내보자: (1 + 2/1) / 2 = 1.5. 1.5로 다시 해보면: (1.5 + 2/1.5) / 2 = 1.4166... 또 평균내면: (1.4166 + 2/1.4166) / 2 = 1.41421356...</p>`,
      table: [
        ["시도", "추측값", "오차"],
        ["1", "1.0", "오차 0.41421..."],
        ["2", "1.5", "오차 0.08578..."],
        ["3", "1.4166...", "오차 0.00242..."],
        ["4", "1.41421356...", "거의 정확!"]
      ],
      after: `<p>실제로 바빌로니아 점토판(YBC 7289)에 √2 = 1.41421296...이 새겨져 있어요. 소수점 아래 5자리까지 정확합니다.</p>
<p><strong>그리고 4000년 후, 파이썬으로:</strong></p>`,
      code: `import math

def sqrt_babylon(x, guess=1.0, tol=1e-10):
    while abs(guess**2 - x) > tol:
        guess = (guess + x/guess) / 2
    return guess  # return이 없으면 결과를 쓸 수 없어요!

print(f"√2 = {sqrt_babylon(2):.10f}")
print(f"√9 = {sqrt_babylon(9)}")
print(f"√144 = {sqrt_babylon(144)}")
print(f"검증: math.sqrt(2) = {math.sqrt(2):.10f}")`,
      codeAfter: `<p class="desc">서기관이 점토판에 반복해서 새기던 그 계산이, 지금 이 코드예요. 그리고 <span class="kw">return</span>이 없었다면? 결과를 밖에서 쓸 수 없었겠죠.</p>`,
      viz: 'babylon'
    },
    {
      type: "practice",
      title: "실습 - 제갈북곽의 거리 변환기",
      problems: [
        {
          title: "실습 1",
          desc: `<strong>문제:</strong> 제갈북곽은 관측 데이터가 모두 파섹(parsec) 단위인데, 보고서에는 광년(light-year)으로 써야 해요.<br>
<code>parsec_to_ly(parsec)</code> 함수를 완성하세요.<br><br>
조건: 반드시 <code>return</code>을 사용하세요. (print로만 출력하면 변환값을 다른 계산에 쓸 수 없어요.)<br><br>
공식: <strong>광년 = 파섹 × 3.26</strong>`,
          expected: `3.26
8.6024
326.0`,
          starter: `def parsec_to_ly(parsec):
    # 여기를 완성하세요
    pass

print(parsec_to_ly(1))
print(parsec_to_ly(2.64))
print(parsec_to_ly(100))`,
          hints: [
            "결과를 출력하는 게 아니라 돌려줘야 해요. return을 써보세요.",
            "return parsec * 3.26 으로 변환값을 반환하세요.",
            `def parsec_to_ly(parsec):\n    return parsec * 3.26\n\nprint(parsec_to_ly(1))\nprint(parsec_to_ly(2.64))\nprint(parsec_to_ly(100))`
          ]
        },
        {
          title: "실습 2",
          desc: `<strong>문제:</strong> 별의 연주시차를 arcsec 단위로 받아 거리(파섹)와 거리(광년)를 <strong>모두 반환</strong>하는 <code>get_distance(parallax)</code> 함수를 만드세요.<br><br>
공식: 거리(파섹) = 1 / parallax, 광년 = 파섹 × 3.26`,
          expected: `시리우스: 2.64 파섹, 8.60 광년
프록시마: 1.29 파섹, 4.20 광년`,
          starter: `def get_distance(parallax):
    # 파섹과 광년을 모두 반환하세요
    pass

parsec, ly = get_distance(0.379)
print(f"시리우스: {parsec:.2f} 파섹, {ly:.2f} 광년")

parsec, ly = get_distance(0.773)
print(f"프록시마: {parsec:.2f} 파섹, {ly:.2f} 광년")`,
          hints: [
            "return 뒤에 쉼표로 구분해서 여러 값을 반환할 수 있어요: return 값1, 값2",
            "parsec = 1 / parallax 로 계산하고, return parsec, parsec * 3.26 으로 반환하세요.",
            `def get_distance(parallax):\n    parsec = 1 / parallax\n    return parsec, parsec * 3.26\n\nparsec, ly = get_distance(0.379)\nprint(f"시리우스: {parsec:.2f} 파섹, {ly:.2f} 광년")\nparsec, ly = get_distance(0.773)\nprint(f"프록시마: {parsec:.2f} 파섹, {ly:.2f} 광년")`
          ]
        }
      ]
    }
  ]
},

{
  id: 3,
  title: "재귀함수(recursive function)",
  tag: "UNIT 03",
  sections: [
    {
      type: "desc",
      title: "01. 불편한 코드 - 반복문으로 구현한 바빌로니아",
      content: `<p>2단원에서 만든 바빌로니아 함수를 다시 볼게요. while로 잘 작동하고 있어요. 그런데 이 함수를 보면 흥미로운 점이 있어요.</p>
<p>"오차가 클 때 더 나은 추측으로 다시 계산한다"는 구조가 계속 반복되고 있죠. 이걸 다른 방식으로 표현할 수 없을까요?</p>`,
      code: `def sqrt_babylon(x, guess=1.0, tol=1e-10):
    while abs(guess**2 - x) > tol:   # 오차가 크면 계속
        guess = (guess + x/guess) / 2
    return guess

print(sqrt_babylon(2))`
    },
    {
      type: "desc",
      title: "02. 재귀(recursion) 등장",
      content: `<p><span class="kw">재귀함수(recursive function)</span>는 함수가 자기 자신을 호출하는 함수예요.</p>
<p>비유하자면 마트료시카 인형(러시아 인형)과 같아요. 인형을 열면 더 작은 같은 인형이 나오고, 가장 작은 인형에 도달할 때까지 계속 열어요. 재귀도 문제가 충분히 작아질 때까지 자기 자신을 계속 호출해요.</p>
<p>아래 코드를 while 버전과 나란히 비교해보세요. <span class="kw-g">while의 조건</span>과 <span class="kw-a">재귀의 탈출 조건</span>이 논리적으로 정확히 반대예요. 같은 문제를 두 가지 방식으로 표현한 거예요.</p>`,
      code: `# while 버전
def sqrt_babylon(x, guess=1.0, tol=1e-10):
    while abs(guess**2 - x) > tol:      # 오차가 크면 계속
        guess = (guess + x/guess) / 2
    return guess

# 재귀 버전
def sqrt_babylon_rec(x, guess=1.0, tol=1e-10):
    if abs(guess**2 - x) < tol:         # 오차가 작으면 종료
        return guess
    new_guess = (guess + x/guess) / 2
    return sqrt_babylon_rec(x, new_guess, tol)  # 자기 자신 호출

print(sqrt_babylon(2))       # 1.4142135623...
print(sqrt_babylon_rec(2))   # 1.4142135623... 똑같아요!`
    },
    {
      type: "desc",
      title: "03. 탈출 조건(base case) - 재귀의 핵심",
      content: `<p>재귀함수에서 절대 빠지면 안 되는 것이 <span class="kw">탈출 조건(base case)</span>이에요. 탈출 조건은 재귀 호출을 멈추는 조건입니다.</p>
<p>탈출 조건이 없으면 함수가 자기 자신을 무한히 호출하다가 결국 <span class="kw-a">RecursionError</span>가 발생해요. 파이썬은 재귀 호출 깊이에 제한(기본 1000번)을 두고 있기 때문이에요.</p>
<p>또 한 가지 중요한 점: 매 재귀 호출마다 문제가 점점 <strong>작아져야</strong> 해요. 그래야 언젠가 탈출 조건에 도달할 수 있거든요.</p>`,
      code: `# 탈출 조건이 없으면 어떻게 될까?
def sqrt_broken(x, guess=1.0):
    new_guess = (guess + x/guess) / 2
    return sqrt_broken(x, new_guess)  # 탈출 조건 없음!

# sqrt_broken(2)  # ← 실행하면 RecursionError 발생!
print("탈출 조건이 없으면 RecursionError가 발생합니다.")`
    },
    {
      type: "explore",
      title: "탐구 - while vs 재귀",
      q: "while 버전과 재귀 버전을 나란히 보세요. while의 조건(오차가 크면 계속)과 재귀의 탈출 조건(오차가 작으면 종료)은 어떤 관계인가요? 재귀에서 탈출 조건이 없으면 어떤 일이 벌어질까요? 예측해보고 정리해보세요.",
      summary: "while은 조건이 참인 동안 반복하고, 재귀는 자기 자신을 호출해 문제를 줄여가다 탈출 조건에서 멈춘다. 두 방식은 서로 변환 가능하며, 재귀에서 탈출 조건이 없으면 RecursionError가 발생한다.",
      code: `# while 버전과 재귀 버전 비교
def sqrt_while(x, guess=1.0, tol=1e-10):
    while abs(guess**2 - x) > tol:
        guess = (guess + x/guess) / 2
    return guess

def sqrt_rec(x, guess=1.0, tol=1e-10):
    if abs(guess**2 - x) < tol:
        return guess
    return sqrt_rec(x, (guess + x/guess) / 2, tol)

print(sqrt_while(25))
print(sqrt_rec(25))`
    },
    {
      type: "practice",
      title: "실습",
      problems: [
        {
          title: "실습 1 - 팩토리얼",
          desc: `<strong>문제:</strong> n의 팩토리얼을 재귀로 구현해보세요.<br><br>
팩토리얼: 5! = 5 × 4 × 3 × 2 × 1 = 120<br>
<code>factorial(n) = n × factorial(n-1)</code><br><br>
base case를 먼저 작성하세요. n이 0 또는 1일 때 어떤 값을 반환해야 할까요?`,
          expected: `120
5040
3628800`,
          starter: `def factorial(n):
    # base case를 작성하세요

    # 재귀 호출을 작성하세요
    pass

print(factorial(5))    # 120
print(factorial(7))    # 5040
print(factorial(10))   # 3628800`,
          hints: [
            "base case: n이 0 또는 1이면 1을 반환하세요. if n <= 1: return 1",
            "factorial(n) = n × factorial(n-1) 예요. return n * factorial(n-1) 을 써보세요.",
            `def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(5))\nprint(factorial(7))\nprint(factorial(10))`
          ]
        },
        {
          title: "실습 2 - 피보나치 수열",
          desc: `<strong>문제:</strong> 피보나치 수열을 재귀로 구현해보세요.<br><br>
피보나치 수열: 0, 1, 1, 2, 3, 5, 8, 13, 21, 55, ...<br>
<code>fibonacci(n) = fibonacci(n-1) + fibonacci(n-2)</code><br><br>
base case 두 개를 먼저 작성하세요. n=0과 n=1일 때 어떤 값을 반환해야 할까요?`,
          expected: `5
13
55`,
          starter: `def fibonacci(n):
    # base case 두 개를 작성하세요

    # 재귀 호출을 작성하세요
    pass

print(fibonacci(5))    # 5
print(fibonacci(7))    # 13
print(fibonacci(10))   # 55`,
          hints: [
            "base case: fibonacci(0) = 0, fibonacci(1) = 1. 두 조건 모두 작성하세요.",
            "fibonacci(n) = fibonacci(n-1) + fibonacci(n-2) 예요. return fibonacci(n-1) + fibonacci(n-2) 를 써보세요.",
            `def fibonacci(n):\n    if n == 0:\n        return 0\n    if n == 1:\n        return 1\n    return fibonacci(n-1) + fibonacci(n-2)\n\nprint(fibonacci(5))\nprint(fibonacci(7))\nprint(fibonacci(10))`
          ]
        },
      ]
    },
    {
      type: "story",
      title: "🌳 피보나치 재귀 트리 시각화",
      content: `<p>fibonacci(4)를 호출하면 몇 번이나 자기 자신을 부를까요? 트리에서 노드 하나 = 함수 호출 하나입니다. <strong>주황색</strong>은 현재 실행 중, <strong>초록색</strong>은 반환 완료입니다. 같은 값이 중복 계산되는 것에 주목해보세요!</p>`,
      viz: 'fibonacci'
    }
  ]
},

{
  id: 4,
  title: "람다(lambda)와 일급함수(first-class function)",
  tag: "UNIT 04",
  sections: [
    {
      type: "desc",
      title: "01. 불편한 코드",
      content: `<p>별 데이터를 정렬할 때 sort의 key에는 반드시 함수를 넘겨줘야 해요. 그런데 기준이 바뀔 때마다 def로 함수를 새로 만들어야 하죠. 딱 한 번만 쓸 함수인데 이름까지 붙여야 할까요?</p>`,
      code: `stars = [
    ("시리우스", 8.6, -1.46),
    ("베텔게우스", 700, 0.42),
    ("안타레스", 550, 0.96),
    ("프록시마", 4.2, 11.13)
]

def get_distance(star):
    return star[1]

def get_magnitude(star):
    return star[2]

def get_name(star):
    return star[0]

stars.sort(key=get_distance)   # 거리순
print(stars)`,
      after: `<div class="highlight amber">💡 get_distance, get_magnitude, get_name... 한 번씩만 쓰는데 일일이 이름을 붙여야 할까요?</div>`
    },
    {
      type: "desc",
      title: "02. lambda 등장",
      content: `<p><span class="kw">lambda</span>는 이름 없는 함수를 한 줄로 만드는 방법이에요. 딱 한 번만 쓸 간단한 함수를 만들 때 유용합니다.</p>
<p>형태: <span class="kw">lambda 매개변수: 표현식</span></p>
<p>return이 없어도 표현식의 결과가 자동으로 반환돼요. 단, 표현식 하나만 쓸 수 있어서 복잡한 로직에는 적합하지 않아요. 간단한 함수엔 lambda, 복잡한 함수엔 def를 쓰는 게 일반적이에요.</p>`,
      code: `stars = [
    ("시리우스", 8.6, -1.46),
    ("베텔게우스", 700, 0.42),
    ("안타레스", 550, 0.96),
    ("프록시마", 4.2, 11.13)
]

# def 버전
def get_distance(star):
    return star[1]
stars.sort(key=get_distance)

# lambda 버전 - 훨씬 간결!
stars.sort(key=lambda star: star[1])
stars.sort(key=lambda star: star[2])  # 밝기순
stars.sort(key=lambda star: star[0])  # 이름순

print(stars)`
    },
    {
      type: "desc",
      title: "03. 일급함수(first-class function)",
      content: `<p>여기서 잠깐, 흥미로운 이야기가 있어요.</p>
<p>위 코드에서 함수를 변수에 저장하고, 다른 함수의 인자로 전달했어요. 숫자나 문자열처럼요. 이게 당연해 보이지만 사실 모든 언어에서 가능한 건 아니에요.</p>
<p>프로그래밍에서 어떤 대상이 아무런 제약 없이 자유롭게 사용될 수 있을 때 <span class="kw">"일급 시민(first-class citizen)"</span>이라고 해요. 1960년대 컴퓨터 과학자 Christopher Strachey가 사회학의 신분제 개념을 프로그래밍에 가져온 거예요.</p>
<p>숫자, 문자열은 당연히 일급 시민이에요. 변수에 저장되고, 인자로 전달되고, 반환값으로 쓰이죠. 그런데 초기 언어들에서 함수는 그냥 호출만 할 수 있었어요. 변수에 저장도 안 되고, 인자로 전달도 안 됐죠. 이등 시민 취급이었던 거예요.</p>
<p>파이썬은 함수도 숫자나 문자열처럼 완전히 자유롭게 다룰 수 있어요. 함수가 일급 시민인 언어, 즉 <span class="kw-g">일급함수(first-class function)</span>를 지원하는 언어예요.</p>`,
      code: `# 1. 함수를 변수에 저장
f = lambda x: x * 2
print(f(5))  # 10

# 2. 함수를 인자로 전달
def apply(func, value):
    return func(value)

print(apply(lambda x: x ** 2, 4))  # 16

# 3. 함수를 반환값으로 사용
def multiplier(n):
    return lambda x: x * n  # 함수를 반환!

triple = multiplier(3)
print(triple(5))   # 15
print(triple(10))  # 30`
    },
    {
      type: "desc",
      title: "04. 고차함수(higher-order function) - map, filter",
      content: `<p>함수를 인자로 받거나 반환하는 함수를 <span class="kw">고차함수(higher-order function)</span>라고 해요. 일급함수가 가능하기 때문에 존재할 수 있는 개념이에요.</p>
<p><span class="kw-g">map(함수, 리스트)</span>: 리스트의 각 원소에 함수를 적용해요.<br>
<span class="kw-g">filter(함수, 리스트)</span>: 함수가 True인 원소만 남겨요.</p>
<p>lambda와 함께 쓰면 코드가 훨씬 간결해져요.</p>`,
      code: `stars = [
    ("시리우스", 8.6, -1.46),
    ("베텔게우스", 700, 0.42),
    ("안타레스", 550, 0.96),
    ("프록시마", 4.2, 11.13),
    ("알타이르", 16.7, 0.77),
    ("데네브", 2600, 1.25)
]

# map: 모든 별의 거리를 광년 → 파섹으로 변환
in_parsec = list(map(lambda s: (s[0], round(s[1]/3.26, 2), s[2]), stars))
print("파섹:", in_parsec[:2])

# filter: 100 광년 이내 별만
nearby = list(filter(lambda s: s[1] < 100, stars))
print("100광년 이내:", nearby)

# 거리순 정렬
stars.sort(key=lambda s: s[1])
print("거리순:", [s[0] for s in stars])`
    },
    {
      type: "explore",
      title: "탐구 - lambda vs def, 일급함수",
      q: "lambda와 def의 차이가 무엇인가요? 언제 lambda를 쓰고 언제 def를 쓰는 게 좋을까요? 그리고 일급함수가 지원되지 않는다면 map, filter 같은 고차함수는 존재할 수 있을까요? 정리해보세요.",
      summary: "lambda는 이름 없는 한 줄 함수로 간단한 식에 적합하고, def는 이름이 있어 재사용·디버깅에 유리하다. 파이썬에서 함수는 일급 객체이므로 변수에 담거나 다른 함수에 인수로 넘길 수 있고, 이 덕분에 map·filter 같은 고차함수가 가능하다."
    },
    {
      type: "practice",
      title: "실습 - 독고북곽의 별 데이터 분석",
      problems: [
        {
          title: "실습 1",
          desc: `<strong>문제:</strong> 독고북곽이 관측한 별 데이터를 lambda, map, filter를 활용해서 분석하세요.`,
          expected: `밝은 별(등급 1.0 이하): [('시리우스', 8.6, -1.46), ('베텔게우스', 700, 0.42), ('알타이르', 16.7, 0.77)]
파섹 변환: [('시리우스', 2.64), ('베텔게우스', 214.72)]
거리순: ['프록시마', '시리우스', '알타이르', '안타레스', '베텔게우스', '데네브']`,
          starter: `stars = [
    ("시리우스", 8.6, -1.46),
    ("베텔게우스", 700, 0.42),
    ("안타레스", 550, 0.96),
    ("프록시마", 4.2, 11.13),
    ("알타이르", 16.7, 0.77),
    ("데네브", 2600, 1.25)
]

# 문제 1: 밝기 등급이 1.0 이하인 별만 필터링 (숫자가 작을수록 밝아요)
bright = list(filter(                    , stars))
print("밝은 별(등급 1.0 이하):", bright)

# 문제 2: 처음 두 별의 거리를 광년 → 파섹으로 변환 (이름, 파섹만)
in_parsec = list(map(                    , stars[:2]))
print("파섹 변환:", in_parsec)

# 문제 3: 거리순으로 정렬 후 이름만 출력
stars.sort(key=                    )
print("거리순:", [s[0] for s in stars])`,
          hints: [
            "filter는 lambda s: s[인덱스] 조건 형태로, map은 lambda s: (s[0], round(s[1]/3.26, 2)) 형태로, sort의 key는 lambda s: s[1] 형태로 써보세요.",
            "밝기는 인덱스 2(s[2] <= 1.0), 거리는 인덱스 1(s[1])이에요.",
            `bright = list(filter(lambda s: s[2] <= 1.0, stars))\nprint("밝은 별(등급 1.0 이하):", bright)\n\nin_parsec = list(map(lambda s: (s[0], round(s[1]/3.26, 2)), stars[:2]))\nprint("파섹 변환:", in_parsec)\n\nstars.sort(key=lambda s: s[1])\nprint("거리순:", [s[0] for s in stars])`
          ]
        }
      ]
    }
  ]
}
];
