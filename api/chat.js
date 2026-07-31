export const config = { runtime: 'edge' };

// Primary model first; if Anthropic reports it overloaded (529) or rate-limited
// (429) after retries, fall back to the next model in the chain.
const MODELS = ['claude-sonnet-5', 'claude-haiku-4-5'];
const RETRIES_PER_MODEL = 2;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req) {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const { messages, system, max_tokens = 2048 } = await req.json();

  let last = null;

  for (const model of MODELS) {
    for (let attempt = 0; attempt <= RETRIES_PER_MODEL; attempt++) {
      const upstream = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({ model, max_tokens, system, messages, stream: true }),
      });

      if (upstream.ok) {
        return new Response(upstream.body, {
          headers: {
            'content-type': 'text/event-stream',
            'cache-control': 'no-cache',
            'connection': 'keep-alive',
            'x-model': model,
          },
        });
      }

      last = upstream;

      // Overloaded / rate-limited → brief backoff, retry, then next model.
      if (upstream.status === 529 || upstream.status === 429) {
        if (attempt < RETRIES_PER_MODEL) await sleep(500 * (attempt + 1));
        continue;
      }

      // Any other error (bad request, auth…) — retrying won't help.
      return new Response(upstream.body, {
        status: upstream.status,
        headers: { 'content-type': 'application/json' },
      });
    }
  }

  // Every model exhausted.
  return new Response(last ? last.body : JSON.stringify({ error: { message: 'Overloaded' } }), {
    status: last ? last.status : 529,
    headers: { 'content-type': 'application/json' },
  });
}
