import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Server configuration is incomplete" }, 500);

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "ورود مدیر الزامی است." }, 401);

  const adminClient = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await adminClient.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "نشست معتبر نیست." }, 401);
  if (authData.user.app_metadata?.role !== "admin") return json({ error: "فقط مدیر اصلی اجازه انجام این کار را دارد." }, 403);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "درخواست نامعتبر است." }, 400); }
  const action = String(body?.action || "");
  const validGrades = (values: unknown) =>
    Array.isArray(values) && values.length > 0 && values.every((v) => [2, 6].includes(Number(v)))
      ? [...new Set(values.map(Number))]
      : null;

  if (action === "create") {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const displayName = String(body.display_name || "").trim().slice(0, 100);
    const grades = validGrades(body.grades);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || !displayName || !grades)
      return json({ error: "نام، ایمیل معتبر، رمز حداقل ۸ نویسه و حداقل یک پایه لازم است." }, 400);

    const { data, error } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: displayName },
      app_metadata: { role: "teacher", grades, active: true },
    });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true, user: { id: data.user.id, email: data.user.email, display_name: displayName, grades, active: true } });
  }

  const userId = String(body.user_id || "");
  if (action === "list") {
    const { data, error } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (error) return json({ error: error.message }, 400);
    const users = data.users
      .filter((u) => u.app_metadata?.role === "teacher")
      .map((u) => ({
        id: u.id,
        email: u.email,
        display_name: u.user_metadata?.display_name || "",
        grades: validGrades(u.app_metadata?.grades) || [],
        active: u.app_metadata?.active !== false && !u.banned_until,
      }));
    return json({ users });
  }
  if (!userId) return json({ error: "شناسه آموزگار نامعتبر است." }, 400);
  const { data: target, error: targetError } = await adminClient.auth.admin.getUserById(userId);
  if (targetError || !target.user || target.user.app_metadata?.role !== "teacher")
    return json({ error: "حساب آموزگار پیدا نشد." }, 404);

  if (action === "update") {
    const grades = validGrades(body.grades);
    if (!grades) return json({ error: "حداقل یک پایه معتبر انتخاب کن." }, 400);
    const { error } = await adminClient.auth.admin.updateUserById(userId, {
      app_metadata: { ...target.user.app_metadata, role: "teacher", grades, active: true },
      ban_duration: "none",
    });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }
  if (action === "deactivate" || action === "activate") {
    const active = action === "activate";
    const { error } = await adminClient.auth.admin.updateUserById(userId, {
      app_metadata: { ...target.user.app_metadata, role: "teacher", active },
      ban_duration: active ? "none" : "876000h",
    });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }
  return json({ error: "عملیات پشتیبانی نمی‌شود." }, 400);
});
