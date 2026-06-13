
import { headers } from "next/headers";
import Image from "next/image";

export default async function Weather() {
  const headersList = await headers();
  const host = headersList.get("host");
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
  const baseUrl = `${protocol}://${host}`;

  const nowWeatherRes = await fetch(`${baseUrl}/api/nowWeather`);
  const forecastRes = await fetch(`${baseUrl}/api/forecast`);

  if(!nowWeatherRes.ok) return <div>今の天気を取得できませんでした</div>;
  if(!forecastRes.ok) return <div>天気予報を取得できませんでした</div>;
  const nowWeatherData = await nowWeatherRes.json();
  const forecastData = await forecastRes.json();
  const nowTemp = Math.round(nowWeatherData.main.temp);

  const nowConditionId = nowWeatherData.weather[0].id
  const tomorrowConditionId = forecastData[0].id;
  const day_of_tomorrowConditionId = forecastData[1].id;

  // IDに基づいてアイコンや背景を出し分ける
  const getStatusWeather = (id:any) => {
    if (id >= 200 && id < 300) return "/weather/thunder.svg"; // 雷
    if (id >= 500 && id < 600) return "/weather/rainy.svg"; // 雨
    if (id === 800) return "/weather/sunny.svg";            // 快晴
    return "/weather/cloudy.svg";
  };

  return (
    <div className="mx-4">
      <div className="border-b border-zinc-700">
        <div className="flex justify-center p-7">
          <div>
            <div className="font-bold text-2xl">Kagawa.Takuma</div>
            <div className="font-extrabold text-5xl mt-3">{nowTemp ?? "--"}℃</div>
          </div>
          <Image
            src={getStatusWeather(nowConditionId)}
            alt={nowWeatherData.weather[0].description}
            width={80}
            height={80}
            className="mt-5 ml-10"
          />
        </div>
      </div>
      <div className="flex h-45">
        <div className="border-r border-zinc-700 m-2 ml-3 pr-5 pt-3">
          <div className="text-xl">{forecastData[0].label}</div>
          <div className="flex m-2 mt-5">
            <Image src={getStatusWeather(tomorrowConditionId)} alt={forecastData[0].description} width={70} height={70} />
            <div className="ml-4 text-2xl">
              <div>{forecastData[0].maxTemp}℃</div>
              <div>{forecastData[0].minTemp}℃</div>
            </div>
          </div>
        </div>
        <div className="m-2 pl-2 pt-3">
          <div className="text-xl">{forecastData[1].label}</div>
          <div className="flex m-2 mt-5">
            <Image src={getStatusWeather(day_of_tomorrowConditionId)} alt={forecastData[1].description} width={70} height={70} />
            <div className="ml-4 text-2xl">
              <div>{forecastData[1].maxTemp}℃</div>
              <div>{forecastData[1].minTemp}℃</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
