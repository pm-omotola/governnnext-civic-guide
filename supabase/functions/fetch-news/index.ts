const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface NewsItem {
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  summary: string;
}

const NEWS_API_KEY = Deno.env.get("NEWS_API_KEY");

const GOVT_QUERY =
  '(Nigeria government OR "Federal Executive Council" OR "national budget" OR "National Assembly" OR "federal ministry" OR "Senate Nigeria")';

interface GNewsArticle {
  title: string | null;
  description: string | null;
  url: string;
  publishedAt: string;
  source: { name?: string | null } | null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (!NEWS_API_KEY) {
      return new Response(JSON.stringify({ items: [], reason: "news provider not configured" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const res = await fetch(
      `https://gnews.io/api/v4/search?q=${encodeURIComponent(GOVT_QUERY)}&lang=en&country=ng&max=10&sortby=published&apikey=${NEWS_API_KEY}`,
    );

    if (!res.ok) {
      console.error("gnews error:", await res.text());
      return new Response(JSON.stringify({ items: [], error: "news fetch failed" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = (await res.json()) as { articles?: GNewsArticle[] };
    const items: NewsItem[] = (data.articles ?? [])
      .filter((a) => a.url && a.title)
      .map((a) => ({
        title: a.title ?? "",
        source: a.source?.name ?? "News",
        url: a.url,
        publishedAt: a.publishedAt,
        summary: a.description ?? "",
      }));

    return new Response(JSON.stringify({ items }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("fetch-news error:", err);
    return new Response(JSON.stringify({ items: [], error: "internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
