import React, { useState, useEffect } from 'react'
import { Download } from 'lucide-react'
import { getReport, getReportCsv } from '../api/endpoints'

export default function AdminReport() {
  const [page, setPage] = useState(1),
    [report, setReport] = useState(),
    [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setReport(null)
    setError('')
    getReport(page, controller.signal)
      .then(setReport)
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message)
      })
    return () => controller.abort()
  }, [page])
  async function download() {
    try {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(await getReportCsv())
      a.download = 'usage.csv'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    } catch (e) {
      setError(e.message)
    }
  }
  return (
    <article>
      <header>
        <h2>Today’s users</h2>
        <button onClick={download}>
          <Download /> CSV
        </button>
      </header>
      {error && <p role="alert">{error}</p>}
      {report?.data.map((row) => (
        <header key={row.userId}>
          <p>
            {row.email} · {row.plan}
          </p>
          <b>{row.requestsToday}</b>
        </header>
      ))}
      <header>
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        {page}
        <button
          disabled={!report || page >= report.totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </header>
    </article>
  )
}
