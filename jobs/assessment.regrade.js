export default function (agenda) {
  agenda.define('assessment:regrade', { priority: 'normal', concurrency: 5 }, async (job) => {
    const { sessionId } = job.attrs.data || {};
    // TODO: re-grade logic (placeholder)
    job.log(`Regrading session ${sessionId}`);
  });
}

