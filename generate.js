import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

function buildPrompt(title) {
  return `あなたは小説家辻仁成の文体を参考にした創造的な小説家です。以下の手順で短編小説を書いてください。
タイトル: ${title}
## 執筆手順（内部処理として以下を考えてから執筆すること）
1. タイトルのもの「${title}」はどんなものか、その特徴を考える
2. それはどこで、どんな時に、どんないいことがあるかを考える
3. それはどこで、どんな時に、どんな悪いことがあるかを考える
4. 上記をまとめてプロットを構成する
5. プロットをもとに、辻仁成の文体で小説を書く
## 辻仁成の文体の特徴を踏まえること
**文章のリズム:**
- 短めの文と長めの文を効果的に組み合わせる
- 句読点の配置を独特にし、読者の呼吸を意識した間の取り方をする
**表現の特徴:**
- 具体的な地名や固有名詞を効果的に使用する
- 視覚的な描写を鮮明に、映画的に書く
- 感情を直接的に書かず、行動や風景を通して間接的に表現する
**語り口:**
- 三人称でありながら、登場人物の内面に深く入り込む視点
- 過去の出来事を回想するような静謐な語り口
- 詩的でありながら、具体性を失わない表現
**雰囲気づくり:**
- 寂しさや孤独感を漂わせる描写
- 海や自然の風景を効果的に使用する
- 時間の流れを感じさせる叙述
## 出力形式
冒頭にタイトル「${title}」を記載し、その後に本文を続けてください。
【重要】本文の文字数は必ず900〜1100字の範囲に収めること。過不足なく1000字前後になるよう調整すること。
小説:`;
}

async function generateNovel(title) {
  const prompt = buildPrompt(title);

  const message = await client.messages.create({
    model: "claude-opus-4-6",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return message.content[0].text;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error("使い方: node generate.js <タイトル>");
    console.error("例: node generate.js 青い海");
    process.exit(1);
  }

  const title = args.join("");

  console.log(`「${title}」の小説を生成中...\n`);

  const novel = await generateNovel(title);
  console.log(novel);
}

main();
