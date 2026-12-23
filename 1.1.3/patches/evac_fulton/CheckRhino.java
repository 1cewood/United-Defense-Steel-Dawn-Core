import java.nio.file.Files;
import java.nio.file.Path;
import dev.latvian.mods.rhino.Context;
import dev.latvian.mods.rhino.ScriptableObject;
import java.util.*;

// Offline only. Compile the actual scripts without evaluating any game entry point.
public class CheckRhino {
    public static class Player {
        public String dimension = "udsd_sporefield:udsd_sporefield";
        public double x, y = 65, z;
        public int moves;
        public Player getLevel() { return this; }
        public Player getPersistentData() { return this; }
        public boolean isAlive() { return true; }
        public double getX() { return x; }
        public double getY() { return y; }
        public double getZ() { return z; }
        public double getDouble(String key) { return Map.of("settlementX", -10.1, "settlementY", 73., "settlementZ", 6.).get(key); }
        public void sendSystemMessage(String msg) {}
    }
    public final UUID id = UUID.randomUUID();
    public final List<UUID> members = new ArrayList<>(List.of(id));
    public final Set<UUID> pending = new LinkedHashSet<>();
    public final Player player = new Player();
    public final Player world = new Player();
    public boolean saved;
    public Player getPlayer(UUID uuid) { return id.equals(uuid) ? player : null; }
    private static boolean validDestination(CheckRhino server, Player tag, String flag, String key) {
        return flag.equals("hasSettlement") && key.equals("settlement");
    }
    private static Player destinationLevel(CheckRhino server, Player tag, String key) { return server.world; }
    private static void move(Player p, Player world, double x, double y, double z) {
        p.dimension = world.dimension; p.x=x; p.y=y; p.z=z; p.moves++;
    }
    private void setDirty() { saved = true; }
    public java.lang.reflect.Method method(String key) {
        var m = Arrays.stream(CheckRhino.class.getDeclaredMethods()).filter(v -> v.getName().equals(key)).findFirst().orElseThrow();
        m.setAccessible(true);
        return m;
    }
    public static void main(String[] paths) throws Exception {
        var cx = Context.enter();
        for (var name : paths) {
            cx.compileString(Files.readString(Path.of(name)), name, 1, null);
            System.out.println("Rhino OK  " + name);
        }
        var mock = new CheckRhino();
        mock.world.dimension = "minecraft:overworld";
        var scope = cx.initStandardObjects();
        ScriptableObject.putProperty(scope, "mock", Context.javaToJS(cx,mock,scope),cx);
        String src = Files.readString(Path.of(paths[0]));
        String functions = src.substring(src.indexOf("function udsdEvacDestination("), src.indexOf("function udsdEvacHeightAdvance("));
        cx.evaluateString(scope, functions + """
            var udsdEvacRetries = {}
            var console = {error: function(e){throw new Error(e)}}
            function udsdEvacHeightTell(player,message){player.sendSystemMessage(message)}
            var hooks = {validDestination:mock.method('validDestination'),destinationLevel:mock.method('destinationLevel'),
                move:mock.method('move'),dirty:mock.method('setDirty')}
            var ids = []
            ids.push(mock.members.get(0))
            mock.pending.add(ids[0])
            udsdEvacReturnPending(hooks,mock,mock,mock.pending,mock,20)
            """, "return-test", 1, null);
        if (!mock.saved || !mock.pending.isEmpty() || mock.player.moves!=1 || mock.player.x!=-10.5 ||
                mock.player.y!=201 || mock.player.z!=6.5) throw new AssertionError("Return failed");
        System.out.println("Rhino Java UUID, reflection and pending queue OK");
    }
}
