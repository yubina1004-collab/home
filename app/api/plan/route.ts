// 여행 일정을 GPT에게 요청하고 결과를 돌려주는 서버 코드입니다
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

// OpenAI 클라이언트 준비 (API 키는 .env.local에서 자동으로 가져옴)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 프론트에서 보내준 여행 조건을 받아서 GPT에게 일정을 만들어달라고 요청합니다
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { destination, mustVisit, days, people, travelStyle, budget } = body;

  // GPT에게 보낼 명령문 (프롬프트) 작성
  const prompt = `
당신은 전문 여행 플래너입니다. 아래 조건에 맞는 여행 일정을 만들어주세요.

[여행 조건]
- 여행지: ${destination}
- 필수 방문 장소/활동: ${mustVisit}
- 여행 기간: ${days}일
- 인원: ${people}명
- 여행 스타일: ${travelStyle}
- 예산 수준: ${budget}

[응답 형식 - 반드시 아래 JSON 형식으로만 응답하세요]
{
  "title": "여행 제목",
  "summary": "여행 전체 요약 (2-3문장)",
  "tips": ["여행 팁 1", "여행 팁 2", "여행 팁 3"],
  "days": [
    {
      "day": 1,
      "date": "1일차",
      "theme": "오늘의 테마",
      "schedules": [
        {
          "time": "09:00",
          "place": "장소명",
          "activity": "활동 설명",
          "duration": "소요시간",
          "tip": "꿀팁 (선택)"
        }
      ],
      "meals": {
        "breakfast": "아침 추천 식당/메뉴",
        "lunch": "점심 추천 식당/메뉴",
        "dinner": "저녁 추천 식당/메뉴"
      },
      "accommodation": "숙소 추천"
    }
  ]
}
`;

  // GPT API 호출
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "당신은 친절하고 상세한 여행 플래너입니다. 반드시 JSON 형식으로만 응답하세요.",
      },
      { role: "user", content: prompt },
    ],
    // JSON 형식으로만 답해달라고 강제 설정
    response_format: { type: "json_object" },
    temperature: 0.8,
  });

  // GPT가 돌려준 텍스트를 JSON으로 변환해서 프론트에 보내줌
  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return NextResponse.json(result);
}
