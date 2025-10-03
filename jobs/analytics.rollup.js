export default function (agenda) {
  agenda.define('analytics:rollup', { priority: 'low', concurrency: 1 }, async (job) => {
    job.log('Running daily analytics rollup');
    // TODO: aggregate telemetry to daily summaries
  });
}

