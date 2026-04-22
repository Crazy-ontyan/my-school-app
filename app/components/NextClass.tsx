"use client";

import { supabase } from "@/supabase";
import { useEffect, useState } from "react";

const dayNames = ["日", "月", "火", "水", "木", "金", "土"];
const today = new Date();
const today_youbi = dayNames[today.getDay()];

export default function NextClass() {
  const [nextClass, setNextClass] = useState<any | null>(null);
  const [timetable, setTimetable] = useState<any[]>([]);

  const fetchNewData = async () => {
    const { data } = await supabase
      .from("timetables")
      .select("*")
      .order("period");
    if (data) setTimetable(data);
  };

  useEffect(() => {
    fetchNewData();

    //リアルタイム購読の設定
    const channel = supabase
      .channel("realtime_timetable_next_class")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "timetables" },
        (payload) => {
          //何か変更があったらデータを再取得する(またはpayloadを元にstateを更新)
          fetchNewData();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const updateGreeting = () => {
      const todayTimetable = timetable.filter(
        (item) => item.day_of_week === today_youbi,
      );

      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();

      const totalMinutes = hours * 60 + minutes;

      if (totalMinutes < 530) {
        setNextClass(
          todayTimetable.find((item) => Number(item.period) === 1) ?? null,
        );
      } else if (totalMinutes >= 530 && totalMinutes < 630) {
        setNextClass(
          todayTimetable.find((item) => Number(item.period) === 2) ?? null,
        );
      } else if (totalMinutes >= 630 && totalMinutes < 770) {
        setNextClass(
          todayTimetable.find((item) => Number(item.period) === 3) ?? null,
        );
      } else if (totalMinutes >= 770 && totalMinutes < 870) {
        if (todayTimetable.find((item) => Number(item.period) === 4)) {
          setNextClass(
            todayTimetable.find((item) => Number(item.period) === 4) ?? null,
          );
        } else setNextClass(null);
      } else setNextClass(null);
    };

    updateGreeting(); // 初回実行

    // 1分ごとにチェックして更新（任意）
    const timer = setInterval(updateGreeting, 60000);
    return () => clearInterval(timer);
  }, [timetable]);

  return (
    <div className="flex my-8 justify-center mr-6">
      <div className="text-5xl">次</div>
      <div className="font-bold text-5xl ml-10">
        {nextClass?.subject ?? "なし"}
      </div>
    </div>
  );
}
