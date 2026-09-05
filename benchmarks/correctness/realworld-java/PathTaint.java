// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
// Taint-flow path site (separate file: taint findings emit before structural
// ones, which would cross-claim a same-type structural neighbor within 5).
import java.nio.file.Files;
import java.nio.file.Paths;

public class PathTaint {
    public byte[] readConfig(String env) throws Exception {
        return Files.readAllBytes(Paths.get("/etc/app", env + ".conf"));
    }
}
