// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
import java.io.File;
import java.util.Enumeration;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipInputStream;

public class ZipSlip {
    public void unpackAll(String zipPath) throws Exception {
        ZipFile zip = new ZipFile(zipPath);
        Enumeration<? extends ZipEntry> entries = zip.entries();
        while (entries.hasMoreElements()) {
            ZipEntry e = entries.nextElement();
            File out = new File("/tmp/unpack/" + e.getName());
            out.createNewFile();
        }
    }

    public void unpackStream(java.io.InputStream in) throws Exception {
        ZipInputStream zin = new ZipInputStream(in);
        ZipEntry e = zin.getNextEntry();
        if (e != null) {
            File out = new File("/tmp/staged/" + e.getName());
            out.createNewFile();
        }
    }

    public void unpackOne(ZipFile zip, String pick) throws Exception {
        ZipEntry e = zip.getEntry(pick);
        File out = new File("/tmp/single/" + e.getName());
        out.createNewFile();
    }
}
