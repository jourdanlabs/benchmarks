// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
public class ExecCmd {
    public void runSysCheck(String tool, String target) throws Exception {
        Runtime.getRuntime().exec("/bin/sh -c " + tool + " " + target);
    }

    public void runUserTool() throws Exception {
        String name = System.getenv("USER_TOOL");
        Runtime.getRuntime().exec(name);
    }

    public void convertDoc(String converter, String doc) throws Exception {
        Runtime.getRuntime().exec(new String[]{converter, doc});
    }

    public void pingHost(String host) throws Exception {
        Runtime.getRuntime().exec("ping -c1 " + host);
    }

    public void restartService(String svc) throws Exception {
        new ProcessBuilder("/bin/sh", "-c", "systemctl restart " + svc).start();
    }
}
