
import { NextResponse } from "next/server";

const API_KEY = "40a6082d045f425291541ebdb93975a1";
const HOST = "nexoraplatform-alpha.vercel.app";

export async function POST(request: Request) {
  try {
    const { urls } = await request.json();

    if (
      !Array.isArray(urls) ||
      urls.length === 0 ||
      urls.length > 10000 ||
      !urls.every((url) => {
        if (typeof url !== "string") return false;

        try {
          const parsed = new URL(url);

          return (
            parsed.protocol === "https:" &&
            parsed.hostname === HOST
          );
        } catch {
          return false;
        }
      })
    ) {
      return NextResponse.json(
        { error: "Lista de URLs no válida" },
        { status: 400 }
      );
    }

    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        host: HOST,
        key: API_KEY,
        keyLocation: `https://${HOST}/${API_KEY}.txt`,
        urlList: urls,
      }),
    });

    return NextResponse.json({
      success: response.ok,
      status: response.status,
      message: await response.text(),
    });
  } catch {
    return NextResponse.json(
      { error: "Error al enviar las URLs" },
      { status: 500 }
    );
  }
}