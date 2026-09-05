// Benchmark corpus: real-world Java excerpts, stdlib only, single-file compilable.
import javax.naming.directory.DirContext;

public class LdapSearch {
    public void findUser(String user, DirContext ctx) throws Exception {
        ctx.search("ou=people", "(uid=" + user + ")", null);
    }

    public void findGroup(String group, DirContext ctx) throws Exception {
        ctx.search("ou=groups", "(cn=" + group + ")", null);
    }

    public void findMail(String mail, DirContext ctx) throws Exception {
        String filter = "(mail=" + mail + ")";
        ctx.search("ou=people", filter, null);
    }
}
