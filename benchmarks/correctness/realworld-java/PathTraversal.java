// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
// Each method is one defect site. The taint-flow site (readConfig) goes last
// so rule-major finding order cannot cross-claim structural neighbors.
import java.io.File;
import java.io.FileInputStream;
import java.io.FileReader;

public class PathTraversal {
    public void serveDoc(String name) throws Exception {
        FileInputStream in = new FileInputStream("/data/docs/" + name);
        in.close();
    }

    public void openTenantDoc(String base, String name) throws Exception {
        File f = new File(base + "/" + name);
        f.exists();
    }

    public String readNote(String name) throws Exception {
        FileReader r = new FileReader("/data/notes/" + name);
        r.close();
        return "ok";
    }

    public boolean openJoined(String base, String name) {
        return new File(base + "/" + name).exists();
    }

    public long docSize(String name) throws Exception {
        return new File("/data/docs/" + name).length();
    }

}
