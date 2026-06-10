import { VersionedSnapshotStore } from "../src/versionedSnapshotStore";

describe("VersionedSnapshotStore", () => {
  describe("getSnapshot", () => {
    it("returns the initial value with version 0", () => {
      const store = new VersionedSnapshotStore("initial");
      const snapshot = store.getSnapshot();
      expect(snapshot).toEqual({ version: 0, value: "initial" });
    });
  });

  describe("set", () => {
    it("updates value and increments version", () => {
      const store = new VersionedSnapshotStore(0);
      const changed = store.set(42);
      expect(changed).toBe(true);
      expect(store.getSnapshot()).toEqual({ version: 1, value: 42 });
    });

    it("returns false and does not increment version for equal value", () => {
      const store = new VersionedSnapshotStore(10);
      const changed = store.set(10);
      expect(changed).toBe(false);
      expect(store.getSnapshot().version).toBe(0);
    });

    it("uses custom equality function", () => {
      const store = new VersionedSnapshotStore(
        { id: 1, name: "a" },
        (prev, next) => prev.id === next.id,
      );
      // Same id → considered equal
      const changed1 = store.set({ id: 1, name: "b" });
      expect(changed1).toBe(false);
      expect(store.getSnapshot().version).toBe(0);

      // Different id → not equal
      const changed2 = store.set({ id: 2, name: "b" });
      expect(changed2).toBe(true);
      expect(store.getSnapshot().version).toBe(1);
    });

    it("increments version on each distinct set", () => {
      const store = new VersionedSnapshotStore(0);
      store.set(1);
      store.set(2);
      store.set(3);
      expect(store.getSnapshot().version).toBe(3);
    });
  });

  describe("update", () => {
    it("applies updater function to current value", () => {
      const store = new VersionedSnapshotStore(5);
      store.update((prev) => prev + 10);
      expect(store.getSnapshot().value).toBe(15);
    });

    it("returns false when updater returns same value", () => {
      const store = new VersionedSnapshotStore(5);
      const changed = store.update((prev) => prev);
      expect(changed).toBe(false);
      expect(store.getSnapshot().version).toBe(0);
    });
  });

  describe("subscribe", () => {
    it("notifies subscribers on value change", () => {
      const store = new VersionedSnapshotStore(0);
      const snapshots: Array<{ version: number; value: number }> = [];
      store.subscribe((snapshot) => snapshots.push(snapshot));

      store.set(1);
      store.set(2);

      expect(snapshots).toEqual([
        { version: 1, value: 1 },
        { version: 2, value: 2 },
      ]);
    });

    it("does not notify when value does not change", () => {
      const store = new VersionedSnapshotStore(0);
      const snapshots: Array<{ version: number; value: number }> = [];
      store.subscribe((snapshot) => snapshots.push(snapshot));

      store.set(0); // same value
      expect(snapshots).toHaveLength(0);
    });

    it("returns unsubscribe function", () => {
      const store = new VersionedSnapshotStore(0);
      const snapshots: Array<{ version: number; value: number }> = [];
      const unsub = store.subscribe((snapshot) => snapshots.push(snapshot));

      store.set(1);
      expect(snapshots).toHaveLength(1);

      unsub();
      store.set(2);
      expect(snapshots).toHaveLength(1); // no new notifications
    });
  });

  describe("pull", () => {
    it("resolves immediately when version differs", async () => {
      const store = new VersionedSnapshotStore("a");
      store.set("b"); // version is now 1

      const result = await store.pull(0);
      expect(result).toEqual({ version: 1, value: "b" });
    });

    it("resolves immediately for default sinceVersion (-1)", async () => {
      const store = new VersionedSnapshotStore("init");
      const result = await store.pull();
      expect(result).toEqual({ version: 0, value: "init" });
    });

    it("waits for next set when version matches", async () => {
      const store = new VersionedSnapshotStore(0);

      // pull with current version — should wait
      const pullPromise = store.pull(0);

      // Trigger the set after a delay
      store.set(42);

      const result = await pullPromise;
      expect(result).toEqual({ version: 1, value: 42 });
    });

    it("clears waiters after resolving", async () => {
      const store = new VersionedSnapshotStore(0);

      const p1 = store.pull(0);
      const p2 = store.pull(0);

      store.set(99);

      const [r1, r2] = await Promise.all([p1, p2]);
      expect(r1.value).toBe(99);
      expect(r2.value).toBe(99);

      // After clearing, a new pull with current version should wait again
      const p3 = store.pull(1);
      store.set(100);
      const r3 = await p3;
      expect(r3.value).toBe(100);
    });
  });
});
