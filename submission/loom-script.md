# Loom script: the StepFree trip-check agent (about 6½ minutes)

The agent lives in `stepfree-agent/`:
- `CLAUDE.md` is its job description.
- `tools/stepfree.ts` holds its four tools.
- `.claude/settings.json` holds its permissions.

It runs as Claude Code (`claude -p`), so it needs no OpenRouter key.

## Before you press record (5 minutes)

1. **Sign Claude Code in to your Claude account** (once). In your own PowerShell window, run `claude`, choose your Claude account, approve in the browser, then type `/exit`. Without this, the agent replies "Not logged in".
2. **Test it once** in PowerShell:
   ```
   cd "C:\Users\BHAVYA TANDON\OneDrive\Desktop\AI HACKATHON\stepfree-agent"
   claude -p "My mother's chair is 70 cm wide, she can't climb stairs and needs some help getting into bed. We're going to Goa."
   ```
   If it answers with Goa hotels, you're ready. Don't reuse this text in the recording: pick new data below.
3. **Open these** in VS Code tabs so you don't have to search while recording:
   - `stepfree-agent/CLAUDE.md`
   - `stepfree-agent/tools/stepfree.ts`
   - `stepfree-agent/.claude/settings.json`
   - `lib/fitRule.ts`
4. In Loom, choose **Screen + Camera** and close anything private.

---

## 1. Walkthrough (0:00 – 1:30)

**Say:** "This is the StepFree trip-check agent. It's for adult children planning a trip with a parent who uses a wheelchair. They describe their parent in their own words, and the agent tells them which hotels and taxis in that city the chair will actually fit."

**Show how the parts connect:**
1. **Job description, `CLAUDE.md`:** what the agent is for, its four tools, how to work, and its rules. For example: "the verdict always comes from `check`", "never invent a measurement", "if the chair width or city is missing, ask".
2. **Tools, `tools/stepfree.ts`:** four commands. `cities`, `hotels`, `check` (runs StepFree's real fit rule from `lib/fitRule.ts`) and `taxis`. Each prints JSON.
3. **Permissions, `.claude/settings.json`:** the agent may run only those tool commands. Editing files and browsing the web are blocked.
4. **The LLM (Claude):** reads the description, decides which tools to call, reads the JSON and writes the answer.

"So Claude understands the language and chooses the steps. My code decides whether a hotel fits."

## 2. Live test, one take, no cuts (1:30 – 3:30)

In PowerShell, in the `stepfree-agent` folder, run **one** of these. They haven't been used before:

- `claude -p "Papa ki wheelchair 27 inch chaudi hai, Delhi jaana hai, do seedhi chadh lete hain sahare se, bed pe shift karne mein poori madad chahiye."`
- `claude -p "Dad's chair is 58 cm across and he can do one small step. We're visiting Chandigarh next month. Which hotel and taxi?"`
- `claude -p "We're going to Pune with my grandmother, her wheelchair is 66 cm."` (a city with no data: watch it say so)

**While it runs, say:** "I've given it nothing but the family's words. It decides which tools it needs."

**When the answer appears, point at:**
- **The numbers it understood.** For example, 27 inches became about 68.6 cm, "do seedhi" became 2 steps, and "poori madad" became full help.
- **Each hotel's verdict and reason.** These come straight from `check`.
- **The taxi answer,** and the sample-data line.

## 3. How the LLM works here (3:30 – 5:00)

Open `CLAUDE.md` and `tools/stepfree.ts`, and say:
- "Claude does three things. It **extracts** numbers from messy, mixed-language text: inches to centimetres, 'can't climb stairs' to 0. It **plans**: which tools to call, in what order, and when it already has enough. And it **writes** the answer for the family."
- "In my test it skipped `cities` and `hotels`, because `check` already gave it everything. That's the agent deciding *how*, not me hard-coding the steps."
- "It never decides whether a hotel fits. `check` runs my fit rule (`lib/fitRule.ts`): a door at least as wide as the chair fits, and steps with no ramp don't. The same numbers always give the same verdict, and 110 tests check it."
- "Guard-rails: the job description says never invent data, and ask if the chair width or city is missing. The permissions file blocks every command except my four tools."

## 4. Two faults (5:00 – 6:40)

### Fault 1: it stated sample data as fact (half fixed)
- **Show:** in my first tests, the agent told the family "Haan" (yes) for **Mobicab**, and "✅ Yes, the chair fits" for **Freedom Cab**. But both taxis' sizes are placeholders, and the agent only gave one general warning at the end.
- **Why:** the tool *knew* the sizes were samples, but nothing in the agent's instructions said to treat an unverified size differently from a measured one.
- **What I've fixed:** the tools (`lib/stepfreeTools.ts`) now attach *"Sample data, not verified yet: phone to confirm before booking"* to every sample hotel and taxi. Run `npx.cmd tsx tools/stepfree.ts taxis goa --chair 70` to show the `caveat` line.
- **What's still weak:** `CLAUDE.md` doesn't yet tell the agent to repeat that caveat next to each item, so whether it does is up to the model. Show what your live run does.
- **Next fix:** add to `CLAUDE.md`: "When a tool result has a caveat, say it next to that hotel or taxi, every time." The website chatbot already has this rule. Even stronger: make `taxis` answer "unsure" for sample sizes, so the code enforces it.

### Fault 2: it's expensive for a simple job
- **Show:** one answer took about **23 seconds** and about **55,000 tokens**, for just **2 tool calls**.
- **Why:** most of those tokens are the agent re-reading its instructions and tool descriptions on every step, not the family's two sentences.
- **Fix:** for the common case ("width + city → hotels"), use a fixed workflow: one model call to extract the numbers, then `check` in code. Keep the agent for the messy cases, such as a missing city, several cities, or follow-up questions.

## Close (6:40 – 7:00)

"So the agent uses Claude to understand the family and choose its own steps, while my code decides every verdict. Next, I'm making it flag unverified sizes and cutting its cost for the simple questions."

---

## Submit
- **Loom:** Share → **Anyone with the link can view**, then copy the link.
- **Agent link:** https://github.com/bhavyatandon13/stepfree/tree/main/stepfree-agent. It only works once the folder is committed and pushed. The repo is public and has no API keys or passwords.
