import { test } from "node:test";
import assert from "node:assert/strict";
import { applyThreadMetrics, type ThreadMetrics } from "../src/thread-metrics";

const ZERO: ThreadMetrics = {
	threadCount: 0,
	maxThreadDepth: 0,
	backAndForthThreads: 0,
	rsvpOnlyThreads: 0,
	lastThreadDepth: 0,
};

// The bug this guards against: an incremental sync only fetches messages newer
// than the last sync, so a contact with no new mail finalizes from an empty
// thread map. Writing that straight through set every long-standing contact's
// thread metrics to zero, which made the "known" and "close" relationship tiers
// unreachable — every contact graded "weak" regardless of real history.
test("incremental run with no new mail for a contact leaves its metrics intact", () => {
	const contact = {
		threadCount: 11,
		maxThreadDepth: 9,
		backAndForthThreads: 4,
		rsvpOnlyThreads: 1,
		lastThreadDepth: 3,
	};

	applyThreadMetrics(contact, ZERO, true);

	assert.deepEqual(contact, {
		threadCount: 11,
		maxThreadDepth: 9,
		backAndForthThreads: 4,
		rsvpOnlyThreads: 1,
		lastThreadDepth: 3,
	});
});

test("incremental run keeps the larger value when its partial view is smaller", () => {
	const contact = { threadCount: 11, maxThreadDepth: 9, backAndForthThreads: 4 };

	applyThreadMetrics(
		contact,
		{ ...ZERO, threadCount: 1, maxThreadDepth: 2, backAndForthThreads: 0, lastThreadDepth: 2 },
		true
	);

	assert.equal(contact.threadCount, 11);
	assert.equal(contact.maxThreadDepth, 9);
	assert.equal(contact.backAndForthThreads, 4);
});

test("incremental run raises a metric when this run genuinely saw more", () => {
	const contact = { threadCount: 2, maxThreadDepth: 2, backAndForthThreads: 0 };

	applyThreadMetrics(
		contact,
		{ ...ZERO, threadCount: 5, maxThreadDepth: 7, backAndForthThreads: 3, lastThreadDepth: 7 },
		true
	);

	assert.equal(contact.threadCount, 5);
	assert.equal(contact.maxThreadDepth, 7);
	assert.equal(contact.backAndForthThreads, 3);
	assert.equal(contact.lastThreadDepth, 7);
});

test("incremental run adopts the newest thread depth, even when shallower", () => {
	const contact = { maxThreadDepth: 20, lastThreadDepth: 20 };

	applyThreadMetrics(contact, { ...ZERO, threadCount: 1, maxThreadDepth: 1, lastThreadDepth: 1 }, true);

	assert.equal(contact.lastThreadDepth, 1, "most recent thread is one message deep");
	assert.equal(contact.maxThreadDepth, 20, "deepest thread ever is unchanged");
});

test("full rebuild is authoritative and overwrites stale values downward", () => {
	const contact = {
		threadCount: 99,
		maxThreadDepth: 99,
		backAndForthThreads: 99,
		rsvpOnlyThreads: 99,
		lastThreadDepth: 99,
	};

	applyThreadMetrics(
		contact,
		{ threadCount: 3, maxThreadDepth: 4, backAndForthThreads: 1, rsvpOnlyThreads: 0, lastThreadDepth: 2 },
		false
	);

	assert.deepEqual(contact, {
		threadCount: 3,
		maxThreadDepth: 4,
		backAndForthThreads: 1,
		rsvpOnlyThreads: 0,
		lastThreadDepth: 2,
	});
});

test("a contact seen for the first time starts from this run's values", () => {
	const contact: Record<string, number | undefined> = {};

	applyThreadMetrics(
		contact,
		{ threadCount: 2, maxThreadDepth: 5, backAndForthThreads: 1, rsvpOnlyThreads: 0, lastThreadDepth: 5 },
		true
	);

	assert.equal(contact.threadCount, 2);
	assert.equal(contact.backAndForthThreads, 1);
});
