/* global importScripts, loadPyodide */

let pyodideInstance = null;
let pyodideReadyPromise = null;

const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/";

async function initPyodide() {
  if (pyodideInstance) return pyodideInstance;
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = (async () => {
      importScripts(`${PYODIDE_INDEX_URL}pyodide.js`);
      const pyodide = await loadPyodide({ indexURL: PYODIDE_INDEX_URL });
      pyodideInstance = pyodide;
      return pyodide;
    })();
  }
  return pyodideReadyPromise;
}

const CAFE_TRACER_PYTHON = `
import sys
import io
import json
import copy

MAX_STEPS = 200

def run_cafe_trace(user_code):
    cups = []
    receipt = []
    steps = []
    source_lines = user_code.splitlines()
    last_action = {"text": ""}

    def serve(drink="coffee"):
        d = str(drink)
        cups.append(d)
        last_action["text"] = f'Slid a fresh "{d}" onto the counter!'

    def add_milk():
        last_action["text"] = "Steamed and poured silky milk."

    def brew_espresso():
        last_action["text"] = "Pulled a rich espresso shot."

    API_NAMES = {"serve", "add_milk", "brew_espresso"}

    class ReceiptWriter(io.StringIO):
        def write(self, s):
            if s and s != "\\n":
                for part in s.splitlines():
                    if part != "":
                        receipt.append(part)
                        last_action["text"] = f'Receipt printed: "{part}"'
            return super().write(s)

    def fmt_val(v):
        if isinstance(v, str):
            return f'"{v}"'
        return repr(v)

    def snapshot_notes(frame):
        # Find global (<module>) frame for sticky notes
        root = frame
        while root.f_back is not None:
            if root.f_back.f_code.co_filename == "<cafe>":
                root = root.f_back
            else:
                break
        notes = {}
        for k, v in root.f_locals.items():
            if k.startswith("__") or k in API_NAMES or callable(v):
                continue
            notes[k] = {"name": k, "value": fmt_val(v)}
        return notes

    def snapshot_recipe(frame):
        if frame.f_code.co_name == "<module>":
            return None
        called_from = None
        if frame.f_back and frame.f_back.f_code.co_filename == "<cafe>":
            called_from = frame.f_back.f_lineno
        locs = {}
        for k, v in frame.f_locals.items():
            if k.startswith("__") or k in API_NAMES or callable(v):
                continue
            locs[k] = fmt_val(v)
        return {
            "name": frame.f_code.co_name,
            "calledFromLine": called_from,
            "currentLine": frame.f_lineno,
            "locals": locs,
        }

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<cafe>":
            return None
        if event not in ("line", "call", "return", "exception"):
            return tracer
        if len(steps) >= MAX_STEPS:
            raise RuntimeError("__STEP_LIMIT__")

        # Skip the initial <module> call event so step 1 starts on line 1
        if event == "call" and frame.f_code.co_name == "<module>":
            return tracer

        line_no = frame.f_lineno
        raw_line = source_lines[line_no - 1].strip() if 0 < line_no <= len(source_lines) else ""
        notes = snapshot_notes(frame)
        recipe = snapshot_recipe(frame)

        narration = ""
        if event == "call":
            narration = f'Opened the "{frame.f_code.co_name}" recipe card!'
        elif event == "return":
            if frame.f_code.co_name == "<module>":
                narration = "Order complete — counter is all set!"
            else:
                narration = f'Finished the "{frame.f_code.co_name}" recipe card and tucked it away.'
        elif event == "exception" and arg is not None:
            exc_type, exc_val, _ = arg
            if str(exc_val) != "__STEP_LIMIT__":
                narration = f"Oops! Python paused on line {line_no}."
        else:
            if raw_line.startswith("for "):
                narration = f"Checking the loop on line {line_no} — next cup coming up!"
            elif raw_line.startswith("def "):
                fn_name = raw_line.split("(")[0].replace("def ", "").strip()
                narration = f'Saved a new recipe card called "{fn_name}" for later.'
            elif raw_line.startswith("print("):
                narration = f"Sending a line to the receipt printer."
            else:
                narration = f"Running line {line_no}: {raw_line}"

        step = {
            "stepIndex": len(steps),
            "line": line_no,
            "event": event,
            "notes": notes,
            "recipeCard": recipe,
            "receipt": list(receipt),
            "cups": list(cups),
            "narration": narration,
            "_action": last_action["text"],
        }
        last_action["text"] = ""

        if event == "exception" and arg is not None:
            exc_type, exc_val, _ = arg
            if str(exc_val) != "__STEP_LIMIT__":
                step["error"] = {
                    "type": exc_type.__name__,
                    "message": str(exc_val),
                    "line": line_no,
                }
        steps.append(step)
        return tracer

    try:
        compiled = compile(user_code, "<cafe>", "exec")
    except SyntaxError as e:
        return json.dumps({
            "steps": [{
                "stepIndex": 0,
                "line": e.lineno or 1,
                "event": "exception",
                "notes": {},
                "recipeCard": None,
                "receipt": [],
                "cups": [],
                "narration": f"Python couldn't read line {e.lineno or 1}.",
                "error": {
                    "type": type(e).__name__,
                    "message": e.msg or str(e),
                    "line": e.lineno or 1,
                },
            }],
            "stepLimitHit": False,
        })

    exec_globals = {
        "__builtins__": __builtins__,
        "serve": serve,
        "add_milk": add_milk,
        "brew_espresso": brew_espresso,
    }

    old_stdout = sys.stdout
    sys.stdout = ReceiptWriter()
    step_limit_hit = False
    try:
        sys.settrace(tracer)
        exec(compiled, exec_globals, exec_globals)
    except RuntimeError as e:
        if str(e) == "__STEP_LIMIT__":
            step_limit_hit = True
    except Exception as e:
        if not steps or "error" not in steps[-1]:
            steps.append({
                "stepIndex": len(steps),
                "line": steps[-1]["line"] if steps else 1,
                "event": "exception",
                "notes": steps[-1]["notes"] if steps else {},
                "recipeCard": None,
                "receipt": list(receipt),
                "cups": list(cups),
                "narration": "Python hit a snag on this line.",
                "error": {
                    "type": type(e).__name__,
                    "message": str(e),
                    "line": steps[-1]["line"] if steps else 1,
                },
            })
    finally:
        sys.settrace(None)
        sys.stdout = old_stdout

    # Post-process: diff sticky notes and enrich narration
    for i, st in enumerate(steps):
        prev = steps[i - 1] if i > 0 else None
        changed_key = None
        for k, info in st["notes"].items():
            prev_info = prev["notes"].get(k) if prev else None
            if prev_info is None:
                info["changed"] = True
                changed_key = k
            elif prev_info["value"] != info["value"]:
                info["changed"] = True
                info["previousValue"] = prev_info["value"]
                changed_key = k

        # Enrich narration with what actually happened on the previous line
        if st.get("_action"):
            st["narration"] = st["_action"]
        elif changed_key:
            info = st["notes"][changed_key]
            if info.get("previousValue"):
                st["narration"] = f'Crossed out {info["previousValue"]} and updated sticky note "{changed_key}" to {info["value"]}.'
            else:
                st["narration"] = f'Python saved {info["value"]} on a sticky note called "{changed_key}".'
        st.pop("_action", None)

    return json.dumps({
        "steps": steps,
        "stepLimitHit": step_limit_hit,
    })
`;

let tracerLoaded = false;

self.onmessage = async (event) => {
  const { id, type, code } = event.data;

  if (type === "init") {
    try {
      const pyodide = await initPyodide();
      if (!tracerLoaded) {
        await pyodide.runPythonAsync(CAFE_TRACER_PYTHON);
        tracerLoaded = true;
      }
      self.postMessage({ id, type: "ready" });
    } catch (err) {
      self.postMessage({ id, type: "error", message: String(err) });
    }
    return;
  }

  if (type === "run") {
    try {
      const pyodide = await initPyodide();
      if (!tracerLoaded) {
        await pyodide.runPythonAsync(CAFE_TRACER_PYTHON);
        tracerLoaded = true;
      }
      pyodide.globals.set("__cafe_code__", code);
      const resultJson = await pyodide.runPythonAsync("run_cafe_trace(__cafe_code__)");
      const parsed = JSON.parse(resultJson);
      self.postMessage({
        id,
        type: "result",
        steps: parsed.steps,
        stepLimitHit: parsed.stepLimitHit,
      });
    } catch (err) {
      self.postMessage({ id, type: "error", message: String(err) });
    }
  }
};
