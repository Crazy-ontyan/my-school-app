import { NextResponse } from "next/server";

export async function GET() {
  const LAT = "34.2185";
  const LON = "133.6598";
  const API_KEY = process.env.OPENWEATHER_API_KEY;

  //単位を摂氏(metric)、言語を日本語(ja)に指定
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${LAT}&lon=${LON}&appid=${API_KEY}&units=metric&lang=ja`;

  try {
    const res = await fetch(url, { next: { revalidate: 3600 }});
    const data = await res.json();

    //明日のデータ（今日から数えて8個目〜15個目くらい）を取得
    const tomorrowForecasts = data.list.slice(8, 16);
    //明日のデータ（今日から数えて8個目〜15個目くらい）を取得
    const day_of_tomorrowForecasts = data.list.slice(17, 25);

    // 明日の全データの中から最高・最低を算出
    const tomorrowMaxTemp = Math.max(...tomorrowForecasts.map((i: any) => i.main.temp_max));
    const tomorrowMinTemp = Math.min(...tomorrowForecasts.map((i: any) => i.main.temp_min));

    // 明日の全データの中から最高・最低を算出
    const day_of_tomorrowMaxTemp = Math.max(...day_of_tomorrowForecasts.map((i: any) => i.main.temp_max));
    const day_of_tomorrowMinTemp = Math.min(...day_of_tomorrowForecasts.map((i: any) => i.main.temp_min));

    // 代表的な天気（正午ごろ）を取得
    const tomorrowMainWeather = tomorrowForecasts[4];
    const day_of_tomorrowMainWeather = day_of_tomorrowForecasts[4];

    const filtered = [
      {label: "明日",
        maxTemp: Math.round(tomorrowMaxTemp),
        minTemp: Math.round(tomorrowMinTemp),
        description: tomorrowMainWeather.weather[0].description,
        id: tomorrowMainWeather.weather[0].id,
        icon: tomorrowMainWeather.weather[0].icon
      },
      {label: "明後日",
        maxTemp: Math.round(day_of_tomorrowMaxTemp),
        minTemp: Math.round(day_of_tomorrowMinTemp),
        description: day_of_tomorrowMainWeather.weather[0].description,
        id: day_of_tomorrowMainWeather.weather[0].id,
        icon: day_of_tomorrowMainWeather.weather[0].icon
      }
    ];

    return NextResponse.json(filtered);
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}