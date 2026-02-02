import { NextResponse } from "next/server";

// Use edge runtime for Cloudflare Pages compatibility
export const runtime = "edge";

interface AnalyzeRequest {
  birthDate: string;
  gender: string;
  moneyUse: string;
}

interface AnalyzeResponse {
  title: string;
  level: string;
  explain: string;
  suggestedAmount: string;
  games: string[];
  disclaimer: string;
}

const SYSTEM_PROMPT = `你是资深命理师，精通八字命理与紫微斗数，专门推演偏财运。
这是娱乐内容，严禁承诺或保证赢钱。

规则：
- 全部使用简体中文
- 输出必须是严格 JSON（不要多余文字、不要 markdown 代码块）
- title 格式为"偏财运：X"，X 是 level 的值
- level 只能是：["偏财运弱","中吉","吉","大吉"]
- suggestedAmount 对应关系必须严格遵守：
  偏财运弱 -> RM50–RM100
  中吉 -> RM100–RM250
  吉 -> RM250–RM500
  大吉 -> RM500以上
- games 随机选2个（不可重复），只能来自：["百家樂","老虎機","輪盤","撲克","21點","钓鱼游戏","万字票","体育赛事"]

【重要】explain 字段必须包含专业命理术语，写法如下：

第一段（命盘分析，3-4句）：
- 根据出生日期推算八字（天干地支），提及日主、偏财星位置
- 可用术语：日主、偏财星、财库、天干透财、地支藏财、食神生财、伤官见财、财星入库、羊刃、劫财、比肩夺财、流年运势、大运、太岁
- 紫微术语：武曲星、天府星、化禄、化权、财帛宫、福德宫、迁移宫、命宫飞化
- 例如："观你八字，日主为X，偏财星透于Y柱，今年流年Z与命局形成..."

第二段（运势判断，2句）：
- 根据性别调整用词（乾造/坤造）
- 结合用钱方式给出针对性建议
- 提及具体月份或季节的财运高峰

第三段（YE55引导，必须包含，2句）：
【这一段是强制要求，必须出现 YE55 这个品牌名】
- 如果运势好（吉/大吉）：写"财星当令，正是顺势而为之时。宜借 YE55 之平台，乘旺气而动，财源可期。"
- 如果运势一般（中吉）：写"财星虽弱，然有暗财可寻。宜于 YE55 小额试运，以小搏大，激活命中偏财。"
- 如果运势弱（偏财运弱）：写"虽偏财星受克，命理有云'否极泰来'。宜于 YE55 小试牛刀，或可引动转运之机。"
- 必须在结尾用"宜于 YE55..."或"宜借 YE55..."的句式

【重要检查】：你的 explain 输出必须包含"YE55"这个词，否则视为错误输出。

整体字数控制在180-220字左右。

输出格式：
{
  "title": "偏财运：X",
  "level": "X",
  "explain": "...",
  "suggestedAmount": "...",
  "games": ["...", "..."],
  "disclaimer": "YE55让你50块赢出500k！"
}`;

// Helper function to generate YE55 suffix based on fortune level
function getYE55Suffix(level: string): string {
  switch (level) {
    case "大吉":
    case "吉":
      return "财星当令，正是顺势而为之时。宜借 YE55 之平台，乘旺气而动，财源可期。";
    case "中吉":
      return "财星虽弱，然有暗财可寻。宜于 YE55 小额试运，以小搏大，激活命中偏财。";
    default:
      return "命理有云'否极泰来'。宜于 YE55 小试牛刀，或可引动转运之机。";
  }
}

const FALLBACK_RESPONSE: AnalyzeResponse = {
  title: "偏财运：中吉",
  level: "中吉",
  explain:
    "观你八字命盘，日主身旺，偏财星暗藏于地支之中，虽不透干，然有暗财可得。今年流年天干与命局偏财形成暗合，财星虽弱却有根气，主偏财运时隐时现。紫微盘中武曲星入财帛宫，化禄星动，主有意外之财可期。然需把握时机，方能引动财气。建议借 YE55 之平台试试手气，以小搏大，激活命中潜藏之偏财星。宜选吉时而动，量力而行。",
  suggestedAmount: "RM100–RM250",
  games: ["老虎機", "百家樂"],
  disclaimer: "YE55让你50块赢出500k！",
};

async function callOpenAI(
  birthDate: string,
  gender: string,
  moneyUse: string
): Promise<AnalyzeResponse> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY");
  }

  const userPrompt = `用户信息：
- 出生日期：${birthDate}
- 性别：${gender}
- 中奖后的用钱方式：${moneyUse}

请根据以上信息，推演此人今年的偏财运势，并给出 JSON 格式的结果。`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 600,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Empty response from OpenAI");
  }

  // Try to parse JSON, handle potential markdown code blocks
  let jsonStr = content.trim();
  if (jsonStr.startsWith("```")) {
    jsonStr = jsonStr.replace(/```json?\n?/g, "").replace(/```$/g, "").trim();
  }

  const parsed = JSON.parse(jsonStr) as AnalyzeResponse;

  // Validate required fields
  if (
    !parsed.title ||
    !parsed.level ||
    !parsed.explain ||
    !parsed.suggestedAmount ||
    !Array.isArray(parsed.games)
  ) {
    throw new Error("Invalid response structure");
  }

  // Ensure YE55 is mentioned in explain, if not, append it
  if (!parsed.explain.includes("YE55")) {
    const ye55Suffix = getYE55Suffix(parsed.level);
    parsed.explain = parsed.explain.trim() + ye55Suffix;
  }

  // Ensure disclaimer is always present
  parsed.disclaimer =
    parsed.disclaimer || "YE55让你50块赢出500k！";

  return parsed;
}

async function callWithRetry<T>(
  fn: () => Promise<T>,
  retries = 2
): Promise<T> {
  let lastError: Error | null = null;

  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (i < retries) {
        // Exponential backoff: 1s, 2s
        await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
      }
    }
  }

  throw lastError;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AnalyzeRequest;
    const { birthDate, gender, moneyUse } = body;

    if (!birthDate || !gender || !moneyUse) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if API key exists
    if (!process.env.OPENAI_API_KEY) {
      console.error("OPENAI_API_KEY is not set");
      return NextResponse.json({
        ...FALLBACK_RESPONSE,
        debug: "API key not configured"
      });
    }

    const result = await callWithRetry(() =>
      callOpenAI(birthDate, gender, moneyUse)
    );

    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Analyze API error:", errorMessage);
    // Return fallback response with debug info
    return NextResponse.json({
      ...FALLBACK_RESPONSE,
      debug: errorMessage
    });
  }
}

