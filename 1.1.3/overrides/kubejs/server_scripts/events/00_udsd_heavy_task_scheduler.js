// UDSD centralized heavy-task gate.
// Tasks are never discarded: if several become due together, they remain queued and
// begin one by one, with at least 20 ticks between task starts.

var UDSD_HEAVY_TASK_GATE_VERSION = 1;
var UDSD_HEAVY_TASK_MIN_GAP = 20;

function udsdHeavyTaskState() {
    let state = global.udsdHeavyTaskGate;
    if (!state || state.version !== UDSD_HEAVY_TASK_GATE_VERSION) {
        state = {
            version: UDSD_HEAVY_TASK_GATE_VERSION,
            queue: [],
            pendingKeys: {},
            nextStartTick: 0
        };
        global.udsdHeavyTaskGate = state;
    }
    return state;
}

global.udsdIsPeriodicPhaseDue = function(tick, interval, phase) {
    let t = Math.floor(Number(tick));
    let i = Math.floor(Number(interval));
    let p = Math.floor(Number(phase));
    if (!Number.isFinite(t) || !Number.isFinite(i) || !Number.isFinite(p) || i <= 0) return false;
    let normalized = ((t - p) % i + i) % i;
    return normalized === 0;
};

global.udsdEnqueueHeavyTask = function(server, key, task) {
    if (!server || typeof task !== 'function') return false;

    let state = udsdHeavyTaskState();
    let taskKey = String(key || 'anonymous');
    if (state.pendingKeys[taskKey]) return false;

    state.pendingKeys[taskKey] = true;
    state.queue.push({
        key: taskKey,
        task: task,
        queuedAt: Math.floor(Number(server.tickCount) || 0)
    });
    return true;
};

ServerEvents.tick(event => {
    try {
    let server = event.server;
    let tick = Math.floor(Number(server.tickCount));
    if (!Number.isFinite(tick)) return;

    let state = udsdHeavyTaskState();
    if (tick < state.nextStartTick || state.queue.length === 0) return;

    let entry = state.queue.shift();
    delete state.pendingKeys[entry.key];

    // Reserve the next slot before invoking user code, so a task cannot recursively
    // start another heavy task in the same tick.
    state.nextStartTick = tick + UDSD_HEAVY_TASK_MIN_GAP;
    try {
        entry.task();
    } catch (e) {
        console.error(`[UDSD HeavyTaskGate] task=${entry.key} failed: ${e}`);
    }

    } catch (udsdTickErr) {
        try { global.udsdLogTickError('events/00_udsd_heavy_task_scheduler.js', udsdTickErr); } catch (ignored) {}
        throw udsdTickErr;
    }
});
