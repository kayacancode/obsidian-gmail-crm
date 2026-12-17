// Thread-level relationship signals, kept separate from gmail-api.ts so the
// merge rules are unit-testable without the Obsidian runtime.

export type ThreadMetrics = {
	threadCount: number;
	maxThreadDepth: number;
	backAndForthThreads: number;
	rsvpOnlyThreads: number;
	lastThreadDepth: number;
};

export type ThreadMetricsTarget = Partial<ThreadMetrics>;

// Write this run's computed thread metrics onto a contact.
//
// A full rebuild sees every message, so `computed` is the truth and replaces
// whatever was there. An incremental run only fetched messages newer than the
// last sync, so its view of any thread is partial and `computed` is a floor,
// not the truth — merge upward so a partial view can never shrink a value that
// an earlier, more complete run got right.
export function applyThreadMetrics(
	target: ThreadMetricsTarget,
	computed: ThreadMetrics,
	merge: boolean
): void {
	if (!merge) {
		target.threadCount = computed.threadCount;
		target.maxThreadDepth = computed.maxThreadDepth;
		target.backAndForthThreads = computed.backAndForthThreads;
		target.rsvpOnlyThreads = computed.rsvpOnlyThreads;
		target.lastThreadDepth = computed.lastThreadDepth;
		return;
	}

	target.threadCount = Math.max(target.threadCount ?? 0, computed.threadCount);
	target.maxThreadDepth = Math.max(target.maxThreadDepth ?? 0, computed.maxThreadDepth);
	target.backAndForthThreads = Math.max(
		target.backAndForthThreads ?? 0,
		computed.backAndForthThreads
	);
	target.rsvpOnlyThreads = Math.max(target.rsvpOnlyThreads ?? 0, computed.rsvpOnlyThreads);

	// Depth of the most recent thread is a point-in-time fact, and an incremental
	// run holds the newest messages, so it is authoritative when it saw anything.
	if (computed.lastThreadDepth > 0) {
		target.lastThreadDepth = computed.lastThreadDepth;
	}
}
