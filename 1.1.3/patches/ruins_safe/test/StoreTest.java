package atomicstryker.ruins.common;
import java.nio.file.*;
import java.util.*;
import java.io.*;

public class StoreTest {
    static void check(boolean condition,String label){
        if(!condition)throw new AssertionError(label);
        System.out.println("PASS "+label);
    }
    public static void main(String[] args)throws Exception {
        Path d=Files.createTempDirectory(Path.of(".work/ruins_safe"),"store-test-");
        Path p=d.resolve("RuinsPositionsFile.txt"),b=d.resolve(p.getFileName()+".bak"),t=d.resolve(p.getFileName()+"_writing");
        PositionStore store = new PositionStore(d);
        check(store.load().isEmpty(),"fresh world");
        Files.writeString(p,"# old header\n-32 0 -48 -24 -15 -32 old.tml\n");
        RuinData a=store.load().get(0), next=new RuinData(5,20,-60,-41,-8,4,"new.tml");
        check(a.yMin==-15 && a.zMin==-48,"legacy reversed Y");
        store.write(new RuinData[]{a,next});
        byte[] clean=Files.readAllBytes(p);
        check(Files.readString(b).contains("old.tml")&&!Files.readString(b).contains("new.tml"),"last good backup");
        check(new PositionStore(d).load().get(1).yMin==-60,"negative coordinates");
        Files.write(t,clean);
        Files.writeString(p,"0 0 0 1 1 1 real.tml\n");
        check(new PositionStore(d).load().size()==1,"valid primary wins");
        Files.delete(p);
        check(new PositionStore(d).load().size()==2 && !Files.exists(t),"complete temporary recovery");
        Files.writeString(p,Files.readString(p).replace("new.tml","bad.tml"));
        check(new PositionStore(d).load().size()==1 && Files.readString(p).contains("old.tml"),"checksum damage -> backup");
        Files.writeString(p,"# RuinsPositions v2\n0 1 2 3 4 5 t.tml\n");
        Files.writeString(t,"# RuinsPositions v2\n1 2 3 4 5 6 t.tml\n");
        check(new PositionStore(d).load().size()==1 && !Files.readString(p).contains("t.tml"),"truncation -> backup");
        Files.writeString(p,"# RuinsPositions v2\n# END count=1 crc32=1\n");
        Files.writeString(b,"broken");boolean blocked=false;
        try {new PositionStore(d).load();} catch(IOException e){blocked=true;}
        check(blocked && Files.readString(b).equals("broken"),"no valid copies -> refuse to overwrite");
        Files.deleteIfExists(t);Files.write(p,clean);
        store = new PositionStore(d); store.load();Files.createDirectory(t);boolean failed=false;
        try {store.write(new RuinData[]{a});}catch(IOException e){failed=true;}
        check(failed && Arrays.equals(clean,Files.readAllBytes(p)),"unwritable temporary preserves primary");
        for (int i=0; i<args.length; i++) {
            Path real=Path.of(args[i]);
            Path root=Files.createTempDirectory(d,"legacy-");
            Files.copy(real,root.resolve(p.getFileName()));
            PositionStore io=new PositionStore(root);
            var rows=io.load();io.write(rows.toArray(RuinData[]::new));
            check(new PositionStore(root).load().stream().map(Object::toString).toList().equals(rows.stream().map(Object::toString).toList()),"round trip "+rows.size()+" rows "+real);
        }
    }
}
