"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/supabase";

const dayNames = ["日", "月", "火", "水", "木", "金", "土"];
const today = new Date();
const today_youbi = dayNames[today.getDay()];

export default function TimetableList() {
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
      .channel("realtime_timetable_list")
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

  const todayTimetable = timetable.filter(
    (item) => item.day_of_week === today_youbi,
  );

  return (
    <ul className="m-5">
      {todayTimetable.map((item: any) => (
        <li key={item.id} className="m-2">
          {item.period}コマ目: {item.subject}
          {item.room && <span>({item.room})</span>}
        </li>
      ))}
    </ul>
  );
}
