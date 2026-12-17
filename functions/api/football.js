export async function onRequestGet({ request, env }) {
  try {
    if (!env.API_FOOTBALL_KEY) {
      return Response.json({
        error: "Chiave API mancante"
      }, { status: 500 });
    }

    const url = new URL(request.url);

    const actions = {
      leagues: "leagues",
      fixtures: "fixtures",
      standings: "standings",
      teams: "teams",
      players: "players",
      injuries: "injuries",
      predictions: "predictions"
    };

    const action = url.searchParams.get("action") || "leagues";
    const endpoint = actions[action];

    if (!endpoint) {
      return Response.json({
        error: "Richiesta non valida"
      }, { status: 400 });
    }

    const params = new URLSearchParams(url.searchParams);
    params.delete("action");

    const cache = caches.default;

const cacheKey = new Request(url.toString(), {
  method: "GET"
});

const cached = await cache.match(cacheKey);

if (cached) {
  return cached;
}

const response = await fetch(
  `https://v3.football.api-sports.io/${endpoint}?${params.toString()}`,
  {
    headers: {
      "x-apisports-key": env.API_FOOTBALL_KEY
    }
  }
);

const data = await response.json();

const result = Response.json(data, {
  status: response.status,
  headers: {
   "Cache-Control": "public, max-age=3600"

  }
});

if (response.ok) {
  await cache.put(cacheKey, result.clone());
}

return result;

  } catch (error) {
    return Response.json({
      error: "Errore nel collegamento API",
      details: error.message
    }, { status: 500 });
  }
}
