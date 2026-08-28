# Edge Function Deployment Guide for AI Assistant

## ⚠️ IMPORTANT: REVIEW BEFORE EXECUTING

This document shows the EXACT steps to deploy the Edge Function. **Do not execute until you approve.**

---

## 📋 DEPLOYMENT CHECKLIST

Before deployment, you need:
- [ ] Supabase CLI installed on your machine
- [ ] Logged into Supabase via CLI
- [ ] OpenAI API key created (from openai.com)
- [ ] Supabase project URL
- [ ] Review SQL migration file (see SUPABASE_AI_MIGRATION.sql)

---

## 🔑 ENVIRONMENT VARIABLES REQUIRED

### Frontend Environment Variables
**File:** `.env` (in project root - update your existing file)

```env
# These should already exist in your project
VITE_SUPABASE_URL=https://ixwivwgsvbclwiivyznq.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_eN3azCGIuzwjKM811h9Y7w_9bwduKDd
```

**Status:** ✅ Already configured in your project

---

### Backend Environment Variables
**Deployment Location:** Supabase Dashboard > Settings > Secrets

These variables will be automatically available to the Edge Function (server-side only):

```
SUPABASE_URL=https://ixwivwgsvbclwiivyznq.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<auto-provided by Supabase>
```

**These are automatically available - you don't need to set them.**

---

### NEW Secret Required for AI
**Deployment Location:** Supabase Dashboard > Settings > Secrets

This is the ONLY new secret you need to set:

```
OPENAI_API_KEY=sk-your-actual-api-key-here
```

**How to get this:**
1. Visit https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Copy the key (it looks like: `sk-...`)
4. Keep it safe - never share or commit to Git

---

## 🚀 EXACT DEPLOYMENT STEPS

### Step 1: Verify Supabase CLI Installation

**Command to run:**
```bash
supabase --version
```

**Expected output:**
```
Supabase CLI 1.XX.XX (or higher)
```

**If not installed, run:**
```bash
npm install -g supabase
```

---

### Step 2: Login to Supabase

**Command to run:**
```bash
supabase login
```

**What happens:**
- Browser opens to Supabase login
- You authenticate with your Supabase account
- CLI stores authentication locally

**Expected output:**
```
Logged in as: your-email@example.com
```

---

### Step 3: Link Your Project

**Command to run:**
```bash
supabase link --project-ref ixwivwgsvbclwiivyznq
```

**What to use for `--project-ref`:**
- Visit https://app.supabase.com
- Click your project
- Look at the URL: `https://app.supabase.com/project/[THIS-IS-YOUR-REF]`
- For your project, it's: `ixwivwgsvbclwiivyznq`

**Expected output:**
```
✓ Linked project: your-project-name
✓ Connected to: https://ixwivwgsvbclwiivyznq.supabase.co
```

---

### Step 4: Deploy the Edge Function

**Location of function:** `supabase/functions/ai-assistant/`

**Command to run:**
```bash
supabase functions deploy ai-assistant
```

**What happens:**
- Supabase reads `index.ts` and `deno.json`
- Deploys the function to Supabase serverless
- Function becomes available at: `https://ixwivwgsvbclwiivyznq.supabase.co/functions/v1/ai-assistant`

**Expected output:**
```
✓ Deployed function ai-assistant
Function URL: https://ixwivwgsvbclwiivyznq.supabase.co/functions/v1/ai-assistant
```

---

### Step 5: Set OpenAI API Key Secret

**Command to run:**
```bash
supabase secrets set OPENAI_API_KEY=sk-your-actual-api-key-here
```

**Example:**
```bash
supabase secrets set OPENAI_API_KEY=sk-proj-abc123XYZ789example
```

**What happens:**
- Secret is stored securely in Supabase
- Available to Edge Function at runtime
- Never exposed to frontend
- Never stored in code

**Expected output:**
```
✓ Secret OPENAI_API_KEY set successfully
```

---

### Step 6: Verify Deployment

**Option A: Check function deployment**
```bash
supabase functions list
```

**Expected output:**
```
ai-assistant (deployed)
  URL: https://ixwivwgsvbclwiivyznq.supabase.co/functions/v1/ai-assistant
```

**Option B: Check secrets**
```bash
supabase secrets list
```

**Expected output:**
```
OPENAI_API_KEY (set)
```

**Option C: Test the function (optional)**
```bash
curl -X POST https://ixwivwgsvbclwiivyznq.supabase.co/functions/v1/ai-assistant \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello","userId":"test-user-id"}'
```

---

## 📊 DEPLOYMENT SEQUENCE

```
1. SQL Migration (Supabase Dashboard SQL Editor)
   └─→ Creates ai_chat_logs table
   └─→ Existing tables UNCHANGED
   
2. Edge Function Deployment (CLI)
   └─→ supabase functions deploy ai-assistant
   
3. Secret Setup (CLI)
   └─→ supabase secrets set OPENAI_API_KEY=sk-...
   
4. Verification (CLI)
   └─→ supabase functions list
   └─→ supabase secrets list
   
5. Test in Application
   └─→ npm run dev
   └─→ Login and use chatbot
```

---

## 🔍 VERIFICATION QUERIES

After deployment, you can verify everything works by checking these in Supabase SQL Editor:

**Check AI table exists:**
```sql
SELECT table_name FROM information_schema.tables WHERE table_name = 'ai_chat_logs';
```

**Expected result:** One row showing `ai_chat_logs`

**Check existing tables are intact:**
```sql
SELECT 
  'users' as table_name, COUNT(*) as row_count FROM users
UNION ALL
SELECT 
  'resources', COUNT(*) FROM resources
UNION ALL
SELECT 
  'bookings', COUNT(*) FROM bookings
UNION ALL
SELECT 
  'notifications', COUNT(*) FROM notifications;
```

**Expected result:** Shows row counts for all 4 existing tables (should match before deployment)

**Check RLS policies:**
```sql
SELECT tablename, policyname, qual FROM pg_policies WHERE tablename = 'ai_chat_logs';
```

**Expected result:** Two policies:
- `Admins can see all AI logs`
- `Users can see own AI logs`

---

## ⚠️ COMMON ISSUES & SOLUTIONS

### Issue: "Command not found: supabase"
**Solution:** Install CLI: `npm install -g supabase`

### Issue: "Not authenticated"
**Solution:** Run: `supabase login`

### Issue: "Project not found"
**Solution:** Check project ref is correct (from your Supabase URL)

### Issue: "Function deployment failed"
**Solution:** 
1. Check `supabase/functions/ai-assistant/index.ts` exists
2. Check `supabase/functions/ai-assistant/deno.json` exists
3. Run: `supabase functions list` to see errors

### Issue: "OpenAI API key invalid"
**Solution:**
1. Check key starts with `sk-`
2. Verify key is not expired
3. Go to https://platform.openai.com/account/api-keys to regenerate if needed

### Issue: "CORS error in chatbot"
**Solution:**
1. Function may not be deployed yet
2. Check function URL is accessible
3. Wait a few seconds and refresh browser

---

## 🔄 ROLLBACK PROCEDURE (If Needed)

If you need to undo the Edge Function deployment:

**Remove function:**
```bash
supabase functions delete ai-assistant
```

**Remove secret:**
```bash
supabase secrets unset OPENAI_API_KEY
```

**Remove database table:**
```sql
DROP TABLE IF EXISTS ai_chat_logs;
```

**After rollback:**
- Chatbot will still open (UI exists)
- But API calls will fail with friendly error message
- All existing functionality preserved

---

## 📝 FINAL CHECKLIST BEFORE DEPLOYMENT

- [ ] I have reviewed SUPABASE_AI_MIGRATION.sql
- [ ] I understand the AI table is NEW and doesn't modify existing tables
- [ ] I have OpenAI API key ready (from openai.com)
- [ ] I have Supabase CLI installed
- [ ] I have reviewed these deployment steps
- [ ] I understand I can rollback if needed
- [ ] I'm ready to execute the migration

---

## ✅ READY TO PROCEED

Once you've reviewed this document and the SQL migration file, confirm:

1. Are the deployment steps clear?
2. Do you have an OpenAI API key ready?
3. Should I proceed with executing the SQL migration first?
4. Should I proceed with Edge Function deployment?

**No changes will be made until you explicitly approve each step.**
