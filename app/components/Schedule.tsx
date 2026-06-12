import { supabase } from "@/supabase";
import { format } from "date-fns";

const today = new Date();

export default async function Schedule() {
  const { data: schedules, error } = await supabase
    .from("schedules")
    .select("*")
    .order("date");

  if (error) {
    console.error(error.message);
    return null;
  }

  const todaySchedule = schedules.filter((schedule) => {
    if (schedule.date === format(today, "yyyy-MM-dd")) {
      return true;
    } else return false;
  });

  return (
    <div className="m-2 ml-5">
      <div className="font-bold text-2xl">今日の予定</div>
      <ul>
        {todaySchedule?.map((schedule: any) => (
          <li className="mt-4" key={schedule.title}>
            <div className="bg-[#37D7FF]/13 rounded-2xl w-[400px]">
              <div className="flex p-3">
                <div className="border-l-3 border-[#019EFF] h-12" />
                <div className="ml-2">
                  <div>{schedule.title}</div>
                  {schedule.allDay ? (
                    <div>終日</div>
                  ) : (
                    <div>
                      {schedule.startTime?.slice(0, 5)} -{" "}
                      {schedule.endTime?.slice(0, 5)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
        {!todaySchedule && (
          <div className="text-2xl ml-[180px] mt-[100px]">none</div>
        )}
      </ul>
    </div>
  );
}
