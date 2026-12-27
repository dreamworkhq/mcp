#!/usr/bin/env node

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { loadShardPlan, parseShard, selectShardFiles } from "./ci-test-shards.mjs";
import {
  applyNodeHeapLimit,
  resolveValidationProfile,
} from "./validation-profile.mjs";

const RUNNER_PACKAGES = {
  "tsx-mcp": "apps/mcp/package.json",
  "tsx-web": "apps/web/package.json",
};
const REPO_ROOT = fileURLToPath(new URL("..", import.meta.url));
const SHARD_PLAN_PATH = fileURLToPath(new URL("./ci-test-shard-plan.json", import.meta.url));
const NODE_TIMING_REPORTER = fileURLToPath(
  new URL("./node-test-timing-reporter.mjs", import.meta.url),
);

// Split option values can look like test paths, especially a pattern such as [id].
const FILE_OR_PATTERN_OPTIONS = new Set([
  "--test-name-pattern", "--test-skip-pattern", "--test-reporter", "--test-reporter-destination",
  "--import", "-r", "--require", "--env-file", "--env-file-if-exists",
]);

export function parseNodeTestArgs(argv) {
  const [runner, separator, ...rawTestArgs] = argv;
  const testArgs = rawTestArgs[0] === "--" ? rawTestArgs.slice(1) : rawTestArgs;
  if (!["node", ...Object.keys(RUNNER_PACKAGES)].includes(runner)) {
    throw new Error("runner must be node, tsx-web, or tsx-mcp");
  }
  if (separator !== "--") throw new Error("test arguments require a `--` separator");
  if (testArgs.length === 0) throw new Error("at least one test path is required");
  return { runner, testArgs };
}

export function resolveNodeTestShard(env, testArgs, planned = false) {
  const raw = env.DREAMWORK_TEST_SHARD;
  if (!planned && (raw === undefined || raw === "")) return [];
  if (!planned && !parseShard(raw)) {
    throw new Error(
      `DREAMWORK_TEST_SHARD must be a positive shard in N/M format with N <= M; received ${JSON.stringify(raw)}.`,
    );
  }
  if (testArgs.some((arg) => arg === "--test-shard" || arg.startsWith("--test-shard="))) {
    throw new Error(
      "DREAMWORK_TEST_SHARD cannot be combined with an explicit --test-shard argument; remove one shard configuration.",
    );
  }
  return planned ? [] : [`--test-shard=${raw.trim()}`];
}

export function resolveNodeTestCommand(
  parsed,
  env = process.env,
  repoRoot = REPO_ROOT,
  options = {},
) {
  const profile = resolveValidationProfile(env);
  const testArgs = [];
  const constrained = profile.testWorkers !== undefined;
  for (let index = 0; index < parsed.testArgs.length; index += 1) {
    const arg = parsed.testArgs[index];
    if (constrained && /^--(?:test-concurrency|max[-_]old[-_]space[-_]size)(?:=|$)/u.test(arg)) {
      if (!arg.includes("=")) index += 1;
      continue;
    }
    const literal = arg.includes("[") && !arg.startsWith("-") &&
      !FILE_OR_PATTERN_OPTIONS.has(parsed.testArgs[index - 1]) && existsSync(arg);
    testArgs.push(literal ? literalNodeTestPath(arg) : arg);
  }
  const concurrency = constrained
    ? [`--test-concurrency=${profile.testWorkers}`]
    : env.GITHUB_ACTIONS === "true" &&
        !testArgs.some((arg) => arg.startsWith("--test-concurrency"))
      ? [`--test-concurrency=${options.cores ?? availableParallelism()}`]
      : [];
  const runnerArgs = parsed.runner === "node"
    ? []
    : [
        createRequire(resolve(repoRoot, RUNNER_PACKAGES[parsed.runner])).resolve("tsx/cli"),
      ];
  const shardFiles = options.shardFiles?.map(literalNodeTestPath);
  if (shardFiles && shardFiles.length === 0) {
    throw new Error("Duration shard plan resolved to zero test files.");
  }
  const shardFlags = resolveNodeTestShard(env, testArgs, Boolean(shardFiles));
  const timingReporter = env.DREAMWORK_TEST_TIMING_REPORT
    ? [
        "--test-reporter=tap",
        "--test-reporter-destination=stdout",
        `--test-reporter=${NODE_TIMING_REPORTER}`,
        // Node fsyncs each reporter destination. A null device rejects that
        // call and fails the process after the tests themselves passed.
        `--test-reporter-destination=${dirname(env.DREAMWORK_TEST_TIMING_REPORT)}/node-reporter-output`,
      ]
    : [];
  return {
    command: process.execPath,
    args: [
      ...runnerArgs,
      "--test",
      ...concurrency,
      ...timingReporter,
      ...shardFlags,
      ...(shardFiles ?? testArgs),
    ],
    env: applyNodeHeapLimit(env, profile.nodeHeapMb),
  };
}

// Node interprets [id] as a character class and can exit successfully without running the file.
function literalNodeTestPath(file) {
  return file.replaceAll("[", "[[]");
}

export async function resolveWebShardFiles(env = process.env, {
  plan,
  discover = () => discoverTestFiles(process.cwd(), [".test.ts", ".test.tsx"]),
} = {}) {
  const parsed = parseShard(env.DREAMWORK_TEST_SHARD);
  if (!parsed) return undefined;
  const resolved = plan ?? loadShardPlan(JSON.parse(readFileSync(SHARD_PLAN_PATH, "utf8")));
  if (resolved.web.shards.length !== parsed.count) return undefined;
  return selectShardFiles({
    planShards: resolved.web.shards,
    discovered: await discover(),
    shardIndex: parsed.index,
  });
}

export function discoverTestFiles(cwd, suffixes) {
  const files = [];
  const root = join(cwd, "src");
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const full = join(directory, entry.name);
      if (entry.isDirectory()) {
        visit(full);
        continue;
      }
      if (suffixes.some((suffix) => entry.name.endsWith(suffix))) {
        files.push(relative(cwd, full).replaceAll("\\", "/"));
      }
    }
  };
  visit(root);
  return files;
}

export function terminateTestTree(
  child,
  signal,
  {
    platform = process.platform,
    spawnSyncFn = spawnSync,
    killGroup = (pid, forwardedSignal) => process.kill(-pid, forwardedSignal),
  } = {},
) {
  if (child.killed) return;
  if (platform === "win32" && child.pid) {
    const result = spawnSyncFn(
      "taskkill.exe",
      ["/pid", String(child.pid), "/t", "/f"],
      { windowsHide: true, stdio: "ignore" },
    );
    if (!result?.error && result?.status === 0) return;
  }
  if (platform !== "win32" && child.pid) {
    try {
      killGroup(child.pid, signal);
      return;
    } catch {
      // Fall through when the process group already exited.
    }
  }
  child.kill(signal);
}

export async function main(argv = process.argv.slice(2), env = process.env) {
  let command;
  try {
    const parsed = parseNodeTestArgs(argv);
    const shardFiles = parsed.runner === "tsx-web" ? await resolveWebShardFiles(env) : undefined;
    command = resolveNodeTestCommand(parsed, env, REPO_ROOT, { shardFiles });
  } catch (error) {
    console.error(`run-node-tests: ${error.message}`);
    return 2;
  }
  if (env.DREAMWORK_TEST_TIMING_REPORT) {
    mkdirSync(dirname(env.DREAMWORK_TEST_TIMING_REPORT), { recursive: true });
  }
  // The shard is spent here; tooling tests start their own runners.
  const { DREAMWORK_TEST_SHARD: _shard, ...childEnv } = command.env;
  const child = spawn(command.command, command.args, {
    env: childEnv,
    stdio: "inherit",
    detached: process.platform !== "win32",
  });
  return new Promise((resolveExit) => {
    const signals =
      process.platform === "win32"
        ? ["SIGINT", "SIGTERM", "SIGBREAK"]
        : ["SIGINT", "SIGTERM", "SIGHUP", "SIGQUIT"];
    const forward = (signal) => terminateTestTree(child, signal);
    const cleanup = () => {
      for (const signal of signals) process.removeListener(signal, forward);
    };
    for (const signal of signals) process.once(signal, forward);
    child.once("error", (error) => {
      cleanup();
      console.error(`Unable to start Node tests: ${error.message}`);
      resolveExit(1);
    });
    child.once("exit", (code, signal) => {
      cleanup();
      resolveExit(signal ? 1 : (code ?? 1));
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await main());
}
