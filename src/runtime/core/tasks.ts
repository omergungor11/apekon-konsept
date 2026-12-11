/**
 * core/tasks — bundle L50183–50200.
 * Work that should not compete with the loading screen: queued while it is up, run when the page is revealed.
 */
type Task = () => unknown;

const queue: Task[] = []; // yL
let holding = true; // xL

/** bundle `wL` */
export function deferUntilRevealed(task: Task, { idleWait = 3e3 }: { idleWait?: number } = {}) {
  if (holding && document.getElementById("loading-screen")) {
    queue.push(task);
    return;
  }
  const idle: (cb: () => void, opts?: { timeout: number }) => unknown =
    window.requestIdleCallback || ((cb: () => void) => setTimeout(cb, 200));
  idle(() => task(), { timeout: idleWait });
}

/** bundle `k6` — called by the preloader just before it reveals the page. */
export async function flushDeferredTasks() {
  holding = false;
  for (const task of queue.splice(0))
    try {
      await task();
    } catch (error) {
      console.error("A task before the reveal failed:", error);
    }
}
