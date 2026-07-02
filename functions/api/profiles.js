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

export async function onRequestPost(context) {
    try {
        const p = await context.request.json();
        const id = crypto.randomUUID();
        
        await context.env.DB.prepare(
            `INSERT INTO profiles (id, name, email, role) VALUES (?, ?, ?, ?)`
        ).bind(id, p.name, p.email, p.role || 'user').run();
        
        const created = await context.env.DB.prepare("SELECT id, name, email, role, created_at FROM profiles WHERE id = ?").bind(id).first();

        return new Response(JSON.stringify(created), {
            status: 201,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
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

export async function onRequestDelete(context) {
    try {
        const url = new URL(context.request.url);
        const id = url.searchParams.get("id");
        if (!id) throw new Error("Missing profile ID");
        
        await context.env.DB.prepare("DELETE FROM profiles WHERE id = ?").bind(id).run();
        
        return new Response(JSON.stringify({ success: true, id }), {
            status: 200,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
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
            "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        }
    });
}
