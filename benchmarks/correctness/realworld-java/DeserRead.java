// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
import java.io.ObjectInputStream;

public class DeserRead {
    public Object loadSession(java.io.InputStream in) throws Exception {
        ObjectInputStream ois = new ObjectInputStream(in);
        return ois.readObject();
    }

    public Object loadCache(String path) throws Exception {
        java.io.FileInputStream fin = new java.io.FileInputStream(path);
        ObjectInputStream ois = new ObjectInputStream(fin);
        return ois.readObject();
    }

    public void drainQueue(java.io.InputStream in) throws Exception {
        ObjectInputStream ois = new ObjectInputStream(in);
        while (true) {
            Object o = ois.readObject();
            if (o == null) {
                break;
            }
        }
    }
}
