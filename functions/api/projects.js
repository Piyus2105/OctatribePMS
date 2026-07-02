export async function onRequestGet(context) {
    try {
        const { results } = await context.env.DB.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();
        
        // Parse team_members JSON string back to array if needed
        const parsedResults = results.map(p => ({
            ...p,
            team_members: p.team_members ? JSON.parse(p.team_members) : []
        }));

        return new Response(JSON.stringify(parsedResults), {
            status: 200,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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
        const teamMembersJson = JSON.stringify(p.team_members || []);
        
        await context.env.DB.prepare(
            `INSERT INTO projects (id, title, description, status, due_date, priority, start_date, lead_id, team_members, progress) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
            id, p.title, p.description, p.status, p.due_date, p.priority, p.start_date, p.lead_id, teamMembersJson, p.progress || 0
        ).run();
        
        const created = await context.env.DB.prepare("SELECT * FROM projects WHERE id = ?").bind(id).first();
        created.team_members = created.team_members ? JSON.parse(created.team_members) : [];

        return new Response(JSON.stringify(created), {
            status: 201,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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
        if (!id) throw new Error("Missing project ID");
        
        await context.env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(id).run();
        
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

export async function onRequestPut(context) {
    try {
        const body = await context.request.json();
        if (!body.id || !body.team_members) throw new Error("Missing id or team_members");
        
        const teamMembersJson = JSON.stringify(body.team_members);
        await context.env.DB.prepare("UPDATE projects SET team_members = ? WHERE id = ?").bind(teamMembersJson, body.id).run();
        
        const updated = await context.env.DB.prepare("SELECT * FROM projects WHERE id = ?").bind(body.id).first();
        updated.team_members = updated.team_members ? JSON.parse(updated.team_members) : [];

        return new Response(JSON.stringify(updated), {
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

export async function onRequestOptions() {
    return new Response(null, {
        headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        }
    });
}