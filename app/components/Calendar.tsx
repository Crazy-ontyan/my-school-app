import  Schedule  from "./Schedule"
import  WidgetCalendar  from "./WidgetCalendar"

export default function Calendar() {
  return(
    <div className="mx-4">
      <div className="m-2 flex">
        <WidgetCalendar />
        <Schedule />
      </div>
    </div>
  )
}