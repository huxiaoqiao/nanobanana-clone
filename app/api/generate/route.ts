import { NextResponse } from "next/server"

type GenerateRequestBody = {
  prompt: string
  imageDataUrl: string
  model?: string
}

export async function POST(req: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "缺少 OPENROUTER_API_KEY 环境变量" }, { status: 500 })
  }

  let body: GenerateRequestBody
  try {
    body = (await req.json()) as GenerateRequestBody
  } catch {
    return NextResponse.json({ error: "请求体必须为 JSON" }, { status: 400 })
  }

  const prompt = body.prompt?.trim()
  const imageDataUrl = body.imageDataUrl?.trim()
  const model = body.model?.trim() || "google/gemini-3-pro-image-preview"

  if (!prompt) {
    return NextResponse.json({ error: "prompt 不能为空" }, { status: 400 })
  }
  if (!imageDataUrl?.startsWith("data:image/")) {
    return NextResponse.json({ error: "imageDataUrl 必须是 data:image/* 的 Data URL" }, { status: 400 })
  }

  const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL || "http://localhost:3000",
      "X-Title": process.env.OPENROUTER_APP_NAME || "image-editor-clone",
    },
    body: JSON.stringify({
      model,
      modalities: ["image", "text"],
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
        },
      ],
    }),
  })

  const data = (await upstream.json().catch(() => null)) as any
  if (!upstream.ok) {
    return NextResponse.json(
      { error: data?.error?.message || "上游 API 调用失败", details: data },
      { status: upstream.status },
    )
  }

  const images: string[] =
    data?.choices?.[0]?.message?.images
      ?.map((img: any) => img?.image_url?.url)
      ?.filter((url: unknown): url is string => typeof url === "string" && url.length > 0) || []

  if (images.length === 0) {
    return NextResponse.json(
      { error: "API 未返回 images 字段", details: data?.choices?.[0]?.message || data },
      { status: 502 },
    )
  }

  return NextResponse.json({ images })
}

