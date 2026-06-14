import { Suspense } from "react";
import NextClass from "./components/NextClass";
import Timetable from "./components/Timetable";
import Weather from "./components/Weather";
import Calendar from "./components/Calendar";
import Kondate from "./components/Kondate";

const today = new Date();
const day = today.getDate();
const dayNames = ["日", "月", "火", "水", "木", "金", "土"];
const today_youbi = dayNames[today.getDay()];

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <div className="fixed left-[200px] right-0 h-screen">
      <div className="flex items-center justify-center rounded-full border border-zinc-700 m-5 h-[30%]">
        <div className="flex items-center space-x-4 w-[80%]">
          <div className="pr-4 w-[400px] h-[200px] border-r border-zinc-700">
            <div className="flex justify-start">
              <div
                className="border-r border-zinc-700 font-bold text-6xl text-right pr-4 h-[70px]"
                id="day"
              >
                {day}
              </div>
              <div className="[writing-mode:vertical-rl] font-bold mt-3 ml-4">
                {today_youbi}曜日
              </div>
            </div>
            <NextClass />
          </div>

          <div className="pl-4 w-[400px] h-[200px]">
            <div className="font-bold text-2xl">時間割</div>
            <Timetable />
          </div>
        </div>
      </div>
      <div className="flex">
        <div className="w-[400px] m-5 rounded-4xl border border-zinc-700 mt-15 ml-15">
          <Suspense fallback={<LoadingSkeleton />}>
            <Weather />
          </Suspense>
        </div>
        <div className="w-[800px] m-5 rounded-4xl border-2 border-zinc-700 mt-15">
          <Calendar />
        </div>
      </div>
      <div className="border-2 rounded-4xl border-zinc-700 mt-15 mx-4">
        <Kondate />
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="p-6 border rounded-xl bg-gray-100 animate-pulse">
      <div className="h-6 w-32 bg-gray-300 mb-4 rounded"></div>
      <div className="h-10 w-20 bg-gray-300 mb-2 rounded"></div>
      <div className="h-4 w-24 bg-gray-300 rounded"></div>
    </div>
  );
}
