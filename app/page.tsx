"use client";

// 여행 플래너의 메인 페이지입니다
// 사용자가 여행 조건을 입력하면 AI가 일정을 만들어줍니다

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// 일정 데이터의 타입 정의 (GPT가 돌려주는 데이터 구조)
type Schedule = {
  time: string;
  place: string;
  activity: string;
  duration: string;
  tip?: string;
};

type DayPlan = {
  day: number;
  date: string;
  theme: string;
  schedules: Schedule[];
  meals: { breakfast: string; lunch: string; dinner: string };
  accommodation: string;
};

type TravelPlan = {
  title: string;
  summary: string;
  tips: string[];
  days: DayPlan[];
};

export default function Home() {
  // 사용자가 입력한 여행 조건을 저장하는 변수들
  const [destination, setDestination] = useState("");
  const [mustVisit, setMustVisit] = useState("");
  const [days, setDays] = useState("3");
  const [people, setPeople] = useState("2");
  const [travelStyle, setTravelStyle] = useState("");
  const [budget, setBudget] = useState("");

  // AI가 만들어준 여행 일정을 저장하는 변수
  const [plan, setPlan] = useState<TravelPlan | null>(null);
  // 로딩 상태 (AI가 일정 만드는 중인지 여부)
  const [loading, setLoading] = useState(false);
  // 에러 메시지
  const [error, setError] = useState("");

  // "일정 생성하기" 버튼을 눌렀을 때 실행되는 함수
  async function handleGenerate() {
    if (!destination || !mustVisit || !travelStyle || !budget) {
      setError("여행지, 필수 장소, 여행 스타일, 예산을 모두 입력해주세요!");
      return;
    }

    setLoading(true);
    setError("");
    setPlan(null);

    // 서버(API)에 여행 조건을 보내서 GPT 일정을 받아옴
    const response = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destination, mustVisit, days, people, travelStyle, budget }),
    });

    if (!response.ok) {
      setError("일정 생성에 실패했습니다. 잠시 후 다시 시도해주세요.");
      setLoading(false);
      return;
    }

    const data = await response.json();
    setPlan(data);
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100">
      {/* 상단 헤더 */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-blue-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <span className="text-3xl">✈️</span>
          <div>
            <h1 className="text-xl font-bold text-blue-900">AI 여행 플래너</h1>
            <p className="text-xs text-blue-500">필수 조건을 입력하면 AI가 완벽한 일정을 만들어드려요</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* 조건 입력 카드 */}
        <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-blue-900 flex items-center gap-2">
              <span>🗺️</span> 여행 조건 입력
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* 여행지 입력 */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">
                📍 여행지 <span className="text-red-400">*</span>
              </Label>
              <Input
                placeholder="예: 도쿄, 파리, 제주도, 베트남 다낭"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="border-blue-200 focus:border-blue-400"
              />
            </div>

            {/* 필수 방문 장소 */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">
                ⭐ 필수 포함 장소 / 활동 <span className="text-red-400">*</span>
              </Label>
              <Textarea
                placeholder="예: 에펠탑, 루브르 박물관, 현지 시장 방문, 와인 투어&#10;꼭 가고 싶은 곳이나 하고 싶은 것을 자유롭게 적어주세요!"
                value={mustVisit}
                onChange={(e) => setMustVisit(e.target.value)}
                className="border-blue-200 focus:border-blue-400 min-h-[100px]"
              />
            </div>

            {/* 기간 + 인원 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">📅 여행 기간</Label>
                <Select value={days} onValueChange={setDays}>
                  <SelectTrigger className="border-blue-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 10, 14].map((d) => (
                      <SelectItem key={d} value={String(d)}>
                        {d}일 ({d - 1}박 {d}일)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">👥 인원</Label>
                <Select value={people} onValueChange={setPeople}>
                  <SelectTrigger className="border-blue-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["1", "2", "3", "4", "5", "6"].map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}명
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 여행 스타일 + 예산 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">
                  🎒 여행 스타일 <span className="text-red-400">*</span>
                </Label>
                <Select value={travelStyle} onValueChange={setTravelStyle}>
                  <SelectTrigger className="border-blue-200">
                    <SelectValue placeholder="선택해주세요" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="관광/명소 위주">🏛️ 관광 / 명소 위주</SelectItem>
                    <SelectItem value="맛집 탐방 위주">🍜 맛집 탐방 위주</SelectItem>
                    <SelectItem value="휴양/힐링">🏖️ 휴양 / 힐링</SelectItem>
                    <SelectItem value="액티비티/체험">🎿 액티비티 / 체험</SelectItem>
                    <SelectItem value="쇼핑 위주">🛍️ 쇼핑 위주</SelectItem>
                    <SelectItem value="문화/역사 탐방">🗿 문화 / 역사 탐방</SelectItem>
                    <SelectItem value="자연/트레킹">🌿 자연 / 트레킹</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">
                  💰 예산 수준 <span className="text-red-400">*</span>
                </Label>
                <Select value={budget} onValueChange={setBudget}>
                  <SelectTrigger className="border-blue-200">
                    <SelectValue placeholder="선택해주세요" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="절약형 (저예산)">💚 절약형 (저예산)</SelectItem>
                    <SelectItem value="알뜰형 (중간 예산)">💛 알뜰형 (중간 예산)</SelectItem>
                    <SelectItem value="여유형 (넉넉한 예산)">🧡 여유형 (넉넉한 예산)</SelectItem>
                    <SelectItem value="럭셔리 (고급 여행)">💜 럭셔리 (고급 여행)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 에러 메시지 */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-600 text-sm">
                ⚠️ {error}
              </div>
            )}

            {/* 일정 생성 버튼 */}
            <Button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-base rounded-xl"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span> AI가 최적의 일정을 만들고 있어요...
                </span>
              ) : (
                "✨ AI 여행 일정 생성하기"
              )}
            </Button>
          </CardContent>
        </Card>

        {/* 로딩 중 안내 메시지 */}
        {loading && (
          <div className="text-center py-12 space-y-3">
            <div className="text-5xl animate-bounce">✈️</div>
            <p className="text-blue-700 font-medium">AI가 당신만의 여행 일정을 만들고 있어요!</p>
            <p className="text-blue-400 text-sm">보통 10~20초 정도 걸려요</p>
          </div>
        )}

        {/* AI가 만들어준 여행 일정 결과 */}
        {plan && (
          <div className="space-y-6">
            {/* 여행 요약 카드 */}
            <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              <CardContent className="pt-6 pb-6">
                <div className="flex items-start gap-3">
                  <span className="text-4xl">🌏</span>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold">{plan.title}</h2>
                    <p className="text-blue-100 leading-relaxed">{plan.summary}</p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Badge className="bg-white/20 text-white border-white/30">{destination}</Badge>
                      <Badge className="bg-white/20 text-white border-white/30">{days}일</Badge>
                      <Badge className="bg-white/20 text-white border-white/30">{people}명</Badge>
                      <Badge className="bg-white/20 text-white border-white/30">{travelStyle}</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 여행 팁 */}
            {plan.tips && plan.tips.length > 0 && (
              <Card className="border-0 shadow-lg bg-amber-50 border-amber-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-amber-800 text-base flex items-center gap-2">
                    💡 AI 여행 꿀팁
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {plan.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-amber-700 text-sm">
                        <span className="mt-0.5 text-amber-500">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* 날짜별 일정 */}
            {plan.days && plan.days.map((dayPlan) => (
              <Card key={dayPlan.day} className="border-0 shadow-lg bg-white/90 backdrop-blur-sm overflow-hidden">
                {/* 날짜 헤더 */}
                <div className="bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm opacity-80">{dayPlan.date}</span>
                      <h3 className="text-lg font-bold">{dayPlan.theme}</h3>
                    </div>
                    <div className="text-3xl font-black opacity-20">D{dayPlan.day}</div>
                  </div>
                </div>

                <CardContent className="pt-5 space-y-5">
                  {/* 시간대별 일정 */}
                  <div className="space-y-3">
                    {dayPlan.schedules && dayPlan.schedules.map((schedule, i) => (
                      <div key={i} className="flex gap-4 group">
                        {/* 시간 */}
                        <div className="flex-shrink-0 text-right">
                          <span className="text-blue-600 font-semibold text-sm bg-blue-50 px-2 py-1 rounded-lg">
                            {schedule.time}
                          </span>
                        </div>
                        {/* 구분선 */}
                        <div className="flex flex-col items-center">
                          <div className="w-2.5 h-2.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                          {i < dayPlan.schedules.length - 1 && (
                            <div className="w-0.5 h-full bg-blue-100 mt-1" />
                          )}
                        </div>
                        {/* 내용 */}
                        <div className="flex-1 pb-3">
                          <p className="font-semibold text-gray-800">{schedule.place}</p>
                          <p className="text-gray-600 text-sm mt-0.5">{schedule.activity}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                              ⏱ {schedule.duration}
                            </span>
                          </div>
                          {schedule.tip && (
                            <p className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg mt-2">
                              💡 {schedule.tip}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 식사 정보 */}
                  {dayPlan.meals && (
                    <div className="bg-green-50 rounded-xl p-4 space-y-2">
                      <p className="text-xs font-semibold text-green-700 uppercase tracking-wide">🍽️ 식사 추천</p>
                      <div className="grid grid-cols-3 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">아침</p>
                          <p className="text-gray-700">{dayPlan.meals.breakfast}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">점심</p>
                          <p className="text-gray-700">{dayPlan.meals.lunch}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">저녁</p>
                          <p className="text-gray-700">{dayPlan.meals.dinner}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 숙소 */}
                  {dayPlan.accommodation && (
                    <div className="flex items-center gap-2 text-sm text-purple-700 bg-purple-50 px-4 py-2.5 rounded-xl">
                      <span>🏨</span>
                      <span className="font-medium">숙소:</span>
                      <span>{dayPlan.accommodation}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {/* 다시 생성 버튼 */}
            <Button
              onClick={() => { setPlan(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              variant="outline"
              className="w-full border-blue-300 text-blue-600 hover:bg-blue-50 py-5"
            >
              🔄 다른 일정 만들어보기
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
