# -*- coding: utf-8 -*-
"""MY DAY 가상 쇼핑 카탈로그 원본 (상품 200개).
각 줄: id | sub | 상품명 | 가격 | 설명 | 특징1;특징2;특징3 | 표시정보(meta) | 이미지 프롬프트(신규 상품만)
기존 32개 상품(f1~f8, c1~c8, s1~s8, t1~t8)의 ID·가격·이름은 그대로 유지합니다."""

CATS = [
 ('food', '음식·배달', ['한식','중식','일식','양식','치킨','피자','햄버거','분식','샐러드','야식']),
 ('cafe', '카페·디저트', ['커피','논커피·티','케이크','베이커리','도넛·쿠키','마카롱','아이스크림','빙수']),
 ('shop', '패션·잡화', ['상의','하의','아우터','신발','가방','시계','지갑','액세서리','스포츠웨어']),
 ('beauty', '뷰티·생활용품', ['스킨케어','메이크업','향수','헤어케어','바디케어','남성 그루밍','구강·위생','생활용품']),
 ('digital', '디지털·전자제품', ['스마트폰','태블릿','노트북','모니터','이어폰','헤드폰','스마트워치','스피커','게임기','카메라','PC 주변기기']),
 ('home', '홈·리빙', ['가구','침구','조명','주방용품','수납·정리','인테리어 소품','가전','반려식물']),
 ('hobby', '취미·문화', ['도서','음반','공연·전시','클래스','악기','문구','캠핑','운동','보드게임']),
 ('travel', '여행·여가', ['해외여행','국내여행','호텔·리조트','캠핑·글램핑','액티비티','스파·웰니스','크루즈']),
]

RAW = {
'food': """
f1|피자|트러플 머쉬룸 피자|28900|얇은 도우 위에 트러플 오일과 생모짜렐라를 듬뿍 올렸어요.|트러플 오일;생모짜렐라;씬 도우|배달 35분|
f2|일식|셰프 오마카세 초밥 12pc|42000|제철 생선으로 구성한 셰프 추천 초밥 세트.|제철 생선;12피스;셰프 추천|배달 40분|
f3|햄버거|수제 더블 치즈버거|15800|두툼한 패티 두 장과 체다치즈를 넣은 버거 단품.|더블 패티;체다치즈;단품|배달 25분|
f4|치킨|바삭 반반 치킨|23000|후라이드 반, 양념 반. 언제나 옳은 선택.|후라이드+양념;국내산 닭;무 포함|배달 30분|
f5|일식|진한 돈코츠 라멘|12500|18시간 끓인 사골 육수와 차슈, 반숙 계란.|18시간 육수;차슈 2장;반숙 계란|배달 30분|
f6|샐러드|연어 아보카도 포케|14900|가볍지만 든든한 하루 한 그릇.|생연어;아보카도;현미밥|배달 20분|
f7|양식|타코 플래터 6pc|19800|비프·쉬림프·치킨 타코와 살사 소스.|3가지 맛;살사 소스;라임 포함|배달 35분|
f8|양식|감바스 & 바게트|21000|마늘 향 가득한 올리브오일 새우 요리.|통새우;엑스트라 버진 올리브오일;바게트 포함|배달 35분|
f9|한식|한우 불고기 정식|16900|달큰한 한우 불고기에 밥과 반찬 3종을 곁들였어요.|1++ 한우;반찬 3종;공깃밥 포함|배달 30분|Korean bulgogi beef set meal with rice and three small side dishes on a tray
f10|한식|김치찌개 & 계란말이|11000|묵은지로 끓인 칼칼한 찌개와 폭신한 계란말이.|묵은지;돼지고기 듬뿍;계란말이 세트|배달 25분|Korean kimchi stew in a black earthenware pot with a plate of rolled omelette
f11|한식|돌솥 비빔밥|10500|누룽지까지 고소한 돌솥에 나물을 가득 담았어요.|돌솥 누룽지;나물 7종;고추장 별도|배달 25분|Korean dolsot bibimbap in a hot stone bowl with colorful vegetables and a fried egg
f12|중식|짜장면 & 탕수육 세트|27000|중국집 대표 메뉴를 한 번에 즐기는 세트.|짜장면 2;탕수육 소;소스 부먹·찍먹 선택|배달 30분|Chinese jajangmyeon black bean noodles and a plate of sweet and sour pork
f13|중식|얼얼한 마라탕|13500|원하는 재료를 골라 담은 얼얼하고 진한 마라탕.|맵기 선택;재료 12종;중국 당면|배달 35분|Spicy Chinese malatang soup in a large bowl with vegetables, tofu and glass noodles
f14|중식|해물 짬뽕|9500|오징어와 홍합이 듬뿍 들어간 불맛 짬뽕.|불맛;해산물 듬뿍;수타면|배달 30분|Korean-Chinese seafood jjamppong spicy red noodle soup with mussels and squid in a bowl
f15|일식|생연어 덮밥|14500|두툼하게 썬 생연어와 와사비 간장의 조화.|노르웨이산 연어;와사비 간장;미소국 포함|배달 30분|Japanese salmon donburi rice bowl with thick sliced raw salmon and a small miso soup
f16|양식|까르보나라 파스타|16800|생크림 없이 계란 노른자로 만든 정통 까르보나라.|정통 레시피;관찰레;페코리노 치즈|배달 30분|Spaghetti carbonara with guanciale and black pepper on a white plate
f17|양식|안심 스테이크|39000|미디엄 레어로 구운 안심 스테이크와 구운 채소.|호주산 안심 200g;굽기 선택;가니시 포함|배달 40분|Grilled beef tenderloin steak sliced medium rare with roasted vegetables on a plate
f18|치킨|순살 간장 치킨|21000|단짠 간장 소스를 입힌 바삭한 순살 치킨.|순살;간장 소스;치킨무 포함|배달 30분|Korean soy garlic boneless fried chicken pieces in a paper-lined basket
f19|피자|페퍼로니 피자 L|24900|짭조름한 페퍼로니를 빈틈없이 올린 라지 피자.|라지 사이즈;페퍼로니 듬뿍;갈릭 디핑 소스|배달 35분|Whole large pepperoni pizza on a wooden board
f20|햄버거|불고기 버거 세트|9800|달콤한 불고기 소스 버거와 감자튀김, 음료.|버거+사이드+음료;불고기 소스;세트 구성|배달 25분|Bulgogi burger with fries and a soda cup set
f21|분식|떡볶이 & 튀김 세트|14000|매콤달콤 떡볶이에 모둠 튀김을 곁들였어요.|쌀떡;모둠 튀김 5종;순대 추가 가능|배달 25분|Korean tteokbokki spicy rice cakes with assorted fried tempura in a takeout container
f22|분식|김밥 2줄 & 라볶이|12500|집 앞 분식집 감성 그대로, 김밥과 라볶이.|김밥 2줄;라볶이;단무지 포함|배달 20분|Two rolls of sliced Korean gimbap and a bowl of rabokki ramen rice cakes
f23|샐러드|닭가슴살 시저 샐러드|12900|촉촉한 닭가슴살과 파마산을 올린 시저 샐러드.|닭가슴살 120g;파마산;저칼로리 드레싱|배달 20분|Chicken breast caesar salad with parmesan and croutons in a bowl
f24|야식|족발 中|36000|쫄깃한 앞다리 족발과 쌈 채소, 막국수 포함.|앞다리살;쌈 채소;막국수 서비스|배달 40분|Korean jokbal braised pork trotters sliced on a platter with lettuce
f25|야식|소곱창 볶음|25000|고소한 소곱창을 매콤한 양념에 볶았어요.|국내산 소곱창;볶음밥 추가;매운맛 선택|배달 40분|Korean stir-fried beef intestines gopchang with vegetables on a hot plate
f26|한식|김치찌개|9000|묵은지와 돼지고기를 넣고 칼칼하게 끓인 찌개. 공기밥 별도.|묵은지;돼지고기;1인분|배달 25분|
f27|한식|계란말이|8000|대파와 당근을 넣어 폭신하게 말아낸 계란말이.|계란 4개;대파·당근;반찬·안주|배달 25분|
f28|양식|감바스 알 아히요|18000|마늘과 올리브오일에 새우를 익힌 스페인식 요리.|새우 10마리;마늘 올리브오일;페퍼론치노|배달 35분|
f29|양식|바게트|3500|겉은 바삭하고 속은 쫄깃한 프랑스식 바게트 한 개.|1개;프랑스식;감바스와 잘 어울려요|배달 35분|
f30|중식|짜장면|7000|춘장에 볶은 양파와 돼지고기를 올린 기본 짜장면.|1인분;수타면;단무지 포함|배달 30분|
f31|중식|탕수육 (소)|18000|바삭하게 튀긴 돼지고기에 새콤달콤한 소스.|소 사이즈;소스 따로;찹쌀 튀김옷|배달 30분|
f32|햄버거|불고기 버거|5500|달콤한 불고기 소스 버거 단품.|단품;불고기 소스;양상추|배달 25분|
f33|햄버거|감자튀김|2500|바삭하게 튀긴 감자튀김 한 봉지.|레귤러;케첩 포함;버거와 함께|배달 25분|
f34|분식|떡볶이|5000|쌀떡과 어묵을 넣은 매콤달콤 떡볶이.|1인분;쌀떡;어묵|배달 30분|
f35|분식|모둠 튀김|6000|김말이·오징어·고구마 튀김 모둠.|3종 5개;떡볶이 소스와;바삭|배달 30분|
f36|분식|김밥|3500|단무지·시금치·계란이 들어간 기본 김밥 한 줄.|1줄;참기름;기본 김밥|배달 25분|
f37|분식|라볶이|6000|라면 사리를 넣은 떡볶이.|1인분;라면 사리;삶은 계란|배달 30분|
""",
'cafe': """
c1|커피|시그니처 플랫화이트|6200|고소한 원두와 벨벳 같은 우유 거품.|싱글 오리진;벨벳 밀크폼;핫/아이스|픽업 5분|
c2|케이크|딸기 생크림 케이크|8500|제철 딸기를 듬뿍 넣은 한 조각의 행복.|제철 딸기;동물성 생크림;1조각|픽업 5분|
c3|베이커리|프렌치 버터 크루아상|4800|겹겹이 바삭한 AOP 버터 크루아상.|AOP 버터;72겹;당일 생산|픽업 5분|
c4|논커피·티|흑당 밀크티|6500|쫀득한 타피오카 펄과 진한 흑당 시럽.|타피오카 펄;흑당 시럽;당도 조절|픽업 7분|
c5|케이크|바스크 치즈케이크|7900|겉은 그을리고 속은 촉촉한 치즈케이크.|크림치즈 2종;수제;1조각|픽업 5분|
c6|도넛·쿠키|글레이즈드 도넛 6구|15600|갓 구운 도넛 여섯 개, 나눠 먹어도 혼자 먹어도.|6구 박스;당일 생산;오리지널 글레이즈|픽업 10분|
c7|아이스크림|피스타치오 젤라또|6800|시칠리아 피스타치오로 만든 진한 젤라또.|시칠리아산;2스쿱;젤라또 컵|픽업 5분|
c8|논커피·티|제주 말차 라떼|6000|쌉싸름하고 부드러운 제주 유기농 말차.|유기농 말차;오트밀크 변경 가능;아이스|픽업 5분|
c9|커피|아이스 아메리카노 L|4500|깔끔한 산미의 블렌드 원두로 내린 아메리카노.|라지 사이즈;하우스 블렌드;샷 추가 가능|픽업 3분|Iced americano coffee in a tall clear glass with ice cubes
c10|커피|바닐라 빈 라떼|5800|마다가스카르 바닐라 빈 시럽을 넣은 라떼.|바닐라 빈 시럽;에스프레소 2샷;핫/아이스|픽업 5분|Iced vanilla latte in a clear glass with milk swirls and a vanilla pod beside it
c11|커피|핸드드립 에티오피아|7000|꽃향과 과일향이 풍부한 싱글 오리진 드립.|에티오피아 예가체프;핸드드립;라이트 로스팅|픽업 8분|Pour-over coffee dripper on a glass server with fresh drip coffee
c12|논커피·티|얼그레이 밀크티|6300|베르가못 향이 은은한 홍차 밀크티.|얼그레이 잎차;우유;당도 조절|픽업 5분|Earl grey milk tea in a glass cup with a few loose tea leaves on a saucer
c13|논커피·티|자몽 에이드|6000|생자몽 과육을 듬뿍 넣은 상큼한 에이드.|생자몽 과육;탄산;아이스 전용|픽업 5분|Pink grapefruit ade with ice and a grapefruit slice in a tall glass
c14|케이크|클래식 티라미수|7500|마스카포네 크림과 에스프레소의 정석 조합.|마스카포네;에스프레소 시트;코코아 파우더|픽업 5분|A square slice of tiramisu dusted with cocoa on a small white plate
c15|베이커리|소금빵 3개|9000|겉은 바삭, 속은 버터 가득한 소금빵 세트.|3개입;프랑스 버터;게랑드 소금|픽업 5분|Three Japanese salt butter rolls shiopan on a small wooden board
c16|베이커리|시나몬 롤|5200|크림치즈 프로스팅을 올린 촉촉한 시나몬 롤.|크림치즈 프로스팅;시나몬 슈가;데워 먹기 좋아요|픽업 5분|A large cinnamon roll with cream cheese frosting on a plate
c17|마카롱|마카롱 6구 세트|15000|파스텔 컬러의 수제 마카롱 여섯 가지 맛.|6가지 맛;수제;선물 박스|픽업 10분|Six pastel colored macarons arranged in a small open gift box
c18|빙수|인절미 빙수|12500|고소한 콩가루와 떡을 올린 우유 눈꽃 빙수.|우유 눈꽃 얼음;인절미 떡;2인용|픽업 10분|Korean injeolmi bingsu shaved milk ice dessert topped with soybean powder and rice cake cubes in a bowl
c19|빙수|생망고 빙수|15900|생망고를 한가득 올린 시즌 빙수.|생망고;우유 얼음;2인용|픽업 10분|Mango bingsu shaved ice dessert piled with fresh mango cubes in a glass bowl
c20|도넛·쿠키|초코칩 쿠키 4개|8800|겉바속촉 뉴욕 스타일 초코칩 쿠키.|4개입;벨기에 초콜릿;뉴욕 스타일|픽업 5분|Four large New York style chocolate chip cookies stacked
c21|아이스크림|크로플 & 아이스크림|8500|바삭한 크로플에 바닐라 아이스크림을 얹었어요.|크로플;바닐라 아이스크림;메이플 시럽|픽업 7분|Croffle croissant waffle topped with a scoop of vanilla ice cream and syrup on a plate
c22|베이커리|에그 타르트 4구|10000|바삭한 페이스트리에 부드러운 커스터드.|4구;포르투갈식;당일 생산|픽업 5분|Four Portuguese egg tarts with caramelized tops in a small box
c23|케이크|레몬 파운드 케이크|6500|상큼한 레몬 글레이즈를 입힌 파운드 케이크.|레몬 글레이즈;1조각;촉촉한 식감|픽업 5분|A slice of lemon pound cake with white lemon glaze on a plate
c24|커피|콜드브루 원액 500ml|16000|집에서 즐기는 진한 콜드브루 원액.|500ml 병;16시간 추출;약 10잔 분량|택배 2일|A 500ml glass bottle of cold brew coffee concentrate with a glass of iced coffee
c25|케이크|수플레 팬케이크|14000|구름처럼 폭신한 일본식 수플레 팬케이크.|3단;생크림;제철 과일|픽업 15분|Three fluffy Japanese souffle pancakes stacked with whipped cream and berries on a plate
c26|베이커리|소금빵|3000|겉은 바삭, 속은 버터가 가득한 소금빵 한 개.|1개;발효 버터;천일염|매장 픽업|
c27|아이스크림|크로플|5500|크루아상 생지를 와플 기계에 구운 크로플.|1개;메이플 시럽;바삭|매장 픽업|
c28|아이스크림|바닐라 아이스크림|4000|바닐라 빈이 콕콕 박힌 아이스크림 한 스쿱.|1스쿱;바닐라 빈;컵|매장 픽업|
c29|도넛·쿠키|글레이즈드 도넛|2900|달콤한 글레이즈를 입힌 도넛 한 개.|1개;오리지널 글레이즈;당일 생산|매장 픽업|
c30|베이커리|에그 타르트|2800|바삭한 페이스트리에 부드러운 커스터드.|1개;포르투갈식;따뜻하게|매장 픽업|
""",
'shop': """
s1|가방|미니멀 레더 토트백|189000|어디에나 어울리는 부드러운 소가죽 토트백.|소가죽;A4 수납;내부 지퍼 포켓|무료배송|
s2|신발|화이트 레더 스니커즈|129000|매일 신고 싶은 클래식 화이트 스니커즈.|천연 가죽;쿠션 인솔;남녀 공용|무료배송|
s3|아우터|캐시미어 블렌드 롱코트|398000|가볍고 따뜻한 겨울의 정석.|캐시미어 10%;울 90%;롱 기장|무료배송|
s4|시계|클래식 메탈 워치|259000|심플한 다이얼의 데일리 시계.|사파이어 글라스;5기압 방수;스틸 브레이슬릿|무료배송|
fa01|상의|오버핏 옥스퍼드 셔츠|49000|탄탄한 옥스퍼드 원단의 버튼다운 셔츠.|면 100%;오버핏;버튼다운 칼라|무료배송|
fa02|상의|헤비 코튼 티셔츠 3팩|39000|매일 입기 좋은 두툼한 무지 티셔츠 3장.|3장 구성;260g 헤비 코튼;화이트·그레이·블랙|무료배송|
fa03|상의|메리노 울 니트|89000|까슬거림 없이 부드러운 메리노 울 크루넥.|메리노 울 100%;크루넥;세탁기 울코스|무료배송|
fa04|하의|와이드 데님 팬츠|69000|편안한 와이드 핏의 미디엄 블루 데님.|와이드 핏;미디엄 블루;논스트레치|무료배송|
fa05|하의|울 블렌드 슬랙스|79000|출근룩에 딱 맞는 세미 와이드 슬랙스.|울 30%;세미 와이드;구김 방지|무료배송|Charcoal gray wool blend tailored trousers folded neatly
fa06|하의|나일론 조거 팬츠|59000|가볍고 빨리 마르는 데일리 조거 팬츠.|나일론 스트레치;밴딩 허리;지퍼 포켓|무료배송|Black nylon jogger pants folded neatly
fa07|아우터|경량 다운 패딩|159000|가볍게 걸치는 구스 다운 경량 패딩.|구스 다운 80%;파우치 포함;발수 가공|무료배송|Navy lightweight quilted down puffer jacket laid flat
fa08|아우터|레더 라이더 재킷|289000|클래식한 실루엣의 양가죽 라이더 재킷.|양가죽;YKK 지퍼;크롭 기장|무료배송|Black leather biker rider jacket on a hanger
fa09|신발|첼시 부츠|169000|어떤 바지에도 어울리는 스웨이드 첼시 부츠.|스웨이드;고무 아웃솔;사이드 밴딩|무료배송|Pair of brown suede chelsea boots
fa10|신발|러닝화|139000|가벼운 쿠셔닝으로 오래 달리는 러닝화.|경량 쿠셔닝;통기성 메시;반사 디테일|무료배송|Pair of light gray and white running shoes with mesh upper
fa11|가방|캔버스 백팩|89000|15인치 노트북이 들어가는 튼튼한 백팩.|왁스 캔버스;15인치 노트북 수납;생활 방수|무료배송|Olive green waxed canvas backpack with leather straps
fa12|가방|미니 크로스백|79000|휴대폰과 지갑만 쏙 들어가는 미니 백.|비건 레더;조절 스트랩;3색|무료배송|Small black mini crossbody bag with thin strap
fa13|시계|오토매틱 다이버 워치|420000|200m 방수의 기계식 다이버 시계.|오토매틱 무브먼트;200m 방수;세라믹 베젤|무료배송|Automatic dive watch with black dial and stainless steel bracelet
fa14|지갑|레더 반지갑|89000|얇고 수납력 좋은 소가죽 반지갑.|소가죽;카드 6칸;지폐 수납|무료배송|Brown leather bifold wallet slightly open
fa15|지갑|미니 카드 지갑|49000|가볍게 들고 다니는 슬림 카드 지갑.|사피아노 가죽;카드 4칸;슬림|무료배송|Slim navy saffiano leather card holder
fa16|액세서리|실버 체인 목걸이|69000|데일리로 착용하기 좋은 925 실버 체인.|925 실버;45cm;변색 방지 코팅|무료배송|Thin sterling silver chain necklace arranged in a curve
fa17|액세서리|코튼 볼캡|35000|자연스럽게 떨어지는 워싱 코튼 볼캡.|워싱 코튼;사이즈 조절;6패널|무료배송|Beige washed cotton baseball cap
fa18|액세서리|울 머플러|59000|부드럽고 따뜻한 램스울 머플러.|램스울 100%;180cm;프린지|무료배송|Folded gray and charcoal plaid lambswool scarf with fringe
fa19|스포츠웨어|요가 레깅스|59000|부드럽게 감싸는 하이웨이스트 레깅스.|하이웨이스트;4방향 스트레치;땀 흡수|무료배송|Black high waist yoga leggings folded
fa20|스포츠웨어|윈드브레이커|99000|바람을 막아주는 가벼운 바람막이.|초경량;후드 수납;발수|무료배송|Light blue packable windbreaker jacket with hood laid flat
fa21|스포츠웨어|트레이닝 세트|119000|집에서도 밖에서도 편한 트레이닝 상하의.|상하의 세트;기모 안감;남녀 공용|무료배송|Gray sweatshirt and matching jogger pants training set folded
fa22|상의|헤비 코튼 티셔츠|15000|매일 입기 좋은 두툼한 무지 티셔츠 한 장.|260g 헤비 코튼;화이트;오버핏|무료배송|
fa23|스포츠웨어|트레이닝 집업 재킷|59000|가볍고 신축성 좋은 트레이닝 상의.|집업;신축성;S~XL|무료배송|
fa24|스포츠웨어|트레이닝 조거 팬츠|55000|발목 밴딩으로 활동하기 편한 조거 팬츠.|밴딩;지퍼 포켓;S~XL|무료배송|
""",
'beauty': """
s7|메이크업|시그니처 립 컬렉션|45000|데일리 컬러 3종 미니 세트.|3컬러;세미 매트;미니 사이즈|무료배송|
be01|스킨케어|수분 진정 토너|24000|민감한 피부를 촉촉하게 진정시키는 토너.|약산성;무향;300ml|무료배송|Clear glass bottle of hydrating facial toner with a minimal white label without text
be02|스킨케어|비타민C 세럼|38000|칙칙한 피부 톤을 맑게 가꿔주는 세럼.|비타민C 15%;스포이드;30ml|무료배송|Amber glass dropper bottle of vitamin C serum
be03|스킨케어|세라마이드 수분 크림|32000|건조한 피부 장벽을 지켜주는 보습 크림.|세라마이드;고보습;50ml|무료배송|White jar of moisturizing face cream with the lid off showing cream texture
be04|스킨케어|데일리 선크림 SPF50+|19800|백탁 없이 가볍게 발리는 선크림.|SPF50+ PA++++;무기자차;50ml|무료배송|White squeeze tube of sunscreen standing upright
be05|스킨케어|시트 마스크 10매|15000|매일 쓰기 좋은 수분 시트 마스크.|10매;히알루론산;저자극|무료배송|Stack of plain white sheet mask pouches without text
be06|메이크업|쿠션 파운데이션|36000|얇고 촘촘하게 밀착되는 쿠션.|SPF50+;리필 포함;21·23호|무료배송|Open makeup cushion compact with puff
be07|메이크업|아이섀도 팔레트|42000|웜·쿨톤 모두 어울리는 9색 팔레트.|9컬러;매트·쉬머;미러 포함|무료배송|Open eyeshadow palette with nine neutral brown and pink shades
be08|메이크업|롱래스팅 마스카라|22000|번짐 없이 하루 종일 유지되는 마스카라.|워터프루프;컬링 유지;블랙|무료배송|Black mascara tube with wand beside it
be09|향수|시트러스 오 드 퍼퓸 50ml|129000|상쾌한 베르가못과 화이트 머스크의 향.|50ml;시트러스·머스크;오 드 퍼퓸|무료배송|Elegant clear glass perfume bottle with a pale yellow liquid
be10|향수|머스크 우디 퍼퓸 100ml|189000|차분하고 따뜻한 우디 계열의 시그니처 향.|100ml;샌달우드·머스크;남녀 공용|무료배송|Heavy square dark glass perfume bottle with a black cap
be11|바디케어|핸드크림 3종 세트|25000|향이 다른 핸드크림 세 개를 담은 세트.|30ml×3;시어버터;선물 포장|무료배송|Three small hand cream tubes in sage, white and pink
be12|바디케어|바디 워시 & 로션 세트|34000|은은한 플로럴 향의 바디 케어 세트.|500ml×2;플로럴 향;펌프형|무료배송|Two matching pump bottles of body wash and body lotion in white
be13|헤어케어|두피 케어 샴푸|22000|건강한 두피를 위한 약산성 샴푸.|약산성;멘톨;500ml|무료배송|Tall matte green shampoo bottle with pump
be14|헤어케어|헤어 오일|28000|손상모에 윤기를 더하는 가벼운 헤어 오일.|아르간 오일;100ml;끈적임 없음|무료배송|Small glass bottle of golden argan hair oil with pump
be15|헤어케어|고속 헤어 드라이어|189000|빠르고 조용하게 말리는 고속 드라이어.|BLDC 모터;음이온;노즐 3종|무료배송|Modern white high speed hair dryer
be16|남성 그루밍|올인원 로션|26000|스킨·로션·에센스를 한 번에 끝내는 남성 로션.|올인원;산뜻한 마무리;200ml|무료배송|Navy blue men's all in one lotion bottle with pump
be17|남성 그루밍|전기 면도기|159000|피부 자극을 줄인 3중 날 전기 면도기.|3중 날;전신 방수;USB-C 충전|무료배송|Black rotary electric shaver
be18|구강·위생|음파 전동 칫솔|89000|분당 3만 번 진동의 음파 전동 칫솔.|음파 진동;모드 3종;2주 사용 배터리|무료배송|White sonic electric toothbrush on a charging base
be19|구강·위생|치약 & 가글 세트|16000|상쾌한 민트 향 치약과 가글 세트.|치약 2개;가글 1개;불소 함유|무료배송|Two toothpaste tubes and a mouthwash bottle in white and mint
be20|스킨케어|약산성 클렌징 폼|14000|부드러운 거품으로 순하게 씻어내는 클렌저.|약산성;150ml;저자극|무료배송|Facial cleansing foam tube with a little white foam
be21|생활용품|섬유 향수|18000|옷과 패브릭에 뿌리는 코튼 향 미스트.|코튼 향;300ml;탈취|무료배송|Fabric refresher spray bottle in frosted glass
be22|생활용품|친환경 세제 세트|29000|자연 유래 성분의 세탁·주방 세제 세트.|세탁+주방;자연 유래;리필형|무료배송|Two minimalist eco detergent refill bottles in white and green
be23|생활용품|호텔 수건 5매|35000|도톰하고 흡수력 좋은 호텔식 수건.|5매;40수 코마사;180g|무료배송|Stack of five fluffy white hotel towels folded
be24|메이크업|네일 컬러 세트|27000|데일리 컬러 4종 네일 폴리시 세트.|4컬러;속건;고광택|무료배송|Four small nail polish bottles in nude, red, beige and pink
be25|메이크업|데일리 립스틱|22000|촉촉하게 발리는 데일리 컬러 립스틱 한 개.|3.5g;세미 매트;로즈 컬러|무료배송|
be26|바디케어|핸드크림|9000|끈적임 없이 스며드는 핸드크림 한 개.|50ml;시어버터;무향|무료배송|
be27|바디케어|바디 워시|16900|은은한 플로럴 향의 바디 워시.|500ml;플로럴 향;펌프형|무료배송|
be28|바디케어|바디 로션|18900|가볍게 흡수되는 보습 바디 로션.|500ml;플로럴 향;펌프형|무료배송|
be29|구강·위생|치약|6900|상쾌한 민트 향 치약 한 개.|120g;민트;불소 함유|무료배송|
be30|구강·위생|구강 가글|9900|입 안을 개운하게 해 주는 가글.|750ml;민트;저자극|무료배송|
be31|생활용품|세탁 세제|15900|자연 유래 성분의 액체 세탁 세제.|2L;자연 유래;드럼·일반 겸용|무료배송|
be32|생활용품|주방 세제|8900|기름때를 말끔히 지우는 주방 세제.|750ml;1종 세척제;무향|무료배송|
be33|메이크업|네일 폴리시|7000|빠르게 마르는 네일 컬러 한 병.|10ml;퀵드라이;누드 핑크|무료배송|
""",
'digital': """
s5|헤드폰|노이즈캔슬링 헤드폰|359000|나만의 고요함을 선물하는 무선 헤드폰.|ANC;30시간 재생;멀티포인트|무료배송|
s8|카메라|빈티지 필름 카메라|168000|일상을 따뜻한 필름 감성으로.|35mm 필름;수동 초점;가죽 스트랩|무료배송|
di01|스마트폰|플래그십 스마트폰 256GB|1450000|선명한 6.7형 디스플레이와 트리플 카메라.|6.7형 OLED;256GB;트리플 카메라|무료배송|Modern flagship smartphone in titanium gray showing back triple camera and front screen
di02|스마트폰|폴더블 스마트폰|2390000|펼치면 태블릿이 되는 폴더블 폰.|7.6형 메인 화면;512GB;S펜 지원|무료배송|Foldable smartphone half opened standing like a book
di03|스마트폰|실속형 스마트폰|499000|꼭 필요한 기능을 담은 합리적인 스마트폰.|6.5형;128GB;5000mAh|무료배송|Affordable smartphone in pastel blue back view
di04|태블릿|11인치 태블릿|899000|그림, 필기, 영상까지 한 대로.|11형;펜슬 지원;Wi-Fi 128GB|무료배송|11 inch tablet with a stylus pencil beside it
di05|태블릿|미니 태블릿|649000|한 손에 들어오는 8형 미니 태블릿.|8.3형;가벼운 무게;64GB|무료배송|Small 8 inch mini tablet in silver
di06|노트북|14인치 울트라북|1690000|1kg 초반의 가벼운 고성능 노트북.|14형;16GB RAM;512GB SSD|무료배송|Slim silver 14 inch ultrabook laptop half open
di07|노트북|게이밍 노트북|2190000|고주사율 화면의 고성능 게이밍 노트북.|RTX 그래픽;165Hz;32GB RAM|무료배송|Black gaming laptop open with subtle keyboard backlight
di08|모니터|27인치 4K 모니터|459000|작업과 영상 모두 선명한 4K 모니터.|27형 4K;USB-C 65W;높이 조절|무료배송|27 inch 4K computer monitor on a minimal stand with a calm landscape wallpaper
di09|모니터|34인치 울트라와이드 모니터|689000|멀티태스킹에 강한 21:9 커브드 모니터.|34형 WQHD;커브드;144Hz|무료배송|Curved ultrawide computer monitor on a stand
di10|이어폰|노이즈캔슬링 무선 이어폰|279000|작은 몸집에 강력한 노이즈캔슬링.|ANC;무선 충전 케이스;IPX4|무료배송|White true wireless earbuds with an open charging case
di11|이어폰|오픈형 무선 이어폰|199000|귀가 편한 오픈형 무선 이어폰.|오픈형;공간 음향;6시간 재생|무료배송|Black wireless earbuds standing beside their small closed case
di12|헤드폰|스튜디오 모니터 헤드폰|229000|정확한 소리를 들려주는 모니터링 헤드폰.|밀폐형;플랫 응답;탈착식 케이블|무료배송|Black wired studio monitor headphones with coiled cable
di13|스마트워치|GPS 스마트워치|399000|운동과 건강을 꼼꼼히 기록하는 스마트워치.|GPS;심박·수면 측정;5ATM 방수|무료배송|Modern square smartwatch with sport band showing a simple watch face
di14|스마트워치|피트니스 밴드|69000|가볍게 차는 활동량 측정 밴드.|걸음·수면;14일 배터리;방수|무료배송|Slim black fitness tracker band
di15|게임기|휴대용 게임기|449000|어디서나 즐기는 휴대용 게임 콘솔.|7형 화면;TV 연결;조이컨트롤러|무료배송|Handheld game console with detachable colorful controllers on both sides
di16|게임기|게임 콘솔|629000|4K 게이밍을 즐기는 차세대 콘솔.|4K 120fps;1TB SSD;무선 컨트롤러|무료배송|White modern home game console standing upright with a wireless controller
di17|카메라|미러리스 카메라 키트|1390000|가볍고 선명한 풀프레임 미러리스.|2420만 화소;4K 영상;표준 줌 렌즈|무료배송|Black full-frame mirrorless camera with a zoom lens
di18|카메라|인스턴트 카메라|129000|찍자마자 사진이 나오는 즉석 카메라.|즉석 인화;셀피 미러;필름 10장 포함|무료배송|Pastel mint instant film camera with a printed blank photo
di19|PC 주변기기|무선 기계식 키보드|159000|타건감이 좋은 저소음 기계식 키보드.|저소음 적축;블루투스 3대;텐키리스|무료배송|Compact wireless mechanical keyboard with beige and gray keycaps
di20|PC 주변기기|무선 마우스|99000|손목이 편한 인체공학 무선 마우스.|인체공학;멀티 디바이스;충전식|무료배송|Ergonomic graphite wireless mouse
di21|PC 주변기기|USB-C 멀티 허브|59000|노트북 포트를 한 번에 늘려주는 8in1 허브.|8in1;4K HDMI;100W PD|무료배송|Aluminum USB-C multiport hub with short cable
di22|스피커|블루투스 스피커|149000|360도로 퍼지는 풍성한 사운드.|360도 사운드;IP67 방수;20시간 재생|무료배송|Cylindrical fabric bluetooth speaker in gray
di23|카메라|액션캠|459000|흔들림 없이 찍히는 5K 액션 카메라.|5.3K 영상;손떨림 보정;10m 방수|무료배송|Small black action camera with front screen
""",
'home': """
s6|인테리어 소품|우디 앰버 향초|38000|집 안을 따뜻하게 채우는 우디 향.|소이 왁스;50시간 연소;우디 앰버|무료배송|
ho01|가구|패브릭 2인 소파|690000|좁은 공간에도 잘 어울리는 컴팩트 소파.|2인용;생활 방수 패브릭;원목 다리|무료배송|Compact light gray fabric two-seater sofa with wooden legs
ho02|가구|원목 사이드 테이블|129000|소파 옆에 두기 좋은 원형 사이드 테이블.|오크 원목;지름 45cm;조립 간편|무료배송|Round oak wood side table
ho03|가구|라운지 체어|289000|오래 앉아도 편안한 라운지 체어.|부클레 패브릭;원목 프레임;쿠션 포함|무료배송|Cream boucle lounge chair with wooden frame
ho04|가구|원목 책상 120|249000|넉넉한 상판의 미니멀 원목 책상.|1200×600;애쉬 원목;케이블 홀|무료배송|Minimal ash wood desk with slim legs
ho05|침구|호텔식 구스 이불|259000|가볍고 포근한 구스 다운 이불.|구스 다운 90%;퀸 사이즈;사계절|무료배송|Fluffy white goose down duvet folded on a stack
ho06|침구|순면 침구 커버 세트|89000|부드러운 60수 순면 이불·베개 커버.|60수 순면;퀸 사이즈;베개 커버 2|무료배송|Folded set of sage green cotton bed sheets and pillowcases
ho07|침구|메모리폼 베개|69000|목을 편하게 받쳐주는 경추 베개.|메모리폼;경추 지지;커버 세탁 가능|무료배송|White ergonomic memory foam contour pillow
ho08|조명|플로어 스탠드 조명|159000|은은하게 공간을 밝히는 장 스탠드.|패브릭 갓;높이 160cm;풋 스위치|무료배송|Modern floor lamp with a white fabric shade and black metal stand
ho09|조명|무드 테이블 램프|89000|따뜻한 빛을 내는 버섯 모양 테이블 램프.|3단 밝기;무선 충전식;전구색|무료배송|Small white mushroom shaped table lamp glowing softly
ho10|주방용품|스테인리스 냄비 세트|189000|인덕션에서도 쓰는 3중 스테인리스 냄비.|3종 구성;인덕션 호환;통3중|무료배송|Set of three stainless steel cooking pots with glass lids
ho11|주방용품|핸드드립 커피 세트|79000|드리퍼, 서버, 주전자로 시작하는 홈카페.|드리퍼·서버·주전자;필터 100매;선물 박스|무료배송|Pour over coffee set with gooseneck kettle, ceramic dripper and glass server
ho12|주방용품|세라믹 식기 세트|119000|매일 쓰기 좋은 무광 세라믹 식기 12P.|12피스;무광 유약;식기세척기 사용|무료배송|Stack of matte white and gray ceramic plates and bowls
ho13|주방용품|무쇠 프라이팬|69000|평생 쓰는 무쇠 스킬렛 26cm.|26cm;시즈닝 완료;오븐 사용 가능|무료배송|Black cast iron skillet pan
ho14|수납·정리|리넨 수납 바스켓|39000|자주 쓰는 물건을 깔끔하게 담는 바스켓.|리넨;2개 세트;접이식|무료배송|Two natural linen storage baskets
ho15|수납·정리|모듈 선반|149000|공간에 맞게 쌓는 스틸 모듈 선반.|스틸;3단;확장 가능|무료배송|White steel modular shelving unit with a few books and plants
ho16|인테리어 소품|원형 벽 거울|89000|공간을 넓어 보이게 하는 원형 거울.|지름 60cm;메탈 프레임;벽걸이|무료배송|Round wall mirror with thin brass frame
ho17|인테리어 소품|리드 디퓨저|42000|은은하게 퍼지는 화이트 티 향 디퓨저.|200ml;화이트 티;스틱 8개|무료배송|Reed diffuser in a clear glass bottle with black rattan sticks
ho18|인테리어 소품|세라믹 화병|45000|한 송이만 꽂아도 멋스러운 화병.|핸드메이드;무광;높이 25cm|무료배송|Matte white ceramic vase with a single dried branch
ho19|가전|무선 청소기|549000|강력한 흡입력의 무선 스틱 청소기.|흡입력 200AW;60분 사용;먼지 비움 스테이션|무료배송|Modern white cordless stick vacuum cleaner standing upright
ho20|가전|에어프라이어 5.5L|159000|기름 없이 바삭하게, 투명창 에어프라이어.|5.5L;투명창;스팀 기능|무료배송|White air fryer with a glass viewing window
ho21|가전|공기청정기|329000|큰 거실도 빠르게 맑게 하는 공기청정기.|33평형;H13 필터;저소음 수면모드|무료배송|Tall white cylindrical air purifier
ho22|반려식물|몬스테라 화분|49000|키우기 쉬운 공기정화 식물 몬스테라.|높이 60cm;세라믹 화분;관리 가이드|무료배송|Monstera plant in a white ceramic pot
ho23|반려식물|올리브 나무|79000|거실에 지중해 분위기를 더하는 올리브 나무.|높이 90cm;토분 포함;햇빛 좋아함|무료배송|Small olive tree in a terracotta pot
ho24|인테리어 소품|울 러그|159000|발끝이 포근한 핸드메이드 울 러그.|160×230;울 혼방;미끄럼 방지|무료배송|Rolled cream and beige wool area rug partly unrolled
ho25|주방용품|핸드드립 드리퍼|25000|홈카페의 시작, 세라믹 핸드드립 드리퍼.|세라믹;1~4인용;필터 별도|무료배송|
""",
'hobby': """
hb01|도서|베스트셀러 장편소설|16800|올해 가장 많이 읽힌 장편소설.|양장본;432쪽;작가 사인본(가상)|무료배송|A thick hardcover novel book with a plain sage green cover, no text
hb02|도서|에세이 3권 세트|45000|지친 하루에 위로가 되는 에세이 세트.|3권 세트;슬립 케이스;책갈피 증정|무료배송|Three paperback essay books in pastel colors stacked, plain covers without text
hb03|도서|디자인 아트북|52000|세계 디자이너들의 작업을 담은 아트북.|240쪽;풀컬러;대형판|무료배송|Large design art book lying open showing abstract colorful pages
hb04|음반|재즈 명반 LP|42000|턴테이블로 듣는 재즈 명반 바이닐.|180g LP;게이트폴드;재즈 클래식|무료배송|A vinyl record partly pulled out of a plain blue album sleeve
hb05|음반|블루투스 턴테이블|289000|LP와 블루투스 스피커를 모두 쓰는 턴테이블.|벨트 드라이브;블루투스 출력;포노 앰프 내장|무료배송|Wooden turntable record player with a vinyl on the platter
hb06|공연·전시|뮤지컬 VIP석|170000|화제의 뮤지컬을 가장 좋은 자리에서.|VIP석 1매;주말 공연;모바일 티켓|모바일 티켓|Two printed theatre tickets and a red velvet curtain detail, no readable text
hb07|공연·전시|미술 전시 티켓 2매|36000|주말 데이트에 좋은 현대미술 전시.|2매;도슨트 포함;사전 예약|모바일 티켓|Bright modern art gallery room with large abstract paintings on white walls
hb08|공연·전시|콘서트 R석|154000|좋아하는 아티스트의 단독 콘서트.|R석 1매;스탠딩 불가;모바일 티켓|모바일 티켓|Concert stage with warm spotlights and a silhouetted crowd
hb09|클래스|원데이 도예 클래스|75000|물레로 나만의 컵을 만드는 2시간 수업.|2시간;재료비 포함;소성 후 택배|예약제|Hands shaping wet clay on a pottery wheel in a studio
hb10|클래스|베이킹 원데이 클래스|69000|휘낭시에와 마들렌을 직접 굽는 수업.|3시간;재료 포함;포장 박스 제공|예약제|Baking class table with financiers, madeleines and baking tools
hb11|악기|어쿠스틱 기타|329000|입문자도 편하게 치는 탑 솔리드 기타.|탑 솔리드;컷어웨이;케이스 포함|무료배송|Natural wood acoustic guitar standing upright
hb12|악기|디지털 피아노|690000|해머 액션 88건반 디지털 피아노.|88건반 해머 액션;스탠드 포함;헤드폰 단자|무료배송|Black digital piano with 88 keys on a stand
hb13|악기|콘서트 우쿨렐레|129000|맑은 소리의 마호가니 우쿨렐레.|콘서트 사이즈;마호가니;튜너 포함|무료배송|Mahogany concert ukulele
hb14|문구|만년필|89000|매끄럽게 써지는 스틸 닙 만년필.|EF닙;컨버터 포함;선물 케이스|무료배송|Black fountain pen with gold nib lying diagonally with its cap
hb15|문구|가죽 다이어리|39000|1년을 기록하는 가죽 커버 다이어리.|소가죽 커버;만년형;리필 가능|무료배송|Tan leather bound journal notebook with an elastic band
hb16|문구|수채화 물감 세트|58000|발색 좋은 전문가용 고체 수채화 24색.|24색;고체형;붓 2자루|무료배송|Open watercolor paint palette with 24 colors and two brushes
hb17|캠핑|원터치 텐트|259000|1분이면 설치되는 4인용 원터치 텐트.|4인용;원터치 설치;UV 차단|무료배송|Beige dome camping tent set up
hb18|캠핑|캠핑 체어 2개|119000|가볍게 펼치는 릴렉스 캠핑 체어.|2개 세트;알루미늄 프레임;수납 가방|무료배송|Two folding camping chairs in olive green
hb19|캠핑|LED 캠핑 랜턴|49000|따뜻한 빛의 충전식 캠핑 랜턴.|3단 밝기;USB-C 충전;방수|무료배송|Vintage style LED camping lantern glowing warmly
hb20|운동|요가 매트 6mm|59000|미끄럽지 않고 쿠션감 좋은 요가 매트.|6mm;TPE;스트랩 포함|무료배송|Rolled sage green yoga mat with strap
hb21|운동|조절식 덤벨 세트|89000|무게를 바꿔 쓰는 조절식 덤벨.|2~10kg 조절;2개;거치대 포함|무료배송|Pair of black adjustable dumbbells
hb22|운동|로드 자전거|1290000|입문부터 중급까지 탈 수 있는 로드 자전거.|알루미늄 프레임;22단;디스크 브레이크|무료배송|Matte gray road bicycle side view
hb23|보드게임|전략 보드게임|59000|친구들과 밤새 즐기는 전략 보드게임.|2~4인;60분;한국어판|무료배송|Strategy board game box open with wooden pieces and cards on a board, no text
hb24|보드게임|1000피스 퍼즐|32000|풍경화가 완성되는 1000피스 직소 퍼즐.|1000피스;50×75cm;액자 별도|무료배송|Partly completed jigsaw puzzle of a landscape with loose pieces
hb25|클래스|필라테스 10회권|350000|소수정예 기구 필라테스 10회 이용권.|10회;그룹 4인;3개월 유효|예약제|Bright pilates studio with a reformer machine
hb26|도서|에세이 (단권)|15000|지친 하루에 위로가 되는 에세이 한 권.|1권;240쪽;양장|무료배송|
""",
'travel': """
t1|해외여행|파리 5박 7일|2890000|에펠탑이 보이는 부티크 호텔과 센강 산책.|왕복 항공;부티크 호텔 5박;센강 크루즈|항공+호텔|CDG,PARIS
t2|호텔·리조트|발리 풀빌라 4박|1890000|정글 뷰 프라이빗 풀빌라에서의 휴식.|왕복 항공;풀빌라 4박;조식 포함|항공+풀빌라|DPS,BALI
t3|해외여행|교토 료칸 3박|980000|노천탕이 있는 전통 료칸과 가이세키.|왕복 항공;료칸 3박;가이세키 석식|항공+료칸|KIX,KYOTO
t4|해외여행|아이슬란드 오로라 투어|4500000|밤하늘을 수놓는 오로라를 만나는 7일.|왕복 항공;오로라 투어 3회;캐빈 숙박|항공+투어|KEF,REYKJAVIK
t5|국내여행|제주 감성 숙소 2박|420000|돌담 너머 귤밭이 보이는 독채 숙소.|왕복 항공;독채 2박;렌터카 24시간|항공+숙소|CJU,JEJU
t6|해외여행|프라하 구시가지 5박|2390000|붉은 지붕과 야경이 아름다운 도시.|왕복 항공;호텔 5박;야경 투어|항공+호텔|PRG,PRAGUE
t7|호텔·리조트|하와이 와이키키 6박|3290000|오션뷰 리조트와 서핑 레슨 포함.|왕복 항공;오션뷰 6박;서핑 레슨|항공+리조트|HNL,HONOLULU
t8|해외여행|스위스 기차 여행 7박|4890000|알프스를 가로지르는 파노라마 열차.|왕복 항공;스위스 패스;호텔 7박|항공+패스|ZRH,ZURICH
t9|해외여행|뉴욕 맨해튼 6박|3590000|센트럴파크와 브로드웨이를 걷는 6박.|왕복 항공;맨해튼 호텔;뮤지컬 1회|항공+호텔|JFK,NEW YORK|New York Manhattan skyline at golden hour seen from a rooftop
t10|해외여행|바르셀로나 5박|2690000|가우디 건축과 지중해 해변의 도시.|왕복 항공;호텔 5박;사그라다 파밀리아 입장|항공+호텔|BCN,BARCELONA|Barcelona colorful Gaudi architecture rooftops with the Mediterranean sea in the distance
t11|해외여행|방콕 4박|890000|야시장과 루프톱 바가 있는 방콕 여행.|왕복 항공;호텔 4박;마사지 1회|항공+호텔|BKK,BANGKOK|Bangkok golden temple roofs and river at sunset
t12|호텔·리조트|몰디브 수상 빌라 4박|5900000|에메랄드빛 바다 위 수상 빌라.|왕복 항공;수상 빌라 4박;올인클루시브|항공+리조트|MLE,MALDIVES|Maldives overwater villas on a turquoise lagoon
t13|호텔·리조트|다낭 리조트 4박|990000|가족 여행에 좋은 해변 리조트.|왕복 항공;리조트 4박;조식 포함|항공+리조트|DAD,DANANG|Danang beach resort pool with palm trees and the ocean
t14|국내여행|부산 오션뷰 호텔 2박|380000|광안대교 야경이 보이는 오션뷰 호텔.|KTX 왕복;오션뷰 2박;조식 포함|KTX+호텔|PUS,BUSAN|Busan Gwangan bridge at night with city lights and the sea
t15|국내여행|강릉 바다 펜션 2박|290000|파도 소리를 들으며 쉬는 바닷가 펜션.|KTX 왕복;펜션 2박;카페거리 근처|KTX+숙소|GNG,GANGNEUNG|Gangneung east sea beach with pine trees and calm waves in the morning
t16|국내여행|경주 한옥 스테이 2박|320000|고즈넉한 한옥에서 보내는 이틀.|KTX 왕복;한옥 2박;야경 투어|KTX+한옥|GJU,GYEONGJU|Traditional Korean hanok guesthouse courtyard with tiled roofs in Gyeongju
t17|캠핑·글램핑|가평 글램핑 1박|260000|바비큐와 불멍이 있는 숲속 글램핑.|1박;바비큐 세트;불멍 장작|숙박|GPY,GAPYEONG|Glamping bell tent in a forest with warm string lights at dusk
t18|액티비티|제주 서핑 레슨|89000|초보도 일어서는 2시간 서핑 레슨.|2시간;장비 대여;강사 1:4|예약제|CJU,JEJU|Surfboards lined up on a sandy beach with gentle waves
t19|액티비티|세부 스쿠버다이빙 3박|1190000|열대어와 함께하는 다이빙 여행.|왕복 항공;리조트 3박;다이빙 2회|항공+리조트|CEB,CEBU|Underwater coral reef with tropical fish in clear blue water
t20|해외여행|시드니 6박|3190000|오페라하우스와 본다이 비치가 있는 여름 도시.|왕복 항공;호텔 6박;하버 크루즈|항공+호텔|SYD,SYDNEY|Sydney harbour with the opera house at sunset
t21|스파·웰니스|홋카이도 온천 4박|1290000|설경을 바라보는 노천 온천 여행.|왕복 항공;온천 료칸 4박;석식 포함|항공+료칸|CTS,SAPPORO|Outdoor Japanese hot spring onsen surrounded by snow
t22|스파·웰니스|산사 템플스테이 1박|90000|산사에서 보내는 고요한 하룻밤.|1박 2식;명상·차담;발우공양|숙박|SEL,SEOUL|Korean mountain temple with wooden halls and misty forest
t23|크루즈|지중해 크루즈 7박|4990000|로마에서 출발해 지중해 섬을 도는 크루즈.|왕복 항공;발코니 객실 7박;전 식사|항공+크루즈|CIV,ROME|Large white cruise ship sailing on the deep blue Mediterranean sea
t24|크루즈|싱가포르 크루즈 4박|1590000|싱가포르에서 출발하는 동남아 크루즈.|왕복 항공;오션뷰 객실;전 식사|항공+크루즈|SIN,SINGAPORE|Cruise ship deck pool at sunset with sea view
t25|액티비티|평창 스키 리조트 2박|450000|설원을 달리는 겨울 스키 여행.|리조트 2박;리프트권 2일;장비 렌탈|숙박|PYC,PYEONGCHANG|Ski slope with skiers and snowy pine trees on a sunny day
""",
}

# 세트 상품: 실제로 세트로 파는 품목. parts = 함께 들어 있는 단품 ID
SETS = {'f12': ['f30', 'f31'], 'f20': ['f32', 'f33'], 'f21': ['f34', 'f35'], 'c6': ['c29'], 'c17': [], 'c20': [], 'c22': ['c30'],
        'fa21': ['fa23', 'fa24'], 's7': ['be25'], 'be11': ['be26'], 'be24': ['be33'], 'ho06': [], 'ho10': [], 'ho11': ['ho25'], 'ho12': [], 'f9': []}
# 단품으로 나눈 옛 묶음 상품: 목록에서는 숨기고(기록·찜·장바구니 호환을 위해 데이터는 유지) 대신 단품을 보여줘요
SPLIT = {'f10': ['f26', 'f27'], 'f8': ['f28', 'f29'], 'f22': ['f36', 'f37'], 'c15': ['c26'], 'c21': ['c27', 'c28'], 'fa02': ['fa22'],
         'be12': ['be27', 'be28'], 'be19': ['be29', 'be30'], 'be22': ['be31', 'be32'], 'hb02': ['hb26']}

def parse():
    items = []
    for cat, label, subs in CATS:
        for line in RAW[cat].strip().splitlines():
            p = line.split('|')
            it = dict(id=p[0], cat=cat, sub=p[1], name=p[2], price=int(p[3]), desc=p[4], features=p[5].split(';'), meta=p[6])
            rest = p[7:]
            if cat == 'travel':
                code, city = rest[0].split(','); it['code'] = code; it['city'] = city; rest = rest[1:]
            it['prompt'] = rest[0] if rest and rest[0] else ''
            assert it['sub'] in subs, (it['id'], it['sub'])
            if it['id'] in SETS: it['set'] = True; it['parts'] = SETS[it['id']]
            if it['id'] in SPLIT: it['retired'] = True; it['splitInto'] = SPLIT[it['id']]
            items.append(it)
    return items

if __name__ == '__main__':
    its = parse()
    from collections import Counter
    print(len(its), Counter(i['cat'] for i in its), sum(1 for i in its if i['prompt']))
    ids = [i['id'] for i in its]; assert len(ids) == len(set(ids))
