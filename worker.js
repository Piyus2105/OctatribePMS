export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // standard CORS headers so your react app is allowed to talk to this api
        const corsHeaders = {
            "Access-Control-Allow-Origin": "*", // you can change "*" to your frontend url later for security
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        };

        // browsers automatically send an OPTIONS request first to check CORS. this handles it.
        if (request.method === "OPTIONS") {
            return new Response(null, { headers: corsHeaders });
        }

        // --- API ROUTES ---

        // route to fetch all projects
        if (url.pathname === "/api/projects" && request.method === "GET") {
            try {
                // env.DB is the binding we set in your wrangler.toml
                const { results } = await env.DB.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();

                return new Response(JSON.stringify(results), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                    status: 200
                });
            } catch (error) {
                return new Response(JSON.stringify({ error: error.message }), {
                    status: 500,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            }
        }

        // fallback for any other route
        return new Response(JSON.stringify({ error: "Endpoint not found" }), {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
    },
};