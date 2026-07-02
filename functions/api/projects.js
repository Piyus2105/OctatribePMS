export async function onRequestGet(context) {
    try {
        // Fetch profiles from the D1 database
        const { results } = await context.env.DB.prepare(
            "SELECT id, name, email, role, created_at FROM profiles"
        ).all();

        // Return the JSON response
        return new Response(JSON.stringify(results), {
            status: 200,
            headers: {
                "Content-Type": "application/json",
                // CORS is kept here just in case you test from a different local port
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, OPTIONS",
            }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            }
        });
    }
}

// Handle the pre-flight OPTIONS request for CORS
export async function onRequestOptions() {
    return new Response(null, {
        headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        }
    });
}