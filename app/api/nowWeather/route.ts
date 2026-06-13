import { NextResponse } from "next/server";

export async function GET() {
  const LAT = "34.2185";
  const LON = "133.6598";
  const API_KEY = process.env.OPENWEATHER_API_KEY

  //単位を摂氏(metric)、言語を日本語(ja)に指定
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${LAT}&lon=${LON}&appid=${API_KEY}&units=metric&lang=ja`;

  try {
    const res = await fetch(url, { next: { revalidate: 600 }});
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}
