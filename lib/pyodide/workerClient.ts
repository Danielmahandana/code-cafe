import { LevelGridConfig, TraceStep } from "@/lib/types";

export interface RunTraceResult {
  steps: TraceStep[];
  stepLimitHit: boolean;
  timedOut?: boolean;
  workerError?: string;
}

class PyodideWorkerClient {
  private worker: Worker | null = null;
  private isReady = false;
  private readyPromise: Promise<void> | null = null;
  private reqId = 0;

  private spawnWorker() {
    if (typeof window === "undefined") return;
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.isReady = false;
    this.worker = new Worker("/pyodide.worker.js");
    this.readyPromise = new Promise<void>((resolve, reject) => {
      if (!this.worker) return reject(new Error("Worker unavailable"));
      const initId = ++this.reqId;
      const onMessage = (e: MessageEvent) => {
        if (e.data?.id !== initId) return;
        this.worker?.removeEventListener("message", onMessage);
        if (e.data.type === "ready") {
          this.isReady = true;
          resolve();
        } else {
          reject(new Error(e.data.message || "Failed to initialize Python runtime"));
        }
      };
      this.worker.addEventListener("message", onMessage);
      this.worker.postMessage({ id: initId, type: "init" });
    });
  }

  public async warmup(): Promise<void> {
    if (typeof window === "undefined") return;
    if (!this.worker) {
      this.spawnWorker();
    }
    if (this.readyPromise) {
      await this.readyPromise;
    }
  }

  public async runAndTrace(
    code: string,
    levelConfig: LevelGridConfig,
    timeoutMs = 3500
  ): Promise<RunTraceResult> {
    if (typeof window === "undefined") {
      return { steps: [], stepLimitHit: false, workerError: "Browser only" };
    }

    if (!this.worker) {
      this.spawnWorker();
    }

    // Wait for Pyodide to finish downloading/initializing before starting the execution watchdog
    if (!this.isReady && this.readyPromise) {
      await this.readyPromise;
    }

    return new Promise<RunTraceResult>((resolve) => {
      if (!this.worker) {
        resolve({ steps: [], stepLimitHit: false, workerError: "Worker not ready" });
        return;
      }

      const id = ++this.reqId;
      let settled = false;

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        // Terminate runaway infinite loop and respawn a fresh worker
        this.spawnWorker();
        resolve({
          steps: [],
          stepLimitHit: true,
          timedOut: true,
        });
      }, timeoutMs);

      const onMessage = (e: MessageEvent) => {
        if (e.data?.id !== id) return;
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.worker?.removeEventListener("message", onMessage);

        if (e.data.type === "result") {
          resolve({
            steps: e.data.steps || [],
            stepLimitHit: Boolean(e.data.stepLimitHit),
          });
        } else {
          resolve({
            steps: [],
            stepLimitHit: false,
            workerError: e.data.message || "Execution error",
          });
        }
      };

      this.worker.addEventListener("message", onMessage);
      this.worker.postMessage({ id, type: "run", code, levelConfig });
    });
  }
}

export const pyodideClient = new PyodideWorkerClient();
