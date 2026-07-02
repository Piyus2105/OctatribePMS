export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        const corsHeaders = {
            // Use a function to allow either your local dev or your live domain
            "Access-Control-Allow-Origin": "*", // Keeping it "*" is easiest for development, but you can set this to "https://octatribe.com.np" for higher security
            "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        }

        if (request.method === "OPTIONS") {
            return new Response(null, { headers: corsHeaders });
        }

        const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status
        });

        try {
            // PROFILES
            if (url.pathname === "/api/profiles" && request.method === "GET") {
                const { results } = await env.DB.prepare("SELECT id, name, email, role, created_at FROM profiles").all();
                return jsonResponse(results);
            }

            // LOGIN
            if (url.pathname === "/api/login" && request.method === "POST") {
                const body = await request.json();
                const { email, password } = body;
                if (!email || !password) return jsonResponse({ error: "Missing email or password" }, 400);

                const result = await env.DB.prepare("SELECT id, name, email, role FROM profiles WHERE email = ? AND password = ?")
                    .bind(email, password).first();

                if (!result) return jsonResponse({ error: "Invalid email or password" }, 401);
                return jsonResponse(result);
            }

            // PROJECTS
            if (url.pathname === "/api/projects" && request.method === "GET") {
                const { results } = await env.DB.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();
                // Parse team_members JSON string back to array if needed
                const parsedResults = results.map(p => ({
                    ...p,
                    team_members: p.team_members ? JSON.parse(p.team_members) : []
                }));
                return jsonResponse(parsedResults);
            }

            if (url.pathname === "/api/projects" && request.method === "POST") {
                const p = await request.json();
                const id = crypto.randomUUID();
                const teamMembersJson = JSON.stringify(p.team_members || []);

                await env.DB.prepare(
                    `INSERT INTO projects (id, title, description, status, due_date, priority, start_date, lead_id, team_members, progress) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
                ).bind(
                    id, p.title, p.description, p.status, p.due_date, p.priority, p.start_date, p.lead_id, teamMembersJson, p.progress || 0
                ).run();

                const created = await env.DB.prepare("SELECT * FROM projects WHERE id = ?").bind(id).first();
                created.team_members = created.team_members ? JSON.parse(created.team_members) : [];
                return jsonResponse(created);
            }

            // DELETE Project
            if (url.pathname.startsWith("/api/projects/") && request.method === "DELETE") {
                const id = url.pathname.split("/")[3];
                await env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(id).run();
                return jsonResponse({ success: true, id });
            }

            // UPDATE Project Members
            if (url.pathname.startsWith("/api/projects/") && url.pathname.endsWith("/members") && request.method === "PUT") {
                const id = url.pathname.split("/")[3];
                const { team_members } = await request.json();
                const teamMembersJson = JSON.stringify(team_members || []);

                await env.DB.prepare("UPDATE projects SET team_members = ? WHERE id = ?").bind(teamMembersJson, id).run();

                const updated = await env.DB.prepare("SELECT * FROM projects WHERE id = ?").bind(id).first();
                updated.team_members = updated.team_members ? JSON.parse(updated.team_members) : [];
                return jsonResponse(updated);
            }

            // TASKS
            if (url.pathname === "/api/tasks" && request.method === "GET") {
                const { results } = await env.DB.prepare("SELECT * FROM tasks ORDER BY created_at DESC").all();
                return jsonResponse(results);
            }

            if (url.pathname === "/api/tasks" && request.method === "POST") {
                const t = await request.json();
                const id = crypto.randomUUID();

                await env.DB.prepare(
                    `INSERT INTO tasks (id, project_id, title, description, status, priority, type, assignee_id, due_date) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
                ).bind(
                    id, t.project_id, t.title, t.description, t.status, t.priority, t.type, t.assignee_id, t.due_date
                ).run();

                const created = await env.DB.prepare("SELECT * FROM tasks WHERE id = ?").bind(id).first();
                return jsonResponse(created);
            }

            if (url.pathname.startsWith("/api/tasks/") && request.method === "DELETE") {
                const id = url.pathname.split("/")[3];
                await env.DB.prepare("DELETE FROM tasks WHERE id = ?").bind(id).run();
                return jsonResponse({ success: true, id });
            }

            return jsonResponse({ error: "Endpoint not found" }, 404);

        } catch (error) {
            return jsonResponse({ error: error.message }, 500);
        }
    },
};