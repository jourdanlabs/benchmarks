// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
import javax.script.ScriptEngine;
import javax.script.ScriptEngineManager;

public class ScriptEval {
    public Object runWidget(String script) throws Exception {
        ScriptEngine engine = new ScriptEngineManager().getEngineByName("JavaScript");
        return engine.eval(script);
    }

    public Object runSnippet(String expr) throws Exception {
        ScriptEngine engine = new ScriptEngineManager().getEngineByName("JavaScript");
        return engine.eval("result = " + expr);
    }
}
