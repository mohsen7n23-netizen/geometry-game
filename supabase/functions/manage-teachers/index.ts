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

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "ورود مدیر الزامی است." }, 401);

  const adminClient = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await adminClient.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "نشست معتبر نیست." }, 401);
  if (authData.user.app_metadata?.role !== "admin")
    return json({ error: "فقط مدیر اصلی اجازه انجام این کار را دارد." }, 403);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "درخواست نامعتبر است." }, 400); }
  const action = String(body?.action || "");
const validPermissions = (values: unknown) => Array.isArray(values) && values.length > 0 && values.every((v) => ["reports","exams","roster","plans","content","parentMessages","results"].includes(String(v))) ? [...new Set(values.map(String))] : null;
  const validGrades = (values: unknown) =>
    Array.isArray(values) && values.length > 0 && values.every((v) => [2, 6].includes(Number(v)))
      ? [...new Set(values.map(Number))]
      : null;

  if (action === "create") {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const displayName = String(body.display_name || "").trim().slice(0, 100);
    const grades = validGrades(body.grades);
    const permissions = validPermissions(body.permissions);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || !displayName || !grades || !permissions)
      return json({ error: "نام، ایمیل معتبر، رمز حداقل ۸ نویسه و حداقل یک پایه لازم است." }, 400);

    const { data, error } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: displayName },
      app_metadata: { role: "teacher", grades, permissions, active: true, display_name: displayName },
    });
    if (error) return json({ error: error.message }, 400);

    const { error: accessError } = await adminClient.from("school_teacher_access").upsert({
      user_id: data.user.id, grades, permissions, active: true, updated_at: new Date().toISOString(),
    });
    if (accessError) {
      await adminClient.auth.admin.deleteUser(data.user.id);
      return json({ error: "ثبت دسترسی پایه انجام نشد: " + accessError.message }, 500);
    }
    return json({ ok: true, user: { id: data.user.id, email: data.user.email, display_name: displayName, grades, active: true } });
  }

  if (action === "list") {
    const [{ data: usersData, error: usersError }, { data: accessRows, error: accessError }] = await Promise.all([
      adminClient.auth.admin.listUsers({ page: 1, perPage: 200 }),
      adminClient.from("school_teacher_access").select("user_id,grades,permissions,active"),
    ]);
    if (usersError) return json({ error: usersError.message }, 400);
    if (accessError) return json({ error: accessError.message }, 400);
    const accessMap = new Map((accessRows || []).map((row: any) => [row.user_id, row]));
    const users = usersData.users
      .filter((u) => u.app_metadata?.role === "teacher")
      .map((u) => {
        const access: any = accessMap.get(u.id);
        return {
          id: u.id,
          email: u.email,
          display_name: u.app_metadata?.display_name || u.user_metadata?.display_name || "",
          grades: access?.grades || [],
          permissions: access?.permissions || ["reports","exams","roster","plans","content","parentMessages","results"],
          active: access?.active === true && !u.banned_until,
        };
      });
    return json({ users });
  }

  const userId = String(body.user_id || "");
  if (!userId) return json({ error: "شناسه آموزگار نامعتبر است." }, 400);
  const { data: target, error: targetError } = await adminClient.auth.admin.getUserById(userId);
  if (targetError || !target.user || target.user.app_metadata?.role !== "teacher")
    return json({ error: "حساب آموزگار پیدا نشد." }, 404);

  if (action === "update") {
    const grades = validGrades(body.grades);
    const permissions = validPermissions(body.permissions);
    const displayName = body.display_name === undefined ? String(target.user.user_metadata?.display_name || "") : String(body.display_name || "").trim().slice(0,100);
    const email = body.email === undefined ? String(target.user.email || "") : String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!grades || !permissions) return json({ error: "حداقل یک پایه و یک دسترسی معتبر انتخاب کن." }, 400);
    if (!displayName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || (password && password.length < 8)) return json({ error: "نام، ایمیل معتبر و در صورت تغییر، رمز حداقل ۸ نویسه لازم است." }, 400);
    const { data: currentAccess } = await adminClient.from("school_teacher_access").select("active").eq("user_id", userId).maybeSingle();
    const stillActive = currentAccess?.active === true && !target.user.banned_until;
    const { error: accessError } = await adminClient.from("school_teacher_access").upsert({
      user_id: userId, grades, permissions, active: stillActive, updated_at: new Date().toISOString(),
    });
    if (accessError) return json({ error: accessError.message }, 400);
    const { error } = await adminClient.auth.admin.updateUserById(userId, {
      app_metadata: { ...target.user.app_metadata, role: "teacher", grades, permissions, active: stillActive, display_name: displayName },
      user_metadata: { ...target.user.user_metadata, display_name: displayName },
      email, email_confirm: true, ...(password ? { password } : {}),
      ban_duration: stillActive ? "none" : "876000h",
    });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (action === "delete") {
    const { error } = await adminClient.auth.admin.deleteUser(userId);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (action === "deactivate" || action === "activate") {
    const active = action === "activate";
    if (active) {
      const { error } = await adminClient.auth.admin.updateUserById(userId, {
        app_metadata: { ...target.user.app_metadata, role: "teacher", active: true },
        ban_duration: "none",
      });
      if (error) return json({ error: error.message }, 400);
    }
    const { error: accessError } = await adminClient.from("school_teacher_access")
      .update({ active, updated_at: new Date().toISOString() }).eq("user_id", userId);
    if (accessError) return json({ error: accessError.message }, 400);
    if (!active) {
      const { error } = await adminClient.auth.admin.updateUserById(userId, {
        app_metadata: { ...target.user.app_metadata, role: "teacher", active: false },
        ban_duration: "876000h",
      });
      if (error) return json({ error: error.message }, 400);
    }
    return json({ ok: true });
  }

  return json({ error: "عملیات پشتیبانی نمی‌شود." }, 400);
});
