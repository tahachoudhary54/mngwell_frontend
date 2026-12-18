import test from "node:test";
import assert from "node:assert/strict";
import {
  appendSpeechTranscript,
  createSpeechRecognitionSession,
  getSpeechRecognitionConstructor,
  speechRecognitionErrorMessage,
} from "../src/lib/speechRecognition.js";

class MockRecognition {
  constructor() {
    this.startCalls = 0;
    this.stopCalls = 0;
    this.abortCalls = 0;
  }

  start() { this.startCalls += 1; }
  stop() { this.stopCalls += 1; }
  abort() { this.abortCalls += 1; }
}

test("detects supported and unsupported browser speech APIs", () => {
  assert.equal(getSpeechRecognitionConstructor({ SpeechRecognition: MockRecognition }), MockRecognition);
  assert.equal(getSpeechRecognitionConstructor({ webkitSpeechRecognition: MockRecognition }), MockRecognition);
  assert.equal(getSpeechRecognitionConstructor({}), null);
  assert.equal(createSpeechRecognitionSession(null), null);
});

test("adds recognized speech to an editable draft without replacing existing text", () => {
  assert.equal(appendSpeechTranscript("Check my passport", "and visa expiry"), "Check my passport and visa expiry");
  assert.equal(appendSpeechTranscript("Check this ", " passport "), "Check this passport");
  assert.equal(appendSpeechTranscript("  ", "new question"), "  new question");
  assert.equal(appendSpeechTranscript("Existing text", "   "), "Existing text");
});

test("reports microphone permission denial clearly", () => {
  const errors = [];
  const states = [];
  let instance;
  class CapturingRecognition extends MockRecognition {
    constructor() { super(); instance = this; }
  }
  const session = createSpeechRecognitionSession(CapturingRecognition, {
    onListeningChange: (value) => states.push(value),
    onError: (message) => errors.push(message),
  });

  session.start();
  instance.onerror({ error: "not-allowed" });
  assert.deepEqual(states, [true, false]);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /Microphone access was denied/);
  assert.match(speechRecognitionErrorMessage({ error: "service-not-allowed" }), /Allow microphone access/);
});

test("starts and stops recognition and updates listening state", () => {
  const states = [];
  const errors = [];
  let instance;
  class CapturingRecognition extends MockRecognition {
    constructor() { super(); instance = this; }
  }
  const session = createSpeechRecognitionSession(CapturingRecognition, {
    onListeningChange: (value) => states.push(value),
    onError: (message) => errors.push(message),
  });

  assert.equal(session.start(), true);
  assert.equal(instance.startCalls, 1);
  assert.equal(session.start(), false);
  session.stop();
  assert.equal(instance.stopCalls, 1);
  assert.deepEqual(states, [true, false]);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /No speech was detected/);
});

test("inserts final recognition results and cleans up active recognition", () => {
  const transcripts = [];
  let instance;
  class CapturingRecognition extends MockRecognition {
    constructor() { super(); instance = this; }
  }
  const session = createSpeechRecognitionSession(CapturingRecognition, {
    onTranscript: (transcript) => transcripts.push(transcript),
  });

  session.start();
  instance.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: "Check my passport" }], { isFinal: true })] });
  assert.deepEqual(transcripts, ["Check my passport"]);
  session.cleanup();
  assert.equal(instance.abortCalls, 1);
  assert.equal(instance.onresult, null);
  assert.equal(instance.onerror, null);
  assert.equal(instance.onend, null);
});

test("reports when recognition ends without hearing speech", () => {
  const errors = [];
  let instance;
  class CapturingRecognition extends MockRecognition {
    constructor() { super(); instance = this; }
  }
  const session = createSpeechRecognitionSession(CapturingRecognition, {
    onError: (message) => errors.push(message),
  });

  session.start();
  instance.onend();
  assert.equal(errors.length, 1);
  assert.match(errors[0], /No speech was detected/);
});
