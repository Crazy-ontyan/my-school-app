"use client";

import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import { supabase } from "@/supabase";

export default function WidgetCalendar() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [eventSchedules, setEventSchedules] = React.useState<any[]>([]);

  const fetchNewData = async () => {
    const { data, error } = await supabase
      .from("schedules")
      .select("*")
      .order("date");

    if (data) {
      setEventSchedules(data);
    }

    if (error) {
      console.error(error);
    }
  };

  React.useEffect(() => {
    fetchNewData();

    const channel = supabase
      .channel("realtime_calendar_schedule")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "schedules",
        },
        (payload) => {
          fetchNewData();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      eventSchedules={eventSchedules}
      className="rounded-md border w-[300px]"
      captionLayout="dropdown"
    />
  );
}
